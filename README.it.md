**[🇬🇧 Read in English](README.md)** · 🇮🇹 Italiano

# ApexCore Password Manager

Gestore di password personale (MVP): locale, cifrato a riposo. Electron + React + TypeScript.
Nessun backend, nessun cloud. GitHub è usato come repository del codice e per le Release (da cui l'app controlla gli aggiornamenti); il NAS solo per backup manuali.

> **Stato:** versione 0.2.9. Fasi 0-9 (scheletro, sblocco, vault con ricerca, generatore, blocco automatico, tipi di voce, cestino, icone, scadenze, CSV, backup cifrato, passphrase, audit, scorciatoia di blocco, installer) più le evoluzioni elencate in «Dopo la fase 9» (5 lingue, cambio master password, nuova grafica, ricerca per campo, aggiornamenti automatici).
> Piattaforma attuale: **solo Windows**. macOS e Android sono rimandati.

## 📸 Schermate

| English                                               | Italiano                                                  |
| ----------------------------------------------------- | --------------------------------------------------------- |
| ![Vault, English](docs/screenshots/vault-en.png)      | ![Vault, Italiano](docs/screenshots/vault-it.png)         |
| ![Data screen, English](docs/screenshots/data-en.png) | ![Schermata Dati, Italiano](docs/screenshots/data-it.png) |

## ⚠ Modalità temporanea: secondo fattore DISATTIVATO

L'architettura prevede due fattori all'apertura (master password + verifica del dispositivo con Windows Hello).
**Per ora il secondo fattore è disattivato e il vault si apre con la sola master password.**

- **Motivo:** sul PC di sviluppo le credenziali Windows Hello risultano danneggiate a livello di sistema (errore
  `0x80090016`), quindi l'addon nativo non ha potuto essere verificato end-to-end. È un problema locale, non del codice.
- **Cosa vede l'utente:** il badge _"Secondo fattore non attivo - Sicurezza ridotta"_ è sempre visibile e il passaggio
  del secondo fattore è nascosto. Un vault creato in questa modalità **non** richiede il dispositivo.
- **Cosa resta pronto:** l'adapter (`electron/os-auth/`), l'addon C++/WinRT (`native/win-hello/`, compila con
  `npm run build:native`) e il supporto nel core e nel servizio. Non sono stati rimossi.
- **Riattivazione (futura):** impostare `VP_SECOND_FACTOR=windows-hello` dopo aver riparato Windows Hello e aver
  verificato la finestra di Hello. Un vault già creato senza secondo fattore **non** lo acquisisce da solo: servirà una
  migrazione (da progettare).

### Limiti del secondo fattore (quando verrà attivato)

- Le credenziali di Windows Hello sono condivise a livello di **account utente**: un altro programma dello stesso
  utente può richiedere la firma, ma solo se l'utente conferma con Windows Hello. Il nome della credenziale non è un
  segreto.
- La protezione è efficace contro il **furto del file `vault.enc`** (disco, NAS, backup): la chiave è legata al TPM e non
  è estraibile. **Non** protegge da malware già in esecuzione con i permessi dell'utente (che potrebbe anche leggere
  la memoria dopo lo sblocco o registrare la master password).
- La finestra di Windows Hello potrebbe apparire dietro l'app o su un altro monitor. L'addon usa le API "ForWindow"
  per agganciarla, ma **l'aggancio non è stato verificato** (vedi sopra).

## Comandi

| Comando                | Effetto                                                        |
| ---------------------- | -------------------------------------------------------------- |
| `npm install`          | Installa le dipendenze                                         |
| `npm run dev`          | Sviluppo (Vite + Electron)                                     |
| `npm run build`        | Compila renderer (`dist/`) e main (`dist-electron/`)           |
| `npm start`            | Build e avvio dell'app compilata                               |
| `npm run check`        | Typecheck + lint + test                                        |
| `npm run build:native` | Compila l'addon Windows Hello (richiede Build Tools C++)       |
| `npm run dist:win`     | Installer Windows (`release/`), build locale, senza pubblicare |

Se `npm install` non scarica il binario di Electron: `node node_modules/electron/install.js`.

## Sicurezza dei dati

- Cifratura **AES-256-GCM** con chiave casuale del vault; chiave di sblocco derivata dalla master password con
  **scrypt N=2^17, r=8, p=1** (parametri scritti nel file e verificati in lettura: rifiuto di valori deboli o eccessivi).
