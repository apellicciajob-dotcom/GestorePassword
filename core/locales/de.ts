import type { Catalog } from '../i18n';

export const de: Catalog = {
  'Password non valida.': 'Ungültiges Passwort.',
  Nome: 'Name',
  Username: 'Benutzername',
  Password: 'Passwort',
  Note: 'Notizen',
  '# MODELLO DI IMPORTAZIONE - ApexCore Password Manager':
    '# IMPORTVORLAGE - ApexCore Password Manager',
  "# Compila una riga per ogni voce, sotto l'intestazione. Le righe che iniziano con # vengono ignorate.":
    '# Füllen Sie unter der Kopfzeile pro Eintrag eine Zeile aus. Zeilen, die mit # beginnen, werden ignoriert.',
  "# Nome = come vuoi chiamare la voce (se lo lasci vuoto si usa il sito dell'URL).":
    '# Name = wie Sie den Eintrag nennen möchten (leer = die Website aus der URL wird verwendet).',
  '# URL = indirizzo del sito. Username = nome utente o email.':
    '# URL = Adresse der Website. Benutzername = Benutzername oder E-Mail.',
  '# Password = OBBLIGATORIA: le righe senza password non vengono importate.':
    '# Passwort = ERFORDERLICH: Zeilen ohne Passwort werden nicht importiert.',
  '# Note = testo libero facoltativo.': '# Notizen = optionaler Freitext.',
  '# Questo file usa il punto e virgola (;) per separare le colonne.':
    '# Diese Datei verwendet das Semikolon (;) als Spaltentrenner.',
  '# La riga che inizia con ESEMPIO serve solo a mostrare il formato: puoi cancellarla.':
    '# Die mit BEISPIEL beginnende Zeile zeigt nur das Format: Sie können sie löschen.',
  "# Dopo l'importazione elimina questo file: contiene le password in chiaro.":
    '# Löschen Sie diese Datei nach dem Import: Sie enthält Ihre Passwörter im Klartext.',
  'ESEMPIO - elimina questa riga': 'BEISPIEL - diese Zeile löschen',
  'https://www.esempio.it': 'https://www.beispiel.de',
  'mario.rossi': 'max.mustermann',
  LaMiaPassword: 'MeinPasswort',
  'Nota facoltativa': 'Optionale Notiz',
  'Il file è vuoto.': 'Die Datei ist leer.',
  'Colonna "Password" non trovata. Il file deve avere un\'intestazione (es. Nome, URL, Username, Password, Note): scarica il modello per vedere il formato.':
    'Spalte „Passwort“ nicht gefunden. Die Datei muss eine Kopfzeile haben (z. B. Name, URL, Benutzername, Passwort, Notizen): Laden Sie die Vorlage herunter, um das Format zu sehen.',
  'riga di esempio del modello': 'Beispielzeile der Vorlage',
  'né nome né URL': 'weder Name noch URL',
  'password mancante': 'Passwort fehlt',
  'La lunghezza deve essere un numero intero tra {{min}} e {{max}}.':
    'Die Länge muss eine ganze Zahl zwischen {{min}} und {{max}} sein.',
  'Seleziona almeno un tipo di caratteri.': 'Wählen Sie mindestens einen Zeichentyp aus.',
  'La lunghezza è troppo corta per i tipi di caratteri scelti.':
    'Die Länge ist für die gewählten Zeichentypen zu kurz.',
  Generico: 'Allgemein',
  Banca: 'Bank',
  Social: 'Soziale Medien',
  Lavoro: 'Arbeit',
  Shopping: 'Einkaufen',
  Email: 'E-Mail',
  Cloud: 'Cloud',
  Svago: 'Freizeit',
  Salute: 'Gesundheit',
  'Casa e utenze': 'Haus und Versorger',
  Viaggi: 'Reisen',
  'Pubblica amm.': 'Öffentliche Verwaltung',
  Telefono: 'Telefon',
  Sviluppo: 'Entwicklung',
  "già presente (stesso sito, username e password di una voce del vault o di un'altra riga)":
    'bereits vorhanden (gleiche Website, gleicher Benutzername und gleiches Passwort wie ein Eintrag im Tresor oder einer anderen Zeile)',
  'Nessuna azione: è già nel vault. Puoi cancellare la riga.':
    'Keine Aktion nötig: Der Eintrag ist bereits im Tresor. Sie können die Zeile löschen.',
  'Compila la colonna Password di questa riga.': 'Füllen Sie die Spalte Passwort dieser Zeile aus.',
  'Compila almeno Nome oppure URL.': 'Füllen Sie mindestens Name oder URL aus.',
  'Riga di esempio del modello: puoi cancellarla.':
    'Beispielzeile der Vorlage: Sie können sie löschen.',
  'Controlla i dati di questa riga (lunghezza dei campi, a capo, caratteri strani).':
    'Prüfen Sie die Daten dieser Zeile (Feldlänge, Zeilenumbrüche, ungewöhnliche Zeichen).',
  Riga: 'Zeile',
  Motivo: 'Grund',
  'Cosa fare': 'Was zu tun ist',
  '# Report dell\'importazione di "{{file}}". Le password e le note non sono incluse.':
    '# Importbericht für „{{file}}“. Passwörter und Notizen sind nicht enthalten.',
  'Le parole devono essere tra {{min}} e {{max}}.':
    'Die Wortanzahl muss zwischen {{min}} und {{max}} liegen.',
  'Il separatore può avere fino a 3 simboli (nessuna lettera o cifra).':
    'Das Trennzeichen darf bis zu 3 Symbole haben (keine Buchstaben oder Ziffern).',
  'Lista di parole troppo piccola.': 'Die Wortliste ist zu klein.',
  'Il blocco automatico deve essere 30 secondi, 1, 2 o 5 minuti, oppure Mai.':
    'Die automatische Sperre muss 30 Sekunden, 1, 2 oder 5 Minuten oder Nie sein.',
  "L'opzione «blocca alla minimizzazione» non è valida.":
    'Die Option „Beim Minimieren sperren“ ist ungültig.',
  "L'anticipo dei promemoria deve essere un numero intero di giorni tra {{min}} e {{max}}.":
    'Die Vorlaufzeit der Erinnerungen muss eine ganze Zahl von Tagen zwischen {{min}} und {{max}} sein.',
  'Scorciatoia non valida: usa almeno Ctrl, Alt o Super più una lettera, una cifra o un tasto F (es. Ctrl+Alt+L).':
    'Ungültige Tastenkombination: Verwenden Sie mindestens Strg, Alt oder Super plus einen Buchstaben, eine Ziffer oder eine F-Taste (z. B. Strg+Alt+L).',
  'La cartella predefinita per i backup non è valida.':
    'Der Standardordner für Backups ist ungültig.',
  'La lingua scelta non è valida.': 'Die gewählte Sprache ist ungültig.',
  'molto debole': 'sehr schwach',
  'molto forte': 'sehr stark',
  'Per i classici accessi a siti e servizi: indirizzo, username e password.':
    'Für klassische Anmeldungen bei Websites und Diensten: Adresse, Benutzername und Passwort.',
  'Per chiavi e token di programmi e servizi online (con eventuale secret e scadenza).':
    'Für Schlüssel und Token von Programmen und Online-Diensten (mit optionalem Secret und Ablaufdatum).',
  'Per codici numerici: bancomat, carte, cancelli, casseforti.':
    'Für numerische Codes: Bankkarten, Karten, Tore, Tresore.',
  'Usa questo per salvare testi liberi, come codici di recupero o domande di sicurezza.':
    'Verwenden Sie dies für freien Text, z. B. Wiederherstellungscodes oder Sicherheitsfragen.',
  'Per firme digitali, accessi con codice utente e password separati, portali PA e home banking.':
    'Für digitale Signaturen, Zugänge mit getrenntem Benutzercode und Passwort, Behördenportale und Online-Banking.',
  'Indirizzo del sito. Serve per aprirlo con un clic e per riconoscere i siti già salvati.':
    'Adresse der Website. Dient zum Öffnen mit einem Klick und zum Erkennen bereits gespeicherter Websites.',
  'Il nome utente o l’email con cui accedi al sito.':
    'Der Benutzername oder die E-Mail, mit der Sie sich bei der Website anmelden.',
  'La password dell’account. Resta nascosta finché non premi “Mostra”.':
    'Das Passwort des Kontos. Es bleibt verborgen, bis Sie auf „Anzeigen“ klicken.',
  'Appunti liberi: domande di sicurezza, istruzioni, qualsiasi dettaglio utile.':
    'Freie Notizen: Sicherheitsfragen, Anweisungen, jedes nützliche Detail.',
  'Il nome o l’indirizzo del servizio a cui appartiene la chiave.':
    'Der Name oder die Adresse des Dienstes, zu dem der Schlüssel gehört.',
  'Il codice segreto fornito dal servizio. Se è lungo se ne vedono solo gli ultimi 4 caratteri.':
    'Der geheime Code des Dienstes. Ist er lang, sind nur die letzten 4 Zeichen sichtbar.',
  'Un secondo valore, se il servizio ne fornisce uno (secret, token di aggiornamento…).':
    'Ein zweiter Wert, falls der Dienst einen liefert (Secret, Refresh-Token …).',
  'Se la chiave scade, ti avvisiamo con anticipo (l’anticipo si regola nelle Impostazioni).':
    'Läuft der Schlüssel ab, warnen wir Sie rechtzeitig (der Vorlauf wird in den Einstellungen festgelegt).',
  'Appunti liberi: permessi della chiave, ambiente (test o produzione), ecc.':
    'Freie Notizen: Berechtigungen des Schlüssels, Umgebung (Test oder Produktion) usw.',
  'A che cosa serve il PIN: ti aiuta a ritrovarlo, ad esempio “Carta Visa finale 1234”.':
    'Wofür die PIN ist: Das hilft beim Wiederfinden, z. B. „Visa-Karte, endet auf 1234“.',
  'Il codice numerico. Resta nascosto finché non premi “Mostra”.':
    'Der numerische Code. Er bleibt verborgen, bis Sie auf „Anzeigen“ klicken.',
  'Per carte e dispositivi che scadono: ti avvisiamo prima di questa data.':
    'Für Karten und Geräte, die ablaufen: Wir warnen Sie vor diesem Datum.',
  'Appunti liberi.': 'Freie Notizen.',
  'Testo libero e riservato: codici di recupero, risposte alle domande di sicurezza, numeri importanti. Resta nascosto finché non lo mostri.':
    'Freier, vertraulicher Text: Wiederherstellungscodes, Antworten auf Sicherheitsfragen, wichtige Nummern. Er bleibt verborgen, bis Sie ihn anzeigen.',
  'A che cosa serve questo accesso, ad esempio “Firma digitale Aruba”.':
    'Wofür dieser Zugang ist, z. B. „Aruba-Digitalsignatur“.',
  'Il nome utente, se l’accesso ne prevede uno.': 'Der Benutzername, falls der Zugang einen hat.',
  'La password, se presente. Resta nascosta finché non premi “Mostra”.':
    'Das Passwort, falls vorhanden. Es bleibt verborgen, bis Sie auf „Anzeigen“ klicken.',
  'Il codice che identifica te (diverso dallo username), tipico di firme digitali e portali.':
    'Der Code, der Sie identifiziert (nicht der Benutzername), typisch für digitale Signaturen und Portale.',
  'Il numero di serie del dispositivo, del token o della smart card.':
    'Die Seriennummer des Geräts, Tokens oder der Smartcard.',
  'Il PIN numerico associato. Resta nascosto finché non premi “Mostra”.':
    'Die zugehörige numerische PIN. Sie bleibt verborgen, bis Sie auf „Anzeigen“ klicken.',
  'Indirizzo del portale, per aprirlo con un clic.':
    'Adresse des Portals, um es mit einem Klick zu öffnen.',
  'Se l’accesso scade (es. certificato di firma): ti avvisiamo con anticipo.':
    'Läuft der Zugang ab (z. B. Signaturzertifikat): Wir warnen Sie rechtzeitig.',
  'Come vuoi chiamare questa voce: è il nome che vedrai nell’elenco.':
    'Wie Sie diesen Eintrag nennen möchten: Das ist der Name, den Sie in der Liste sehen.',
  '{{label}}: valore non valido.': '{{label}}: ungültiger Wert.',
  '{{label}}: massimo {{n}} caratteri.': '{{label}}: höchstens {{n}} Zeichen.',
  '{{label}}: non può contenere a capo.': '{{label}}: darf keine Zeilenumbrüche enthalten.',
  '{{label}}: data non valida (usa il formato AAAA-MM-GG).':
    '{{label}}: ungültiges Datum (Format JJJJ-MM-TT verwenden).',
  'Dati non validi.': 'Ungültige Daten.',
  'Tipo di voce non valido.': 'Ungültiger Eintragstyp.',
  'Campo obbligatorio: {{label}}.': 'Pflichtfeld: {{label}}.',
  'Campi non validi.': 'Ungültige Felder.',
  'Campo non previsto per questo tipo di voce: {{key}}.':
    'Feld für diesen Eintragstyp nicht vorgesehen: {{key}}.',
  'Compila almeno uno tra: {{labels}}.': 'Füllen Sie mindestens eines aus: {{labels}}.',
  'Icona non valida.': 'Ungültiges Symbol.',
  'Il tipo di una voce esistente non si può cambiare.':
    'Der Typ eines vorhandenen Eintrags kann nicht geändert werden.',
  'Data di scadenza': 'Ablaufdatum',
  'Accesso a un sito': 'Website-Zugang',
  'Username e password di un sito o servizio.':
    'Benutzername und Passwort einer Website oder eines Dienstes.',
  'Nome del sito': 'Name der Website',
  URL: 'URL',
  'https://…': 'https://…',
  'Chiave API': 'API-Schlüssel',
  'Chiave o token di un servizio, con eventuale secondo valore.':
    'Schlüssel oder Token eines Dienstes, mit optionalem zweitem Wert.',
  'Servizio / URL': 'Dienst / URL',
  'Secret / token secondario': 'Secret / sekundäres Token',
  PIN: 'PIN',
  'PIN di bancomat, carte, cancelli, casseforti.': 'PIN von Bankkarten, Karten, Toren, Tresoren.',
  Descrizione: 'Beschreibung',
  'es. Intesa Sanpaolo, carta finale 1234': 'z. B. Sparkasse, Karte mit Endung 1234',
  'Nota sicura': 'Sichere Notiz',
  'Testo riservato: codici di recupero, domande di sicurezza.':
    'Vertraulicher Text: Wiederherstellungscodes, Sicherheitsfragen.',
  Titolo: 'Titel',
  Contenuto: 'Inhalt',
  'Credenziali multiple': 'Mehrfache Zugangsdaten',
  'Accessi con più codici: firma digitale, portali PA, home banking.':
    'Zugänge mit mehreren Codes: digitale Signatur, Behördenportale, Online-Banking.',
  'Codice utente': 'Benutzercode',
  'Codice seriale': 'Seriencode',
  'Master password errata.': 'Falsches Master-Passwort.',
  'Recovery key o secondo fattore non validi.':
    'Ungültiger Wiederherstellungsschlüssel oder zweiter Faktor.',
  'Questo vault richiede il secondo fattore, che non è disponibile.':
    'Dieser Tresor erfordert den zweiten Faktor, der nicht verfügbar ist.',
  'Il file del vault è danneggiato o è stato modificato.':
    'Die Tresordatei ist beschädigt oder wurde verändert.',
  'Il file del vault ha un formato non supportato da questa versione.':
    'Die Tresordatei hat ein Format, das diese Version nicht unterstützt.',
  'Il file del vault usa parametri di sicurezza non accettabili.':
    'Die Tresordatei verwendet inakzeptable Sicherheitsparameter.',
  'Operazione non riuscita.': 'Vorgang fehlgeschlagen.',
  'Errore interno. Riprova.': 'Interner Fehler. Bitte erneut versuchen.',
  'Importa da CSV o Excel': 'Aus CSV oder Excel importieren',
  'File CSV o Excel': 'CSV- oder Excel-Datei',
  'File troppo grande (massimo 10 MB).': 'Datei zu groß (maximal 10 MB).',
  'Salva il modello CSV': 'CSV-Vorlage speichern',
  'File CSV': 'CSV-Datei',
  'Scegli la cartella predefinita per i backup': 'Standardordner für Backups wählen',
  'Cartella dei backup non raggiungibile': 'Backup-Ordner nicht erreichbar',
  'La cartella predefinita per i backup non è raggiungibile.':
    'Der Standardordner für Backups ist nicht erreichbar.',
  '{{path}}\n\nPotrebbe essere un NAS spento o non collegato, o un disco rimosso. La cartella predefinita resta memorizzata: la prossima volta, se sarà di nuovo raggiungibile, verrà usata di nuovo.\n\nVuoi usare la cartella Download per questa volta?':
    '{{path}}\n\nEs könnte ein ausgeschaltetes oder getrenntes NAS oder ein entfernter Datenträger sein. Der Standardordner bleibt gespeichert: Ist er das nächste Mal wieder erreichbar, wird er wieder verwendet.\n\nMöchten Sie diesmal den Ordner „Downloads“ verwenden?',
  'Usa Download questa volta': 'Diesmal „Downloads“ verwenden',
  'Scegli un’altra cartella': 'Anderen Ordner wählen',
  Annulla: 'Abbrechen',
  'Salva il backup cifrato': 'Verschlüsseltes Backup speichern',
  'Salva backup': 'Backup speichern',
  'Backup ApexCore Password Manager': 'ApexCore Password Manager-Backup',
  'Il file scritto non coincide: controlla la cartella di destinazione.':
    'Die geschriebene Datei stimmt nicht überein: Prüfen Sie den Zielordner.',
  'Scegli il backup da ripristinare': 'Backup zum Wiederherstellen wählen',
  'Tutti i file': 'Alle Dateien',
  'File troppo grande.': 'Datei zu groß.',
  '{{label}} non valido.': '{{label}} ist ungültig.',
  'Richiesta non autorizzata.': 'Anfrage nicht autorisiert.',
  'Recovery key': 'Wiederherstellungsschlüssel',
  'Salva il report degli errori': 'Fehlerbericht speichern',
  'Salva il CSV delle password IN CHIARO': 'CSV mit Passwörtern IM KLARTEXT speichern',
  'Impostazioni non valide.': 'Ungültige Einstellungen.',
  "La scorciatoia {{key}} è già usata da un'altra applicazione. Scegline un'altra nelle Impostazioni.":
    'Die Tastenkombination {{key}} wird bereits von einer anderen Anwendung verwendet. Wählen Sie in den Einstellungen eine andere.',
  'La scorciatoia {{key}} non è valida su questo sistema.':
    'Die Tastenkombination {{key}} ist auf diesem System ungültig.',
  Modifica: 'Bearbeiten',
  Ripeti: 'Wiederholen',
  Taglia: 'Ausschneiden',
  Copia: 'Kopieren',
  Incolla: 'Einfügen',
  'Seleziona tutto': 'Alles auswählen',
  'Il secondo fattore non è attivo.': 'Der zweite Faktor ist nicht aktiv.',
  'Modulo nativo Windows Hello non trovato.': 'Natives Windows-Hello-Modul nicht gefunden.',
  'Verifica annullata.': 'Überprüfung abgebrochen.',
  'Non sono riuscito ad aprire il modello: forse nessun programma è associato a questo tipo di file. Il file si trova qui: {{file}}':
    'Die Vorlage konnte nicht geöffnet werden: Vielleicht ist diesem Dateityp kein Programm zugeordnet. Die Datei befindet sich hier: {{file}}',
  'Secondo fattore attivo': 'Zweiter Faktor aktiv',
  'Secondo fattore non attivo - Sicurezza ridotta':
    'Zweiter Faktor nicht aktiv - verringerte Sicherheit',
  'Il vault è già sbloccato.': 'Der Tresor ist bereits entsperrt.',
  'Esiste già un vault.': 'Es gibt bereits einen Tresor.',
  'Configura ApexCore Password Manager': 'ApexCore Password Manager einrichten',
  'Nessuna configurazione in corso.': 'Keine Einrichtung im Gange.',
  'La master password deve avere almeno {{n}} caratteri.':
    'Das Master-Passwort muss mindestens {{n}} Zeichen haben.',
  'La master password è troppo prevedibile: usa una frase lunga o mescola maiuscole, numeri e simboli.':
    'Das Master-Passwort ist zu vorhersehbar: Verwenden Sie einen langen Satz oder mischen Sie Groß-/Kleinbuchstaben, Zahlen und Symbole.',
  'Troppi tentativi. Riprova tra {{n}} secondi.':
    'Zu viele Versuche. Versuchen Sie es in {{n}} Sekunden erneut.',
  'Nessun vault da sbloccare.': 'Kein Tresor zum Entsperren.',
  'Questo vault richiede il secondo fattore, non disponibile su questo PC. Usa la recovery key.':
    'Dieser Tresor erfordert den zweiten Faktor, der auf diesem PC nicht verfügbar ist. Verwenden Sie den Wiederherstellungsschlüssel.',
  'Sblocca ApexCore Password Manager': 'ApexCore Password Manager entsperren',
  'Scorciatoia non disponibile.': 'Tastenkombination nicht verfügbar.',
  "La scorciatoia {{key}} è già usata da un'altra applicazione (o non è registrabile). Scegline un'altra nelle Impostazioni.":
    'Die Tastenkombination {{key}} wird bereits von einer anderen Anwendung verwendet (oder kann nicht registriert werden). Wählen Sie in den Einstellungen eine andere.',
  'Il vault è bloccato.': 'Der Tresor ist gesperrt.',
  'Voce non trovata.': 'Eintrag nicht gefunden.',
  'Campo non valido.': 'Ungültiges Feld.',
  'Voce non trovata nel cestino.': 'Eintrag im Papierkorb nicht gefunden.',
  'Tipo di importazione non valido.': 'Ungültiger Importtyp.',
  'Nessuna importazione in corso.': 'Kein Import im Gange.',
  'Elenco non valido.': 'Ungültige Liste.',
  'URL non valido.': 'Ungültige URL.',
  'Si possono convertire solo gli accessi a un sito.':
    'Nur Website-Zugänge können umgewandelt werden.',
  'Non ci sono righe da segnalare per questa importazione.':
    'Für diesen Import gibt es keine Zeilen zu melden.',
  'Nessun vault.': 'Kein Tresor.',
  'Master password errata: il backup non è stato creato.':
    'Falsches Master-Passwort: Das Backup wurde nicht erstellt.',
  'Nessun backup scelto.': 'Kein Backup ausgewählt.',
  'Password del backup errata (oppure il file è stato modificato). Il vault attuale non è stato toccato.':
    'Falsches Backup-Passwort (oder die Datei wurde verändert). Der aktuelle Tresor wurde nicht verändert.',
  'Questo backup è stato creato da una versione più recente dell’app.':
    'Dieses Backup wurde von einer neueren Version der App erstellt.',
  'Il file scelto non è un backup valido di ApexCore Password Manager.':
    'Die gewählte Datei ist kein gültiges ApexCore Password Manager-Backup.',
  'Il contenuto del backup non è valido.': 'Der Inhalt des Backups ist ungültig.',
  'Nessun ripristino in corso.': 'Keine Wiederherstellung im Gange.',
  'Modalità non valida.': 'Ungültiger Modus.',
  'Campo vuoto.': 'Leeres Feld.',
  'Testo da copiare non valido.': 'Ungültiger Text zum Kopieren.',
  Modello: 'Vorlage',
  'Il file non è un Excel .xlsx valido (se è un CSV, salvalo con estensione .csv).':
    'Die Datei ist keine gültige Excel-.xlsx-Datei (bei einer CSV-Datei speichern Sie sie mit der Endung .csv).',
  'Non riesco a leggere il file Excel: è danneggiato, protetto da password o non è un .xlsx.':
    'Die Excel-Datei kann nicht gelesen werden: Sie ist beschädigt, passwortgeschützt oder keine .xlsx-Datei.',
  'Il file Excel non contiene fogli.': 'Die Excel-Datei enthält keine Tabellenblätter.',
  'Caricamento…': 'Wird geladen …',
  'Il vault è stato bloccato automaticamente.': 'Der Tresor wurde automatisch gesperrt.',
  'Apre la voce, così puoi correggerla': 'Öffnet den Eintrag, damit Sie ihn korrigieren können',
  'Audit delle password': 'Passwort-Prüfung',
  'Controllo in corso…': 'Prüfung läuft …',
  'Controllate {{checked}} voci con password. È solo una segnalazione: non viene cambiato nulla.':
    '{{checked}} Einträge mit Passwort geprüft. Das ist nur ein Hinweis: Es wird nichts geändert.',
  '✓ Nessun problema trovato.': '✓ Keine Probleme gefunden.',
  'Password riutilizzate ({{n}})': 'Wiederverwendete Passwörter ({{n}})',
  'La stessa password usata su più siti: se ne scoprono una, possono entrare in tutti. Meglio una password diversa per ogni sito.':
    'Dasselbe Passwort auf mehreren Websites: Wird eines entdeckt, kann man überall hinein. Besser ist für jede Website ein anderes Passwort.',
  'Se una viene scoperta, tutti questi account sono a rischio.':
    'Wird eines entdeckt, sind alle diese Konten gefährdet.',
  'Password deboli ({{n}})': 'Schwache Passwörter ({{n}})',
  'Password corte o prevedibili, facili da indovinare. Sostituiscile con una generata dal Generatore.':
    'Kurze oder vorhersehbare Passwörter, leicht zu erraten. Ersetzen Sie sie durch ein mit dem Generator erzeugtes.',
  'Entropia stimata sotto {{WEAK_BITS}} bit, oppure password molto comune.':
    'Geschätzte Entropie unter {{WEAK_BITS}} Bit oder ein sehr häufiges Passwort.',
  'password molto comune': 'sehr häufiges Passwort',
  '~{{bits}} bit': '~{{bits}} Bit',
  'Password vecchie ({{n}})': 'Alte Passwörter ({{n}})',
  'Password che non cambi da molto tempo: conviene rinnovarle, soprattutto per banca ed email.':
    'Passwörter, die Sie lange nicht geändert haben: Sie sollten erneuert werden, besonders bei Bank und E-Mail.',
  'Non cambiate da oltre {{OLD_YEARS}} anni (per le voci senza data si usa quella di creazione).':
    'Seit über {{OLD_YEARS}} Jahren nicht geändert (bei Einträgen ohne Datum gilt das Erstellungsdatum).',
  '{{link}} — {{years}} anni': '{{link}} — {{years}} Jahre',
  Chiudi: 'Schließen',
  'Backup salvato ({{entries}} voci): {{v1}}': 'Backup gespeichert ({{entries}} Einträge): {{v1}}',
  'Esporta backup cifrato': 'Verschlüsseltes Backup exportieren',
  'Il file è cifrato con la tua master password e contiene tutte le voci (cestino compreso). Dopo aver confermato scegli tu la cartella: anche un disco di rete o il NAS.':
    'Die Datei wird mit Ihrem Master-Passwort verschlüsselt und enthält alle Einträge (einschließlich Papierkorb). Nach der Bestätigung wählen Sie den Ordner: auch ein Netzlaufwerk oder NAS ist möglich.',
  'La finestra di salvataggio si aprirà in:': 'Das Speicherfenster öffnet sich in:',
  'Download di Windows': 'Windows-Downloads',
  '(puoi scegliere una cartella predefinita da Impostazioni)':
    '(Sie können in den Einstellungen einen Standardordner wählen)',
  'Reinserisci la master password': 'Master-Passwort erneut eingeben',
  'Per sicurezza la chiediamo di nuovo anche se il vault è già aperto. Il backup viene cifrato con questa password.':
    'Aus Sicherheitsgründen fragen wir erneut, obwohl der Tresor bereits geöffnet ist. Das Backup wird mit diesem Passwort verschlüsselt.',
  'Per ripristinare servirà questa stessa password. Se in futuro cambi la master password, i vecchi backup richiedono comunque quella con cui sono stati creati.':
    'Zum Wiederherstellen wird dasselbe Passwort benötigt. Ändern Sie das Master-Passwort später, brauchen alte Backups weiterhin das Passwort, mit dem sie erstellt wurden.',
  'Cifratura in corso…': 'Verschlüsselung läuft …',
  'Scegli dove salvare…': 'Speicherort wählen …',
  'ApexCore Password Manager': 'ApexCore Password Manager',
  'Versione dell’app installata': 'Installierte App-Version',
  'Esportate {{count}} voci in chiaro. Cancella il file appena non ti serve più.':
    '{{count}} Einträge im Klartext exportiert. Löschen Sie die Datei, sobald Sie sie nicht mehr brauchen.',
  'Esporta in CSV (in chiaro)': 'Als CSV exportieren (Klartext)',
  '<strong>Attenzione: il file NON sarà cifrato.</strong> Conterrà tutte le tue password in chiaro, leggibili da chiunque abbia il file (o lo trovi nel cestino, in un backup del PC, su un NAS…). Usalo solo per stampare o per passare a un altro gestore, e cancellalo subito dopo (anche dal Cestino di Windows).':
    '<strong>Achtung: Die Datei wird NICHT verschlüsselt.</strong> Sie enthält alle Ihre Passwörter im Klartext, lesbar für jeden, der die Datei hat (oder sie im Papierkorb, in einem PC-Backup, auf einem NAS … findet). Verwenden Sie sie nur zum Drucken oder zum Wechsel zu einem anderen Manager und löschen Sie sie sofort danach (auch aus dem Windows-Papierkorb).',
  'Colonne: Nome; URL; Username; Password; Note, separate da punto e virgola (si apre già a colonne in Excel). Gli altri tipi di voce (PIN, chiavi API, note sicure, credenziali multiple) vengono ricondotti a queste colonne: ciò che non ha una colonna propria finisce in Note. Il cestino non è incluso. Le celle che iniziano con = + - @ hanno un apostrofo davanti, perché Excel non le scambi per formule.':
    'Spalten: Name; URL; Benutzername; Passwort; Notizen, durch Semikolon getrennt (öffnet sich in Excel bereits in Spalten). Andere Eintragstypen (PIN, API-Schlüssel, sichere Notizen, mehrfache Zugangsdaten) werden auf diese Spalten abgebildet: Was keine eigene Spalte hat, landet in Notizen. Der Papierkorb ist nicht enthalten. Zellen, die mit = + - @ beginnen, erhalten ein Apostroph davor, damit Excel sie nicht für Formeln hält.',
  'Per sicurezza la chiediamo di nuovo anche se il vault è già aperto.':
    'Aus Sicherheitsgründen fragen wir erneut, obwohl der Tresor bereits geöffnet ist.',
  'Conferma di aver capito che il file conterrà le password leggibili da chiunque':
    'Bestätigen Sie, dass Sie wissen: Die Datei enthält Passwörter, die jeder lesen kann',
  'Ho capito: il file conterrà le mie password in chiaro':
    'Ich verstehe: Die Datei enthält meine Passwörter im Klartext',
  'Scegli dove salvare il file CSV in chiaro': 'Speicherort der Klartext-CSV-Datei wählen',
  'Spunta prima la casella per confermare di aver capito':
    'Setzen Sie zuerst den Haken, um zu bestätigen, dass Sie es verstehen',
  'Esportazione…': 'Export läuft …',
  Esporta: 'Exportieren',
  'Porta i tuoi dati fuori da ApexCore.': 'Holen Sie Ihre Daten aus ApexCore heraus.',
  'Copia di sicurezza (.vpbackup) protetta dalla master password: per ripristinare il vault.':
    'Backup-Kopie (.vpbackup), durch das Master-Passwort geschützt: zum Wiederherstellen des Tresors.',
  'Crea un file di backup protetto dalla master password: conservalo in un posto sicuro (NAS, chiavetta)':
    'Erstellt eine durch das Master-Passwort geschützte Backup-Datei: Bewahren Sie sie an einem sicheren Ort auf (NAS, USB-Stick)',
  'Elenco leggibile con le password in chiaro, per stamparlo o passare a un altro gestore.':
    'Lesbare Liste mit Passwörtern im Klartext, zum Drucken oder für den Wechsel zu einem anderen Manager.',
  'Attenzione: il file non è cifrato. Chiede la master password e va cancellato appena non serve più.':
    'Achtung: Die Datei ist nicht verschlüsselt. Es wird das Master-Passwort verlangt, und die Datei sollte gelöscht werden, sobald sie nicht mehr gebraucht wird.',
  'Importa e ripristina': 'Importieren und wiederherstellen',
  'Porta dentro ApexCore dati che hai già.': 'Bringen Sie vorhandene Daten in ApexCore.',
  'Da Chrome, Edge, Firefox, oppure dal nostro modello compilato.':
    'Aus Chrome, Edge, Firefox oder aus unserer ausgefüllten Vorlage.',
  'Porta nel vault le password salvate in Chrome, Edge o Firefox (file CSV), oppure un elenco compilato col nostro modello (CSV o Excel)':
    'Bringt die in Chrome, Edge oder Firefox gespeicherten Passwörter (CSV-Datei) oder eine mit unserer Vorlage ausgefüllte Liste (CSV oder Excel) in den Tresor',
  'Ripristina da backup': 'Aus Backup wiederherstellen',
  'Unisci o sostituisci con un file .vpbackup. Il vault attuale resta intatto finché non confermi.':
    'Mit einer .vpbackup-Datei zusammenführen oder ersetzen. Der aktuelle Tresor bleibt unverändert, bis Sie bestätigen.',
  'Recupera le voci da un file .vpbackup: puoi unirle a quelle attuali o sostituire tutto':
    'Stellt Einträge aus einer .vpbackup-Datei wieder her: Sie können sie mit den aktuellen zusammenführen oder alles ersetzen',
  Sicurezza: 'Sicherheit',
  'Controlla la qualità delle tue password.': 'Prüfen Sie die Qualität Ihrer Passwörter.',
  'Segnala password deboli, riutilizzate o vecchie. Solo segnalazione.':
    'Meldet schwache, wiederverwendete oder alte Passwörter. Nur ein Hinweis.',
  'Controlla il vault e ti dice quali password sono deboli, riutilizzate o vecchie. Non cambia nulla da solo.':
    'Prüft den Tresor und zeigt, welche Passwörter schwach, wiederverwendet oder alt sind. Es ändert nichts von selbst.',
  Dati: 'Daten',
  'Chiude questa finestra e torna all’elenco delle voci (scorciatoia: Esc)':
    'Schließt dieses Fenster und kehrt zur Eintragsliste zurück (Tastenkürzel: Esc)',
  'Torna al Vault': 'Zurück zum Tresor',
  'Nasconde di nuovo il valore': 'Blendet den Wert wieder aus',
  'Mostra il valore a schermo (resta visibile finché non lo nascondi)':
    'Zeigt den Wert auf dem Bildschirm (bleibt sichtbar, bis Sie ihn ausblenden)',
  Nascondi: 'Ausblenden',
  Mostra: 'Anzeigen',
  'Copia negli appunti senza mostrarlo; verrà cancellato in automatico dopo pochi secondi':
    'Kopiert in die Zwischenablage, ohne den Wert anzuzeigen; er wird nach wenigen Sekunden automatisch gelöscht',
  'Aggiornata il {{v0}}': 'Aktualisiert am {{v0}}',
  'Spostare nel cestino? Potrai recuperarla per 30 giorni.':
    'In den Papierkorb verschieben? Sie können ihn 30 Tage lang wiederherstellen.',
  No: 'Nein',
  'Sì, sposta': 'Ja, verschieben',
  'Trasforma questa voce in “Credenziali multiple” per aggiungere PIN, codice utente e codice seriale. I dati attuali restano.':
    'Wandelt diesen Eintrag in „Mehrfache Zugangsdaten“ um, damit Sie PIN, Benutzercode und Seriencode hinzufügen können. Die aktuellen Daten bleiben erhalten.',
  'Converti in Credenziali multiple': 'In Mehrfache Zugangsdaten umwandeln',
  'Sposta la voce nel Cestino: potrai recuperarla per 30 giorni':
    'Verschiebt den Eintrag in den Papierkorb: Sie können ihn 30 Tage lang wiederherstellen',
  Elimina: 'Löschen',
  'Cambia i dati di questa voce': 'Ändert die Daten dieses Eintrags',
  'Nuova voce': 'Neuer Eintrag',
  'I campi con * sono obbligatori.': 'Mit * markierte Felder sind Pflichtfelder.',
  'URL ipotizzato dal nome: controllalo prima di salvare.':
    'Aus dem Namen abgeleitete URL: Prüfen Sie sie vor dem Speichern.',
  'Compila almeno uno tra i campi riservati.':
    'Füllen Sie mindestens eines der vertraulichen Felder aus.',
  'Chiude il modulo senza salvare le modifiche':
    'Schließt das Formular, ohne die Änderungen zu speichern',
  'Compila prima i campi obbligatori (contrassegnati con *)':
    'Füllen Sie zuerst die Pflichtfelder aus (mit * markiert)',
  'Salva la voce nel vault (cifrata)': 'Speichert den Eintrag im Tresor (verschlüsselt)',
  'Salvataggio…': 'Speichern …',
  Salva: 'Speichern',
  'Nessuna voce salvata. Aggiungi la prima!':
    'Keine Einträge gespeichert. Fügen Sie den ersten hinzu!',
  'Nessun risultato.': 'Keine Ergebnisse.',
  'Siti salvati': 'Gespeicherte Websites',
  'Clic per vedere i dettagli, copiare username e password o modificare la voce':
    'Klicken Sie, um Details anzuzeigen, Benutzername und Passwort zu kopieren oder den Eintrag zu bearbeiten',
  'Password copiata. Verrà cancellata dagli appunti tra {{clearsInSeconds}} secondi.':
    'Passwort kopiert. Es wird in {{clearsInSeconds}} Sekunden aus der Zwischenablage gelöscht.',
  'Generatore di password': 'Passwortgenerator',
  Generatore: 'Generator',
  'Chiudi il generatore': 'Generator schließen',
  'Nasconde il pannello del generatore': 'Blendet das Generator-Fenster aus',
  'Tipo di generatore': 'Generatortyp',
  'Sequenza casuale di lettere, numeri e simboli: la più sicura, ma difficile da ricordare':
    'Zufällige Folge aus Buchstaben, Zahlen und Symbolen: am sichersten, aber schwer zu merken',
  'Più parole italiane casuali: facile da ricordare e da digitare, ottima come master password':
    'Mehrere zufällige italienische Wörter: leicht zu merken und einzutippen, ideal als Master-Passwort',
  'Password casuale': 'Zufallspasswort',
  Passphrase: 'Passphrase',
  'Crea una nuova password casuale con le opzioni scelte sotto':
    'Erstellt ein neues Zufallspasswort mit den unten gewählten Optionen',
  Genera: 'Erzeugen',
  'Copia la password negli appunti (verrà cancellata in automatico)':
    'Kopiert das Passwort in die Zwischenablage (wird automatisch gelöscht)',
  'Inserisce questa password nel modulo aperto (poi ricordati di salvare)':
    'Fügt dieses Passwort in das geöffnete Formular ein (danach nicht das Speichern vergessen)',
  'Prima apri una voce in modifica o creane una nuova: poi potrai inserire qui la password':
    'Öffnen Sie zuerst einen Eintrag zum Bearbeiten oder legen Sie einen neuen an: Dann können Sie das Passwort hier einfügen',
  'Usa questa': 'Diese verwenden',
  'Lunghezza:': 'Länge:',
  'Più è lunga, più è sicura. Per un account importante usa almeno 16 caratteri.':
    'Je länger, desto sicherer. Für ein wichtiges Konto verwenden Sie mindestens 16 Zeichen.',
  'Trascina per scegliere la lunghezza': 'Ziehen, um die Länge zu wählen',
  'Lunghezza (numero)': 'Länge (Zahl)',
  'Maiuscole (A-Z)': 'Großbuchstaben (A-Z)',
  'Include lettere maiuscole': 'Enthält Großbuchstaben',
  'Minuscole (a-z)': 'Kleinbuchstaben (a-z)',
  'Include lettere minuscole': 'Enthält Kleinbuchstaben',
  'Numeri (0-9)': 'Zahlen (0-9)',
  'Include cifre da 0 a 9': 'Enthält Ziffern von 0 bis 9',
  'Simboli (!@#$…)': 'Symbole (!@#$…)',
  'Include simboli: rendono la password più robusta, ma alcuni siti non li accettano':
    'Enthält Symbole: Sie machen das Passwort stärker, aber manche Websites akzeptieren sie nicht',
  'Toglie i caratteri che si confondono a occhio (I, l, 1, |, O, 0, o): utile se devi ricopiare la password a mano':
    'Entfernt Zeichen, die man leicht verwechselt (I, l, 1, |, O, 0, o): nützlich, wenn Sie das Passwort von Hand abschreiben müssen',
  'Escludi caratteri ambigui (I l 1 | O 0 o)': 'Mehrdeutige Zeichen ausschließen (I l 1 | O 0 o)',
  'Icona (facoltativa)': 'Symbol (optional)',
  'Serve solo a riconoscere la voce a colpo d’occhio nell’elenco. Se non scegli nulla si usa l’iniziale del nome.':
    'Dient nur dazu, den Eintrag in der Liste auf einen Blick zu erkennen. Wählen Sie nichts, wird der Anfangsbuchstabe des Namens verwendet.',
  Icona: 'Symbol',
  'Nessuna icona: nell’elenco compare la prima lettera del nome':
    'Kein Symbol: In der Liste erscheint der erste Buchstabe des Namens',
  Iniziale: 'Anfangsbuchstabe',
  'Categoria: {{label}}': 'Kategorie: {{label}}',
  'Come vuoi chiamare la voce nell’elenco. Se vuoto si usa il sito dell’URL.':
    'Wie Sie den Eintrag in der Liste nennen möchten. Leer = die Website aus der URL wird verwendet.',
  'Indirizzo del sito (facoltativo).': 'Adresse der Website (optional).',
  'Nome utente o email (facoltativo).': 'Benutzername oder E-Mail (optional).',
  'Obbligatoria: senza password la riga non viene importata.':
    'Erforderlich: Eine Zeile ohne Passwort wird nicht importiert.',
  'Testo libero (facoltativo).': 'Freitext (optional).',
  'Modello salvato. Compilalo (una riga per voce) e importalo da qui.':
    'Vorlage gespeichert. Füllen Sie sie aus (eine Zeile pro Eintrag) und importieren Sie sie von hier.',
  'Modello aperto. Compilalo, salvalo (va bene anche come .xlsx) e poi importalo da qui. Il file temporaneo viene cancellato alla chiusura dell’app.':
    'Vorlage geöffnet. Füllen Sie sie aus, speichern Sie sie (auch als .xlsx möglich) und importieren Sie sie dann von hier. Die temporäre Datei wird beim Schließen der App gelöscht.',
  'Apri il file a mano: {{path}}': 'Öffnen Sie die Datei von Hand: {{path}}',
  'Report salvato. Aprilo con Excel: ogni riga dice cosa correggere nel file originale.':
    'Bericht gespeichert. Öffnen Sie ihn mit Excel: Jede Zeile sagt, was in der Originaldatei zu korrigieren ist.',
  'Importate {{imported}} voci.': '{{imported}} Einträge importiert.',
  'Salva un file con il numero di ogni riga non importata, il motivo e cosa correggere. Non contiene password né note.':
    'Speichert eine Datei mit der Nummer jeder nicht importierten Zeile, dem Grund und was zu korrigieren ist. Sie enthält keine Passwörter oder Notizen.',
  'Importazione completata': 'Import abgeschlossen',
  '<strong>1</strong> voce importata nel vault.':
    '<strong>1</strong> Eintrag in den Tresor importiert.',
  '<strong>{{n}}</strong> voci importate nel vault.':
    '<strong>{{n}}</strong> Einträge in den Tresor importiert.',
  '<strong>1</strong> riga non è stata importata ({{fix}} da correggere, {{dup}} già presenti). Scarica il report per sapere quali sono e perché, poi correggi il file originale e importalo di nuovo.':
    '<strong>1</strong> Zeile wurde nicht importiert ({{fix}} zu korrigieren, {{dup}} bereits vorhanden). Laden Sie den Bericht herunter, um zu sehen, welche und warum, korrigieren Sie dann die Originaldatei und importieren Sie sie erneut.',
  '<strong>{{n}}</strong> righe non sono state importate ({{fix}} da correggere, {{dup}} già presenti). Scarica il report per sapere quali sono e perché, poi correggi il file originale e importalo di nuovo.':
    '<strong>{{n}}</strong> Zeilen wurden nicht importiert ({{fix}} zu korrigieren, {{dup}} bereits vorhanden). Laden Sie den Bericht herunter, um zu sehen, welche und warum, korrigieren Sie dann die Originaldatei und importieren Sie sie erneut.',
  'Nessuna riga scartata.': 'Keine Zeilen übersprungen.',
  'Scarica il report degli errori': 'Fehlerbericht herunterladen',
  'Importa il tuo file': 'Datei importieren',
  'Scegli il file esportato da Chrome, Edge o Firefox, oppure il modello compilato (CSV o Excel .xlsx). Prima di importare vedrai un riepilogo: nulla viene salvato finché non confermi.':
    'Wählen Sie die aus Chrome, Edge oder Firefox exportierte Datei oder die ausgefüllte Vorlage (CSV oder Excel .xlsx). Vor dem Import sehen Sie eine Zusammenfassung: Nichts wird gespeichert, bis Sie bestätigen.',
  'Sceglie il file CSV o Excel da importare. Vedrai un riepilogo prima che venga salvato qualcosa.':
    'Wählt die zu importierende CSV- oder Excel-Datei. Sie sehen eine Zusammenfassung, bevor etwas gespeichert wird.',
  'Scegli file…': 'Datei auswählen …',
  "Il file contiene le password in chiaro: dopo l'importazione eliminalo (anche dal Cestino) e, se possibile, svuota il cestino di Windows. Su un SSD l'eliminazione non è sicura al 100%.":
    'Die Datei enthält die Passwörter im Klartext: Löschen Sie sie nach dem Import (auch aus dem Papierkorb) und leeren Sie wenn möglich den Windows-Papierkorb. Auf einer SSD ist das Löschen nicht zu 100 % sicher.',
  'Non hai ancora un file? Scarica il modello': 'Noch keine Datei? Laden Sie die Vorlage herunter',
  'Una riga per ogni voce, sotto l’intestazione. Apri il file con Excel o il Blocco note.':
    'Eine Zeile pro Eintrag, unter der Kopfzeile. Öffnen Sie die Datei mit Excel oder dem Editor.',
  '<strong>Password</strong> è obbligatoria: le righe senza password vengono saltate.':
    '<strong>Passwort</strong> ist erforderlich: Zeilen ohne Passwort werden übersprungen.',
  'Se lasci vuoto <strong>Nome</strong>, si usa il sito ricavato dall’URL.':
    'Lassen Sie <strong>Name</strong> leer, wird die aus der URL ermittelte Website verwendet.',
  'La riga <strong>ESEMPIO</strong> e le righe che iniziano con <code>#</code> (istruzioni) vengono ignorate.':
    'Die Zeile <strong>BEISPIEL</strong> und Zeilen, die mit <code>#</code> beginnen (Anweisungen), werden ignoriert.',
  'Apre subito il modello come file Excel (.xlsx), con le colonne già separate, senza scegliere dove salvarlo. Il file temporaneo si cancella alla chiusura dell’app.':
    'Öffnet die Vorlage sofort als Excel-Datei (.xlsx) mit bereits getrennten Spalten, ohne Speicherort zu wählen. Die temporäre Datei wird beim Schließen der App gelöscht.',
  'Apri modello con Excel': 'Vorlage mit Excel öffnen',
  'Salva sul PC un file CSV già pronto, con istruzioni e una riga di esempio, da compilare e poi importare':
    'Speichert eine fertige CSV-Datei auf dem PC mit Anweisungen und einer Beispielzeile zum Ausfüllen und anschließenden Importieren',
  'Scarica modello CSV': 'CSV-Vorlage herunterladen',
  '<strong>{{file}}</strong>: {{n}} righe lette.':
    '<strong>{{file}}</strong>: {{n}} Zeilen gelesen.',
  '<strong>{{n}}</strong> da importare': '<strong>{{n}}</strong> zu importieren',
  '{{duplicates}} già presenti (stesso sito, username e password): saltate':
    '{{duplicates}} bereits vorhanden (gleiche Website, gleicher Benutzername und gleiches Passwort): übersprungen',
  '{{length}} non importabili': '{{length}} nicht importierbar',
  'Righe non importabili': 'Nicht importierbare Zeilen',
  'riga {{line}}: {{reason}}': 'Zeile {{line}}: {{reason}}',
  "Il numero di riga è quello del file (in Excel, il numero a sinistra). Scarica il report per avere l'elenco completo con cosa correggere.":
    'Die Zeilennummer ist die in der Datei (in Excel die Nummer links). Laden Sie den Bericht herunter, um die vollständige Liste mit den nötigen Korrekturen zu erhalten.',
  'Importa come': 'Importieren als',
  'Ogni riga diventa un normale accesso a un sito: username e password':
    'Jede Zeile wird zu einem normalen Website-Zugang: Benutzername und Passwort',
  'Ogni riga diventa una voce “Credenziali multiple”: poi potrai aggiungere PIN, codice utente e codice seriale':
    'Jede Zeile wird zu einem Eintrag „Mehrfache Zugangsdaten“: Danach können Sie PIN, Benutzercode und Seriencode hinzufügen',
  'Credenziali multiple (PIN e codici si aggiungono dopo)':
    'Mehrfache Zugangsdaten (PIN und Codes werden später ergänzt)',
  'Importa 1 voce': '1 Eintrag importieren',
  'Importa {{n}} voci': '{{n}} Einträge importieren',
  'Voci senza URL ({{length}})': 'Einträge ohne URL ({{length}})',
  "Per {{length}} voci l'elenco locale propone un sito: controlla e spunta quelle giuste. ":
    'Für {{length}} Einträge schlägt die lokale Liste eine Website vor: Prüfen Sie sie und haken Sie die richtigen an. ',
  'Nessuna voce coincide con l’elenco locale. ':
    'Kein Eintrag stimmt mit der lokalen Liste überein. ',
  "Per le altre apri la voce per scrivere l'URL, oppure cerca il sito sul web.":
    'Bei den übrigen öffnen Sie den Eintrag, um die URL einzutragen, oder suchen die Website im Web.',
  'nessuna proposta': 'kein Vorschlag',
  'Apre la voce per scrivere l’indirizzo a mano':
    'Öffnet den Eintrag, um die Adresse von Hand einzutragen',
  Apri: 'Öffnen',
  'Apre il browser con una ricerca del nome, per trovare l’indirizzo':
    'Öffnet den Browser mit einer Suche nach dem Namen, um die Adresse zu finden',
  'Cerca sul Web': 'Im Web suchen',
  'Scrive nelle voci spuntate l’indirizzo proposto':
    'Schreibt die vorgeschlagene Adresse in die angehakten Einträge',
  'Applica 1 proposta': '1 Vorschlag übernehmen',
  'Applica {{n}} proposte': '{{n}} Vorschläge übernehmen',
  'Apre il browser con una ricerca del nome, per trovare l’indirizzo giusto':
    'Öffnet den Browser mit einer Suche nach dem Namen, um die richtige Adresse zu finden',
  "Non è nell'elenco locale: apre il browser con una ricerca del nome.":
    'Nicht in der lokalen Liste: Öffnet den Browser mit einer Suche nach dem Namen.',
  'Trattino  -': 'Bindestrich  -',
  Spazio: 'Leerzeichen',
  'Punto  .': 'Punkt  .',
  'Sottolineato  _': 'Unterstrich  _',
  Nessuno: 'Keiner',
  'Passphrase copiata. Verrà cancellata dagli appunti tra {{clearsInSeconds}} secondi.':
    'Passphrase kopiert. Sie wird in {{clearsInSeconds}} Sekunden aus der Zwischenablage gelöscht.',
  'Passphrase corta ({{v0}} bit): aggiungi parole.':
    'Kurze Passphrase ({{v0}} Bit): Fügen Sie Wörter hinzu.',
  'Crea una nuova frase con parole italiane scelte a caso':
    'Erstellt eine neue Passphrase aus zufällig gewählten italienischen Wörtern',
  'Copia la frase negli appunti (verrà cancellata in automatico)':
    'Kopiert die Passphrase in die Zwischenablage (wird automatisch gelöscht)',
  'Inserisce questa frase nel modulo aperto (poi ricordati di salvare)':
    'Fügt diese Passphrase in das geöffnete Formular ein (danach nicht das Speichern vergessen)',
  'Prima apri una voce in modifica o creane una nuova: poi potrai inserire qui la frase':
    'Öffnen Sie zuerst einen Eintrag zum Bearbeiten oder legen Sie einen neuen an: Dann können Sie die Passphrase hier einfügen',
  'Parole:': 'Wörter:',
  'Ogni parola aggiunge sicurezza. Con 6 o più parole la frase è molto robusta.':
    'Jedes Wort erhöht die Sicherheit. Ab 6 Wörtern ist die Passphrase sehr stark.',
  Separatore: 'Trennzeichen',
  'Il simbolo messo tra una parola e la successiva (o nessuno).':
    'Das Symbol zwischen einem Wort und dem nächsten (oder keines).',
  'Scrive in maiuscolo la prima lettera di ogni parola: alcuni siti richiedono almeno una maiuscola':
    'Schreibt den ersten Buchstaben jedes Wortes groß: Manche Websites verlangen mindestens einen Großbuchstaben',
  'Iniziali maiuscole': 'Anfangsbuchstaben groß',
  'Aggiunge due cifre in fondo: alcuni siti richiedono almeno un numero':
    'Fügt am Ende zwei Ziffern hinzu: Manche Websites verlangen mindestens eine Zahl',
  'Numero finale di due cifre': 'Zweistellige Zahl am Ende',
  '{{length}} parole italiane: ogni parola vale 11 bit. Consigliate almeno 6 parole.':
    '{{length}} italienische Wörter: Jedes Wort bringt 11 Bit. Mindestens 6 Wörter empfohlen.',
  'Nasconde di nuovo il testo': 'Blendet den Text wieder aus',
  'Mostra il testo digitato (attenzione a chi guarda lo schermo)':
    'Zeigt den eingegebenen Text an (Vorsicht vor Blicken auf den Bildschirm)',
  'Ripristino completato: {{added}} voci aggiunte, {{updated}} aggiornate.':
    'Wiederherstellung abgeschlossen: {{added}} Einträge hinzugefügt, {{updated}} aktualisiert.',
  'Vault sostituito con il backup ({{total}} voci). Copia del vault precedente conservata accanto a vault.enc.':
    'Tresor durch das Backup ersetzt ({{total}} Einträge). Eine Kopie des vorherigen Tresors wurde neben vault.enc aufbewahrt.',
  'Scegli un file .vpbackup. Fino alla tua conferma finale il vault attuale non viene modificato.':
    'Wählen Sie eine .vpbackup-Datei. Der aktuelle Tresor wird erst nach Ihrer endgültigen Bestätigung geändert.',
  'File:': 'Datei:',
  'Password del backup': 'Backup-Passwort',
  'La master password che avevi quando hai creato il backup (può essere diversa da quella di adesso).':
    'Das Master-Passwort, das Sie beim Erstellen des Backups hatten (es kann vom aktuellen abweichen).',
  'È la master password in uso quando è stato creato il backup (può essere diversa da quella attuale).':
    'Es ist das Master-Passwort, das beim Erstellen des Backups verwendet wurde (es kann vom aktuellen abweichen).',
  'Altro file…': 'Andere Datei …',
  'Verifica in corso…': 'Prüfung läuft …',
  'Apri backup': 'Backup öffnen',
  'Backup del': 'Backup vom',
  voci: 'Einträge',
  ' (+ {{trashed}} nel cestino)': ' (+ {{trashed}} im Papierkorb)',
  'Come ripristinare': 'So stellen Sie wieder her',
  'Sicuro: aggiunge le voci mancanti e tiene la copia più recente. Non toglie niente.':
    'Sicher: Fügt fehlende Einträge hinzu und behält die neuere Kopie. Es wird nichts entfernt.',
  '<strong>Unisci</strong> (consigliato): aggiunge {{added}} voci mancanti e aggiorna {{updated}} con la copia più recente; non elimina nulla.':
    '<strong>Zusammenführen</strong> (empfohlen): fügt {{added}} fehlende Einträge hinzu und aktualisiert {{updated}} mit der neueren Kopie; es wird nichts gelöscht.',
  'Attenzione: il vault diventa identico al backup. Le voci create dopo il backup andrebbero perse (resta una copia del file attuale).':
    'Achtung: Der Tresor wird identisch mit dem Backup. Nach dem Backup erstellte Einträge gingen verloren (eine Kopie der aktuellen Datei bleibt erhalten).',
  '<strong>Sostituisci tutto</strong>: il vault diventa identico al backup. Le voci attuali non presenti nel backup vanno perse (una copia del file attuale viene conservata).':
    '<strong>Alles ersetzen</strong>: Der Tresor wird identisch mit dem Backup. Aktuelle Einträge, die nicht im Backup sind, gehen verloren (eine Kopie der aktuellen Datei bleibt erhalten).',
  'Sostituisci il vault': 'Tresor ersetzen',
  'Unisci al vault': 'Mit dem Tresor zusammenführen',
  'Oltre alla master password, il vault chiede la verifica del dispositivo (Windows Hello: volto, impronta o PIN).':
    'Zusätzlich zum Master-Passwort verlangt der Tresor die Geräteprüfung (Windows Hello: Gesicht, Fingerabdruck oder PIN).',
  'Il vault è protetto solo dalla master password.':
    'Der Tresor ist nur durch das Master-Passwort geschützt.',
  '30 secondi': '30 Sekunden',
  '1 minuto': '1 Minute',
  '2 minuti': '2 Minuten',
  '5 minuti': '5 Minuten',
  'Mai (solo blocco manuale)': 'Nie (nur manuelle Sperre)',
  'Cartella dei backup: Download di Windows.': 'Backup-Ordner: Windows-Downloads.',
  'Cartella predefinita per i backup salvata.': 'Standardordner für Backups gespeichert.',
  'Blocco automatico disattivato.': 'Automatische Sperre deaktiviert.',
  'Blocco automatico dopo {{time}}.': 'Automatische Sperre nach {{time}}.',
  Impostazioni: 'Einstellungen',
  'Sicurezza e promemoria. Le modifiche valgono dopo aver premuto Salva.':
    'Sicherheit und Erinnerungen. Änderungen gelten, nachdem Sie auf Speichern geklickt haben.',
  Lingua: 'Sprache',
  'La lingua dell’interfaccia. “Automatica” segue la lingua di Windows.':
    'Die Sprache der Oberfläche. „Automatisch“ folgt der Windows-Sprache.',
  'Automatica (lingua di Windows)': 'Automatisch (Windows-Sprache)',
  'Blocco automatico dopo inattività': 'Automatische Sperre bei Inaktivität',
  'Se non tocchi mouse o tastiera per questo tempo, il vault si blocca da solo e per rientrare serve di nuovo la master password.':
    'Wenn Sie Maus und Tastatur so lange nicht berühren, sperrt sich der Tresor selbst, und zum erneuten Öffnen wird wieder das Master-Passwort benötigt.',
  'Quando riduci la finestra a icona il vault si blocca subito, senza aspettare il tempo di inattività':
    'Beim Minimieren des Fensters sperrt sich der Tresor sofort, ohne die Inaktivitätszeit abzuwarten',
  'Blocca immediatamente alla minimizzazione': 'Beim Minimieren sofort sperren',
  'Avvisa delle scadenze con anticipo di (giorni)': 'Vor Ablauf warnen, Vorlauf (Tage)',
  'Per le voci con una data di scadenza (carte, chiavi, firme digitali) compare un promemoria in cima all’elenco con questo anticipo.':
    'Für Einträge mit Ablaufdatum (Karten, Schlüssel, digitale Signaturen) erscheint mit diesem Vorlauf eine Erinnerung oben in der Liste.',
  'Cartella predefinita per i backup': 'Standardordner für Backups',
  'Quando esporti un backup, la finestra di salvataggio si apre direttamente qui, con il nome del file già pronto. Se non scegli nulla si usa la cartella Download di Windows.':
    'Beim Export eines Backups öffnet sich das Speicherfenster direkt hier, mit bereits ausgefülltem Dateinamen. Wählen Sie nichts, wird der Windows-Ordner „Downloads“ verwendet.',
  'Download di Windows (predefinita)': 'Windows-Downloads (Standard)',
  'Scegli la cartella (anche su un altro disco o sul NAS) in cui salvare di solito i backup':
    'Wählen Sie den Ordner (auch auf einem anderen Laufwerk oder dem NAS), in dem Backups üblicherweise gespeichert werden',
  'Scegli…': 'Wählen …',
  'Torna alla cartella Download di Windows': 'Zurück zum Windows-Ordner „Downloads“',
  Predefinita: 'Standard',
  'Il timer di inattività continua anche con la finestra minimizzata (predefinito 5 minuti). Il vault si blocca anche quando blocchi Windows o il PC va in sospensione. Al blocco vengono azzerate le chiavi e svuotati gli appunti.':
    'Der Inaktivitäts-Timer läuft auch bei minimiertem Fenster weiter (Standard 5 Minuten). Der Tresor sperrt sich auch, wenn Sie Windows sperren oder der PC in den Ruhezustand geht. Beim Sperren werden die Schlüssel gelöscht und die Zwischenablage geleert.',
  'Chiude le impostazioni senza salvare': 'Schließt die Einstellungen ohne zu speichern',
  'Applica e salva le impostazioni': 'Wendet die Einstellungen an und speichert sie',
  'Scorciatoia per bloccare subito (valida in tutto Windows)':
    'Tastenkombination zum sofortigen Sperren (gilt in ganz Windows)',
  'Clicca il campo e premi la combinazione di tasti che vuoi (es. Ctrl+Alt+L). Con Canc o Backspace la disattivi. Funziona anche se la finestra non è in primo piano.':
    'Klicken Sie in das Feld und drücken Sie die gewünschte Tastenkombination (z. B. Strg+Alt+L). Mit Entf oder Rücktaste deaktivieren Sie sie. Sie funktioniert auch, wenn das Fenster nicht im Vordergrund ist.',
  'Premi la combinazione…': 'Tastenkombination drücken …',
  Disattivata: 'Deaktiviert',
  'Scorciatoia disattivata.': 'Tastenkombination deaktiviert.',
  'Serve almeno Ctrl, Alt o Win più una lettera, una cifra o un tasto F.':
    'Mindestens Strg, Alt oder Win plus ein Buchstabe, eine Ziffer oder eine F-Taste ist nötig.',
  'Ripristina la scorciatoia consigliata': 'Stellt die empfohlene Tastenkombination wieder her',
  'Nessuna scorciatoia: il blocco resta possibile con il pulsante “Blocca ora”':
    'Keine Tastenkombination: Sie können weiterhin mit der Schaltfläche „Jetzt sperren“ sperren',
  Disattiva: 'Deaktivieren',
  'Stima di quanto è difficile indovinare la password. Più bit = più sicura. Puntare almeno a “Buona”.':
    'Schätzung, wie schwer das Passwort zu erraten ist. Mehr Bit = sicherer. Streben Sie mindestens „Gut“ an.',
  'Robustezza: —': 'Stärke: —',
  'Robustezza: {{label}} (~{{bits}} bit di entropia)': 'Stärke: {{label}} (~{{bits}} Bit Entropie)',
  'Esce dal Cestino e torna all’elenco delle voci':
    'Verlässt den Papierkorb und kehrt zur Eintragsliste zurück',
  'Le voci eliminate restano qui 30 giorni: puoi ripristinarle, poi spariscono per sempre':
    'Gelöschte Einträge bleiben hier 30 Tage: Sie können sie wiederherstellen, danach verschwinden sie endgültig',
  Cestino: 'Papierkorb',
  'Annulla: il Cestino resta com’è': 'Abbrechen: Der Papierkorb bleibt unverändert',
  'Elimina per sempre tutte le voci del Cestino. Non si può annullare.':
    'Löscht alle Einträge im Papierkorb endgültig. Das kann nicht rückgängig gemacht werden.',
  'Elimina tutto': 'Alle löschen',
  'Elimina definitivamente tutte le voci del Cestino (ti chiederà conferma)':
    'Löscht alle Einträge im Papierkorb endgültig (es wird um Bestätigung gebeten)',
  Svuota: 'Leeren',
  'Il cestino è vuoto. Le voci eliminate restano qui 30 giorni.':
    'Der Papierkorb ist leer. Gelöschte Einträge bleiben hier 30 Tage.',
  'eliminata definitivamente tra 1 giorno': 'wird in 1 Tag endgültig gelöscht',
  'eliminata definitivamente tra {{n}} giorni': 'wird in {{n}} Tagen endgültig gelöscht',
  'Conferma: elimina per sempre questa voce': 'Bestätigen: Diesen Eintrag endgültig löschen',
  'Rimette la voce nell’elenco, com’era prima': 'Legt den Eintrag wie zuvor wieder in die Liste',
  Ripristina: 'Wiederherstellen',
  'Elimina questa voce per sempre, senza aspettare i 30 giorni (ti chiederà conferma)':
    'Löscht diesen Eintrag endgültig, ohne die 30 Tage abzuwarten (es wird um Bestätigung gebeten)',
  'Elimina definitivamente {{name}}': '{{name}} endgültig löschen',
  "Errore di comunicazione con l'app.": 'Kommunikationsfehler mit der App.',
  'Copia non riuscita: seleziona la chiave con il mouse e usa Ctrl+C.':
    'Kopieren fehlgeschlagen: Markieren Sie den Schlüssel mit der Maus und verwenden Sie Strg+C.',
  'Salva la tua recovery key': 'Speichern Sie Ihren Wiederherstellungsschlüssel',
  'Serve se il secondo fattore (volto, impronta o PIN del PC) non sarà più disponibile, ad esempio dopo un cambio di PC. <strong>Non verrà mostrata di nuovo.</strong> Conservala fuori dal PC (carta, NAS, altro backup sicuro). Chi ha la recovery key <em>e</em> la master password può aprire il vault.':
    'Sie wird gebraucht, wenn der zweite Faktor (Gesicht, Fingerabdruck oder PC-PIN) nicht mehr verfügbar ist, z. B. nach einem PC-Wechsel. <strong>Sie wird nicht erneut angezeigt.</strong> Bewahren Sie sie außerhalb des PCs auf (Papier, NAS, anderes sicheres Backup). Wer den Wiederherstellungsschlüssel <em>und</em> das Master-Passwort hat, kann den Tresor öffnen.',
  'Copia la chiave negli appunti (si cancellano dopo 30 secondi): incollala subito dove la conservi':
    'Kopiert den Schlüssel in die Zwischenablage (wird nach 30 Sekunden gelöscht): Fügen Sie ihn sofort dort ein, wo Sie ihn aufbewahren',
  'Copiata ✓': 'Kopiert ✓',
  'Ho salvato la recovery key in un posto sicuro':
    'Ich habe den Wiederherstellungsschlüssel an einem sicheren Ort gespeichert',
  'Torna alla scelta della master password': 'Zurück zur Wahl des Master-Passworts',
  Indietro: 'Zurück',
  'Completa la creazione del vault': 'Schließt die Erstellung des Tresors ab',
  'Spunta prima la casella: hai salvato la recovery key?':
    'Setzen Sie zuerst den Haken: Haben Sie den Wiederherstellungsschlüssel gespeichert?',
  Continua: 'Weiter',
  'Benvenuto in ApexCore Password Manager': 'Willkommen bei ApexCore Password Manager',
  "Scegli la <strong>master password</strong>: è l'unica che dovrai ricordare e <strong>non può essere recuperata</strong> se la dimentichi. Meglio una frase lunga (almeno {{MIN_LENGTH}} caratteri).":
    'Wählen Sie das <strong>Master-Passwort</strong>: Es ist das einzige, das Sie sich merken müssen, und <strong>es kann nicht wiederhergestellt werden</strong>, wenn Sie es vergessen. Am besten ist ein langer Satz (mindestens {{MIN_LENGTH}} Zeichen).',
  'Master password': 'Master-Passwort',
  'Una frase lunga è meglio di una parola complicata: almeno 12 caratteri. Non può essere recuperata se la dimentichi.':
    'Ein langer Satz ist besser als ein kompliziertes Wort: mindestens 12 Zeichen. Es kann nicht wiederhergestellt werden, wenn Sie es vergessen.',
  'Ripeti la master password': 'Master-Passwort wiederholen',
  'Riscrivila per essere sicuro di non aver sbagliato a digitare.':
    'Geben Sie es erneut ein, um sicherzugehen, dass Sie sich nicht vertippt haben.',
  'Le due password non coincidono.': 'Die beiden Passwörter stimmen nicht überein.',
  'Crea il vault cifrato con questa master password':
    'Erstellt den verschlüsselten Tresor mit diesem Master-Passwort',
  'Servono almeno 12 caratteri e le due password devono coincidere':
    'Es sind mindestens 12 Zeichen nötig, und beide Passwörter müssen übereinstimmen',
  'Creazione in corso…': 'Wird erstellt …',
  'Crea il vault': 'Tresor erstellen',
  Bentornato: 'Willkommen zurück',
  'Inserisci la master password per aprire il tuo vault.':
    'Geben Sie das Master-Passwort ein, um Ihren Tresor zu öffnen.',
  'Passaggi di sblocco': 'Entsperrschritte',
  '1 · Master password': '1 · Master-Passwort',
  '2 · Verifica del dispositivo': '2 · Geräteprüfung',
  'L’unica password da ricordare: apre tutto il vault. Se la dimentichi non si può recuperare.':
    'Das einzige Passwort, das Sie sich merken müssen: Es öffnet den ganzen Tresor. Wenn Sie es vergessen, kann es nicht wiederhergestellt werden.',
  'Il codice di emergenza che ti è stato mostrato alla creazione del vault: serve se il secondo fattore (Windows Hello) non è più disponibile.':
    'Der Notfallcode, der Ihnen bei der Erstellung des Tresors angezeigt wurde: nötig, wenn der zweite Faktor (Windows Hello) nicht mehr verfügbar ist.',
  'XXXX-XXXX-…': 'XXXX-XXXX-…',
  'Apre il vault dopo aver verificato la master password':
    'Öffnet den Tresor nach Prüfung des Master-Passworts',
  Sblocca: 'Entsperren',
  'Sblocca con il codice di emergenza, se il secondo fattore non funziona':
    'Entsperrt mit dem Notfallcode, falls der zweite Faktor nicht funktioniert',
  'Torna allo sblocco normale': 'Zurück zum normalen Entsperren',
  'Usa la recovery key': 'Wiederherstellungsschlüssel verwenden',
  'Voce salvata.': 'Eintrag gespeichert.',
  'Voce spostata nel cestino (recuperabile per 30 giorni).':
    'Eintrag in den Papierkorb verschoben (30 Tage lang wiederherstellbar).',
  'Voce ripristinata.': 'Eintrag wiederhergestellt.',
  'Voce eliminata definitivamente.': 'Eintrag endgültig gelöscht.',
  'Cestino svuotato.': 'Papierkorb geleert.',
  'Convertita in Credenziali multiple: ora puoi aggiungere PIN e codici.':
    'In Mehrfache Zugangsdaten umgewandelt: Sie können jetzt PIN und Codes hinzufügen.',
  '{{label}} copiato. Verrà cancellato dagli appunti tra {{clearsInSeconds}} secondi.':
    '{{label}} kopiert. Es wird in {{clearsInSeconds}} Sekunden aus der Zwischenablage gelöscht.',
  'Tornare alla lista? Le modifiche non salvate andranno perse.':
    'Zur Liste zurückkehren? Nicht gespeicherte Änderungen gehen verloren.',
  'Torna alla lista principale delle voci, da qualsiasi schermata':
    'Kehrt von jedem Bildschirm zur Haupt-Eintragsliste zurück',
  Home: 'Start',
  'Apre o chiude il pannello per creare password casuali o frasi di accesso sicure':
    'Öffnet oder schließt das Fenster zum Erstellen von Zufallspasswörtern oder sicheren Passphrasen',
  'Esporta e importa i dati, backup e ripristino, controllo delle password':
    'Daten exportieren und importieren, Backup und Wiederherstellung, Passwort-Prüfung',
  'Le voci eliminate restano nel Cestino per 30 giorni: da qui puoi ripristinarle':
    'Gelöschte Einträge bleiben 30 Tage im Papierkorb: Von hier können Sie sie wiederherstellen',
  'Blocco automatico, scorciatoia di blocco e avvisi di scadenza':
    'Automatische Sperre, Sperr-Tastenkombination und Ablaufwarnungen',
  'Chiude subito il vault: per rientrare serve la master password':
    'Schließt den Tresor sofort: Zum erneuten Öffnen wird das Master-Passwort benötigt',
  'Blocca ora': 'Jetzt sperren',
  'Scorciatoia di blocco non attiva.': 'Sperr-Tastenkombination nicht aktiv.',
  'Cambia scorciatoia…': 'Tastenkombination ändern …',
  'C’è <strong>1</strong> sito senza URL.': 'Es gibt <strong>1</strong> Website ohne URL.',
  'Ci sono <strong>{{n}}</strong> siti senza URL.':
    'Es gibt <strong>{{n}}</strong> Websites ohne URL.',
  'Risolvi…': 'Beheben …',
  'Scadenze da controllare': 'Abläufe prüfen',
  'Scadenze in arrivo': 'Bevorstehende Abläufe',
  'scaduta da 1 giorno': 'seit 1 Tag abgelaufen',
  'scaduta da {{n}} giorni': 'seit {{n}} Tagen abgelaufen',
  'scade oggi': 'läuft heute ab',
  'scade tra 1 giorno': 'läuft in 1 Tag ab',
  'scade tra {{n}} giorni': 'läuft in {{n}} Tagen ab',
  'Cerca per nome, username, URL…': 'Nach Name, Benutzername, URL suchen …',
  Cerca: 'Suchen',
  'Scrivi per filtrare subito l’elenco. Le password non vengono mai cercate.':
    'Tippen Sie, um die Liste sofort zu filtern. Passwörter werden nie durchsucht.',
  'Crea una nuova voce: scegli prima di che tipo (sito, PIN, nota sicura…)':
    'Erstellt einen neuen Eintrag: Wählen Sie zuerst den Typ (Website, PIN, sichere Notiz …)',
  Nuova: 'Neu',
  'Filtra per tipo': 'Nach Typ filtern',
  'Mostra voci di ogni tipo': 'Zeigt Einträge aller Typen',
  'Solo: {{label}}. {{hint}}': 'Nur: {{label}}. {{hint}}',
  Tutti: 'Alle',
  'Il tuo vault è al sicuro': 'Ihr Tresor ist sicher',
  'Non hai ancora salvato nulla: crea la tua prima voce.':
    'Sie haben noch nichts gespeichert: Legen Sie Ihren ersten Eintrag an.',
  '1 voce salvata. Seleziona una voce a sinistra oppure creane una nuova.':
    '1 Eintrag gespeichert. Wählen Sie links einen Eintrag aus oder legen Sie einen neuen an.',
  '{{n}} voci salvate. Seleziona una voce a sinistra oppure creane una nuova.':
    '{{n}} Einträge gespeichert. Wählen Sie links einen Eintrag aus oder legen Sie einen neuen an.',
  'Che cosa vuoi salvare?': 'Was möchten Sie speichern?',
  'Scegli il tipo di voce: cambia i campi che ti vengono chiesti.':
    'Wählen Sie den Eintragstyp: Er bestimmt, welche Felder abgefragt werden.',
  'Torna indietro senza creare nulla': 'Zurück, ohne etwas anzulegen',
  'Password inserita nel modulo (non ancora salvata).':
    'Passwort in das Formular eingefügt (noch nicht gespeichert).',
  'URL aggiunto a 1 voce.': 'URL zu 1 Eintrag hinzugefügt.',
  'URL aggiunto a {{n}} voci.': 'URL zu {{n}} Einträgen hinzugefügt.',
  'dati non validi': 'ungültige Daten',
  'La nuova master password deve essere diversa da quella attuale.':
    'Das neue Master-Passwort muss sich vom aktuellen unterscheiden.',
  'Master password cambiata. I tuoi dati e la recovery key restano validi.':
    'Master-Passwort geändert. Ihre Daten und der Wiederherstellungsschlüssel bleiben gültig.',
  'Cambia la master password': 'Master-Passwort ändern',
  'Serve la password attuale. I dati e la recovery key restano validi; i vecchi backup richiedono comunque la password con cui sono stati creati.':
    'Das aktuelle Passwort ist erforderlich. Ihre Daten und der Wiederherstellungsschlüssel bleiben gültig; alte Backups benötigen weiterhin das Passwort, mit dem sie erstellt wurden.',
  'Master password attuale': 'Aktuelles Master-Passwort',
  'La password con cui apri il vault adesso.': 'Das Passwort, mit dem Sie den Tresor jetzt öffnen.',
  'Nuova master password': 'Neues Master-Passwort',
  'Ripeti la nuova master password': 'Neues Master-Passwort wiederholen',
  'Cambia password': 'Passwort ändern',
  'Cambia la password con cui apri il vault. Serve quella attuale; i dati restano intatti.':
    'Ändert das Passwort, mit dem Sie den Tresor öffnen. Das aktuelle wird benötigt; Ihre Daten bleiben unverändert.',
  'Apre la finestra per scegliere una nuova master password':
    'Öffnet das Fenster zur Wahl eines neuen Master-Passworts',
  'Cambia master password…': 'Master-Passwort ändern …',
  'Master password attuale errata: non è stato cambiato nulla.':
    'Das aktuelle Master-Passwort ist falsch: Es wurde nichts geändert.',
  'Le modifiche si salvano da sole, appena le fai.':
    'Änderungen werden automatisch gespeichert, sobald Sie sie vornehmen.',
  Generale: 'Allgemein',
  'Lingua e scorciatoia da tastiera.': 'Sprache und Tastenkombination.',
  'Come e quando il vault si chiude.': 'Wie und wann sich der Tresor sperrt.',
  'Backup e scadenze': 'Backups und Abläufe',
  'Dove salvare i backup e quando avvisarti delle scadenze.':
    'Wo Backups gespeichert werden und wann Sie vor Abläufen gewarnt werden.',
  'Salvato ✓': 'Gespeichert ✓',
  'I giorni di preavviso devono essere un numero intero tra {{min}} e {{max}}.':
    'Die Vorwarntage müssen eine ganze Zahl zwischen {{min}} und {{max}} sein.',
  'La nuova master password deve avere almeno 12 caratteri.':
    'Das neue Master-Passwort muss mindestens 12 Zeichen lang sein.',
  'Cerca…': 'Suchen…',
  'Cerca in': 'Suchen in',
  'Tutti i campi': 'Alle Felder',
  'Solo Nome': 'Nur Name',
  'Solo Username': 'Nur Benutzername',
  'Solo URL': 'Nur URL',
  'Scegli in quale campo cercare: per esempio “Solo Nome” ignora gli indirizzi e-mail negli username.':
    'Wähle, in welchem Feld gesucht wird: „Nur Name“ ignoriert zum Beispiel E-Mail-Adressen in Benutzernamen.',
  'Trascina per cambiare la larghezza della lista': 'Ziehen, um die Breite der Liste zu ändern',
  'Trascina per allargare o restringere la lista (doppio clic: larghezza standard)':
    'Ziehen, um die Liste zu verbreitern oder zu verschmälern (Doppelklick: Standardbreite)',
  'Aggiornamento disponibile': 'Update verfügbar',
  'È disponibile una nuova versione di ApexCore. Vuoi riavviare per installarla?':
    'Eine neue Version von ApexCore ist verfügbar. Möchtest du neu starten, um sie zu installieren?',
  'Versione {{version}}. Il vault verrà bloccato e riaperto con la master password.':
    'Version {{version}}. Der Tresor wird gesperrt und mit dem Master-Passwort wieder geöffnet.',
  'Riavvia e installa': 'Neu starten und installieren',
  'Più tardi': 'Später',
  'Versione {{version}} · test aggiornamento': 'Version {{version}} · Update-Test',
};