- Il file `vault.enc` (cartella dati dell'app, `%APPDATA%\VaultPersonale`, il nome storico: non cambia per non perdere i dati esistenti) è cifrato; scrittura atomica con copia `.bak`.
- La master password non viene mai salvata. **Non è recuperabile**: la recovery key sostituisce il secondo fattore,
  non la master password.
- **Recovery key** obbligatoria al primo avvio (mostrata una volta, scritta su disco solo dopo la conferma).
  Va conservata fuori dal PC, ad esempio sul NAS: la copia sul NAS è **manuale**.
- Compromesso noto: la master password è verificata prima del secondo fattore (requisito UX), quindi chi ha il file può
  provare password offline con il costo di scrypt. Per questo la master password deve essere lunga (minimo 12 caratteri
  e almeno ~60 bit stimati, imposto dall'app). Con il secondo fattore attivo i dati restano comunque indecifrabili.
- Dopo 3 tentativi errati scatta un'attesa crescente. Gli appunti vengono svuotati dopo 30 secondi (solo se contengono
  ancora ciò che l'app ha copiato) e al blocco.
- Le password transitano verso l'interfaccia solo su richiesta esplicita (dettaglio di una voce); la copia avviene dal
  processo principale.
- **Blocco automatico:** il timer di inattività vive nel processo principale (`VaultService.armLockTimer`), non nella
  pagina. Opzioni in "Impostazioni" (salvate in `config.json`): **30 secondi, 1, 2, 5 minuti (predefinito) o Mai** (solo
  blocco manuale). Il timer riparte a ogni interazione: l'interfaccia segnala mouse, click, tastiera, rotella, tocco e
  menu (al massimo una volta al secondo) e il processo principale conta anche ogni tasto premuto nella finestra
  (`before-input-event`). Il timer continua a scorrere anche con la finestra minimizzata: a scadenza il vault si blocca e
  al ripristino compare lo sblocco. La spunta **"Blocca immediatamente alla minimizzazione"** (spenta di default) blocca
  subito alla minimizzazione, a prescindere dal timer. Il vault si blocca anche quando Windows viene bloccato o il PC va
  in sospensione. Al blocco vengono azzerate le chiavi, dimenticato il contenuto, svuotati gli appunti e smontata la
  schermata del vault; per sbloccare servono di nuovo le credenziali. Le impostazioni si cambiano solo a vault sbloccato.
  Chi aveva salvato il vecchio valore in minuti viene migrato all'opzione più vicina senza allungare l'attesa (es. 15 min
  → 5 min).
- Limite noto: JavaScript non garantisce l'azzeramento della memoria; le chiavi vengono azzerate al blocco (best effort).
  Gli appunti di Windows possono essere registrati dalla cronologia degli appunti o da software di terze parti.

### Hardening dell'app

`contextIsolation`, `sandbox`, `nodeIntegration: false`, CSP rigorosa (senza script/stili inline), permessi negati,
nessuna navigazione o nuova finestra, DevTools solo in sviluppo, istanza singola, IPC con verifica dell'origine e
convalida degli argomenti. `Math.random()` è vietato dal lint: solo CSPRNG.

## Struttura

- `core/` logica indipendente dalla piattaforma (crittografia, modello del vault, porte/interfacce): niente Node/Electron
- `electron/` processo main (servizio vault, IPC, storage su file, adapter del secondo fattore, `updater.ts` per gli aggiornamenti automatici)
- `native/win-hello/` addon nativo Windows Hello (C++/WinRT, N-API)
- `src/` interfaccia React (`components/`, `screens/`, `lib/`, `styles/`, `assets/` con i loghi usati dall'interfaccia)
- `assets/` icona e logo sorgente (`logo-icon.ico`, `logo-header.png`); `docs/screenshots/` schermate dei README
- `tests/` test automatici

## Architettura multipiattaforma (predisposizione Android)

Android (Capacitor, frontend React riusato) è **futuro** e non implementato. `core/` contiene la logica portabile
(WebCrypto + `@noble/hashes` per scrypt, che WebCrypto non offre) e dichiara in `core/ports.ts` le interfacce
`VaultStorage` e `SecondFactorProvider`. Ogni piattaforma fornisce un adapter: Windows = file system + Windows Hello
(`electron/`); Android = plugin Capacitor + BiometricPrompt/Keystore. Il lint impedisce al core di importare API di
piattaforma.

## Tipi di voce

Ogni voce ha un `type` e i suoi campi sono descritti da un registro unico (`core/vault/types.ts`): modulo, dettaglio,
mascheramento, copia, ricerca e scadenze lo leggono da lì. Aggiungere un tipo significa aggiungere una voce al registro.

- **I valori sensibili** (password, PIN, codici, chiavi, contenuto delle note) sono nascosti di default, non compaiono
  nella lista né nella ricerca e arrivano all'interfaccia solo con "Mostra" o in modifica. "Copia" li mette negli appunti
  dal processo principale, che si svuotano dopo 30 secondi.
- **Mascheramento parziale:** mai per password e PIN. Solo codici seriali e chiavi API lunghi almeno 12 caratteri
  mostrano le ultime 4 cifre.
- **Migrazione:** il vault passa dal formato interno v1 al v2 all'apertura (ogni voce diventa un "login", senza perdita
  di dati). Prima di riscrivere il file viene conservata una copia `vault.enc.v1.bak`. Il test di migrazione usa un vault
  reale generato dalla versione precedente (`tests/fixtures/vault-v1.fixture.json`, password di prova nel test).
  Una versione vecchia dell'app davanti a un vault v2 segnala "creato da una versione più recente".

## Funzioni di comodità (Fase 6)

- **Suggerimenti sito:** scrivendo il nome compare un elenco di siti comuni (operatori, banche, PA, social…) incluso
  nell'app (`core/sites.ts`, nessuna rete). Scegliendo un suggerimento si compila anche l'URL. Se il nome non è
  nell'elenco, "Cerca sul Web" apre il browser predefinito su una ricerca DuckDuckGo del solo nome. Per un nome semplice
  l'app ipotizza `https://www.nome.com` e lo segnala: è solo un'ipotesi da controllare.
- **Robustezza:** la barra con l'entropia compare sotto ogni campo password (accesso a un sito, credenziali multiple),
  non per PIN e codici.
- **Cestino:** "Elimina" sposta la voce nel cestino per 30 giorni (ripristino, eliminazione definitiva, svuota). Le voci
  scadute vengono eliminate allo sblocco. Non è una cancellazione sicura: una voce eliminata può restare nella copia
  `vault.enc.bak` finché il salvataggio successivo non la sovrascrive, e nei backup che hai fatto.
- **Icone:** 14 categorie disegnate nell'app, nessuna immagine da internet. Senza icona si usa l'iniziale.
- **Scadenze:** i tipi con data di scadenza (chiave API, PIN, credenziali multiple) mostrano un avviso all'apertura per
  le voci scadute o in scadenza entro N giorni (predefinito 30, da 1 a 365 nelle Impostazioni).
- **Voci senza URL:** un avviso ("Ci sono X siti senza URL") apre un pannello. Per i nomi che coincidono con l'elenco
  locale (nome esatto, alias, o nome che inizia con il sito come "Gmail personale") propone l'URL: le proposte sono
  preselezionate ma vanno controllate, e un URL già presente non viene mai sovrascritto. Per gli altri si può aprire la
  voce o cercare il sito sul web.
- **Tipo e conversione:** nell'anteprima dell'importazione si sceglie "Accesso a un sito" oppure "Credenziali multiple".
  Dal dettaglio di un accesso, "Converti in Credenziali multiple" mantiene i dati e apre la modifica per aggiungere PIN e
  codici. La conversione è a senso unico (non c'è il ritorno).
- **Importa da CSV:** legge i file di Chrome, Edge e Firefox (e il modello dell'app), mostra un'anteprima con righe
  importabili, duplicati e righe scartate (con numero di riga e motivo, senza mostrare password) e scrive solo dopo la
  conferma. Il file viene letto dal processo principale (massimo 10 MB). "Scarica modello CSV" salva un file con le
  intestazioni `Nome, URL, Username, Password, Note` e una riga di esempio che l'importazione ignora.
  I CSV dei browser contengono password in chiaro: eliminali dopo l'importazione.

## Backup cifrato e ripristino (Fase 7)

Dal pulsante "Dati":

- **Esporta backup cifrato:** chiede di reinserire la master password (anche a vault sbloccato, con lo stesso limite di
  tentativi dello sblocco), poi apre la finestra di salvataggio di Windows: scegli tu cartella e nome, anche un disco di
  rete o il NAS. Il file `.vpbackup` contiene tutto il vault (cestino compreso), cifrato con scrypt (N=2^17) e
  AES-256-GCM; intestazione e parametri sono autenticati. Viene scritto in un file temporaneo, riletto e confrontato,
  poi rinominato: un errore di rete non lascia un backup a metà. Il nome proposto è `ApexCore-Backup-AAAA-MM-GG-HHmm.vpbackup`; i vecchi `ApexVault-Backup-*` si ripristinano ancora.
- **Il backup è indipendente dal vault:** per aprirlo serve solo la sua password (quella della master al momento
  dell'esportazione), non il secondo fattore né il file `vault.enc`. Se cambi la master password, i vecchi backup
  richiedono la vecchia.
- **Ripristina da backup:** scegli il file, inserisci la password del backup e vedi un'anteprima (numero di voci, quante
  verrebbero aggiunte o aggiornate, senza valori sensibili). Con password sbagliata l'app lo dice chiaramente e il vault
  attuale non viene toccato; il contenuto si applica solo con la tua conferma finale.
  - **Unisci** (consigliato): aggiunge le voci mancanti e sostituisce solo quelle più recenti nel backup; non elimina nulla.
  - **Sostituisci tutto:** il vault diventa identico al backup; prima viene conservata una copia del file attuale
    (`vault.enc.prima-ripristino-<data>.bak`).
- Non c'è modo di distinguere "password errata" da "file manomesso": la cifratura autenticata fallisce nello stesso modo.
- I backup non vanno nel repository (`*.vpbackup` è nel `.gitignore`). Conservali in più posti e provane il ripristino
  ogni tanto.

## Scorciatoia di blocco e audit (Fase 8)

- **Scorciatoia globale:** `Ctrl+Alt+L` (predefinita) blocca subito il vault da qualsiasi applicazione. Può solo bloccare,
  mai sbloccare. È attiva solo a vault sbloccato. Se un'altra applicazione la sta già usando, in alto compare l'avviso
  "Scorciatoia di blocco non attiva" con il link per cambiarla; nelle Impostazioni basta premere la combinazione
  desiderata (serve almeno Ctrl, Alt o Win più una lettera, una cifra o un tasto F). Una scorciatoia occupata non viene
  salvata: l'app dice che è già in uso e mantiene la precedente. Si può anche disattivare.
- **Passphrase:** nel Generatore, scheda "Passphrase": da 4 a 12 parole italiane (predefinite 6), separatore a scelta
  (trattino, spazio, punto, sottolineato o nessuno), iniziali maiuscole e numero finale facoltativi. Ogni parola vale
  11 bit (lista di 2048 parole, `core/wordlist-it.ts`); la barra mostra l'entropia reale e sotto 60 bit compare un
  avviso. Lista: BIP-39 italiana, licenza MIT, https://github.com/bitcoin/bips/blob/master/bip-0039/italian.txt
  (SHA-256 del file originale verificato dai test).
- **Audit delle password** (Dati → Audit): segnala password riutilizzate, deboli (sotto 60 bit di entropia stimata o molto
  comuni, anche con maiuscole e cifre finali) e vecchie (oltre 2 anni dall'ultimo cambio; per le voci senza data si usa la
  creazione). Il calcolo avviene nel processo principale e il risultato non contiene mai password. Solo segnalazione.

## Installer Windows (Fase 9)

```powershell
npm run dist:win
```

Crea `release\ApexCore-Password-Manager-Setup-<versione>.exe` (NSIS, x64). L'installazione è per l'utente corrente (nessun
amministratore), con scelta della cartella, collegamento sul desktop e nel menu Start. L'app installata si avvia come
qualsiasi programma, senza npm né terminale.

- **Dati:** il vault e la configurazione stanno in `%APPDATA%\VaultPersonale` (nome storico, mantenuto per compatibilità; fuori dalla cartella del programma).
  Aggiornare o disinstallare l'app **non cancella mai il vault**: per rimuoverlo si elimina a mano quella cartella.
  Prima di disinstallare conviene fare un backup `.vpbackup` (Dati → Backup).
- **Firma:** l'installer non è firmato (nessun certificato): Windows SmartScreen può mostrare "Windows ha protetto il PC";
  si procede con "Ulteriori informazioni → Esegui comunque".
- **Secondo fattore (Windows Hello):** non incluso nell'installer finché la riparazione è in sospeso; l'app parte in
  modalità ridotta, segnalata dal badge in alto.
- L'icona è in `assets/logo-icon.ico` (e `assets/logo-header.png` per l’intestazione); `release/` non è versionata.

## Aggiornamenti automatici

All'avvio (dopo 5 secondi) e poi ogni 6 ore l'app (`electron/updater.ts`, `electron-updater`) controlla le Release di
GitHub. Se c'è una versione più nuova la scarica in background e, a download finito, chiede con una finestra nativa se
riavviare per installarla ("Più tardi" la rimanda a dopo). Il file è verificato con l'hash SHA-512 di `latest.yml`; non
viene inviato nessun dato dell'utente ed è l'unica richiesta di rete dell'app. Eventi ed errori vanno in
`aggiornamenti.log` nella cartella dati. L'installer non è firmato e non c'è `publisherName`, quindi la verifica della
firma di Windows non interviene. Non esiste ancora un'impostazione per disattivare il controllo.

**Pubblicare una versione:** `npm version X.Y.Z --no-git-tag-version`, `npm run check`, `npm run dist:win`, poi la
Release di GitHub con **tre** file: installer, `.blockmap` e `latest.yml` (senza `latest.yml` le app installate non
vedono l'aggiornamento). Il blocco `publish` di `electron-builder.yml` punta a questo repository. Il progetto vive in
`C:\Progetti-App\PasswordManager`: la build non dipende dal percorso.

## Stato delle fasi

| Fase | Contenuto                                                                                                                                          | Stato                               |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| 0    | Scheletro, hardening, lint, test                                                                                                                   | fatta                               |
| 1    | Core crittografico, sblocco con master password, setup con recovery key                                                                            | fatta (secondo fattore disattivato) |
| 2    | Vault: aggiungi/modifica/elimina, ricerca live, ordinamento, copia rapida                                                                          | fatta                               |
| 3    | Generatore di password (CSPRNG, 8-64 caratteri, robustezza, copia, "Usa questa")                                                                   | fatta                               |
| 4    | Blocco automatico configurabile (30 s / 1 / 2 / 5 min / mai, predefinito 5 min), blocco alla minimizzazione, impostazioni, azzeramento dello stato | fatta                               |
| 5    | Modello a tipi (login, chiave API, PIN, nota sicura, credenziali multiple), migrazione v1→v2                                                       | fatta                               |
| 6    | Cestino (30 giorni), icone per categoria, promemoria scadenze, suggerimenti URL, robustezza nel modulo, importazione CSV e modello                 | fatta                               |
| 7    | Esportazione cifrata (.vpbackup) e ripristino da backup                                                                                            | fatta                               |
| 8    | Generatore di passphrase, audit delle password, scorciatoia globale di blocco                                                                      | fatta                               |
| 9    | Packaging installer Windows                                                                                                                        | fatta                               |

## Dopo la fase 9

| Versione | Novità                                                                                                                    |
| -------- | ------------------------------------------------------------------------------------------------------------------------- |
| 0.1.7    | 5 lingue (it, en, es, fr, de) con selettore nelle Impostazioni; README in inglese                                         |
| 0.1.8    | Cambio della master password dalle Impostazioni                                                                           |
| 0.1.9    | Nuovo nome ApexCore Password Manager (la cartella dati `VaultPersonale` non cambia)                                       |
| 0.2.0    | Impostazioni a sezioni con salvataggio automatico                                                                         |
| 0.2.1-2  | Nuova identità visiva: palette blu, nuovo logo e icona, intestazione con logo completo                                    |
| 0.2.3-4  | Ricerca per campo (tutti, nome, username, URL), filtri a pillole su più righe, nomi lunghi a capo, lista ridimensionabile |
| 0.2.5    | Logo completo per sfondo chiaro nelle schermate di sblocco e primo avvio                                                  |
| 0.2.6-8  | Aggiornamenti automatici con electron-updater, log degli aggiornamenti                                                    |
| 0.2.9    | Corretto l'errore all'apertura di una seconda istanza (`globalShortcut` prima che l'app sia pronta)                       |

## Da fare in futuro

- **Migrazione del secondo fattore:** quando Windows Hello sarà riparato e verificato, progettare come aggiungerlo ai
  vault creati in modalità degradata (senza secondo fattore), e come disattivarlo/rigenerare la recovery key.
