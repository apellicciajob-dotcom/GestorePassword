import type { Catalog } from '../i18n';

export const en: Catalog = {
  'Password non valida.': 'Invalid password.',
  Nome: 'Name',
  Username: 'Username',
  Password: 'Password',
  Note: 'Notes',
  '# MODELLO DI IMPORTAZIONE - ApexCore Password Manager':
    '# IMPORT TEMPLATE - ApexCore Password Manager',
  "# Compila una riga per ogni voce, sotto l'intestazione. Le righe che iniziano con # vengono ignorate.":
    '# Fill in one row per entry, below the header. Rows starting with # are ignored.',
  "# Nome = come vuoi chiamare la voce (se lo lasci vuoto si usa il sito dell'URL).":
    '# Name = what you want to call the entry (if left empty, the site from the URL is used).',
  '# URL = indirizzo del sito. Username = nome utente o email.':
    '# URL = address of the site. Username = user name or email.',
  '# Password = OBBLIGATORIA: le righe senza password non vengono importate.':
    '# Password = REQUIRED: rows without a password are not imported.',
  '# Note = testo libero facoltativo.': '# Notes = optional free text.',
  '# Questo file usa il punto e virgola (;) per separare le colonne.':
    '# This file uses the semicolon (;) to separate columns.',
  '# La riga che inizia con ESEMPIO serve solo a mostrare il formato: puoi cancellarla.':
    '# The row starting with EXAMPLE only shows the format: you can delete it.',
  "# Dopo l'importazione elimina questo file: contiene le password in chiaro.":
    '# After importing, delete this file: it contains your passwords in plain text.',
  'ESEMPIO - elimina questa riga': 'EXAMPLE - delete this row',
  'https://www.esempio.it': 'https://www.example.com',
  'mario.rossi': 'john.smith',
  LaMiaPassword: 'MyPassword',
  'Nota facoltativa': 'Optional note',
  'Il file è vuoto.': 'The file is empty.',
  'Colonna "Password" non trovata. Il file deve avere un\'intestazione (es. Nome, URL, Username, Password, Note): scarica il modello per vedere il formato.':
    '"Password" column not found. The file must have a header row (e.g. Name, URL, Username, Password, Notes): download the template to see the format.',
  'riga di esempio del modello': 'template example row',
  'né nome né URL': 'neither name nor URL',
  'password mancante': 'password missing',
  'La lunghezza deve essere un numero intero tra {{min}} e {{max}}.':
    'The length must be a whole number between {{min}} and {{max}}.',
  'Seleziona almeno un tipo di caratteri.': 'Select at least one character type.',
  'La lunghezza è troppo corta per i tipi di caratteri scelti.':
    'The length is too short for the selected character types.',
  Generico: 'General',
  Banca: 'Bank',
  Social: 'Social',
  Lavoro: 'Work',
  Shopping: 'Shopping',
  Email: 'Email',
  Cloud: 'Cloud',
  Svago: 'Leisure',
  Salute: 'Health',
  'Casa e utenze': 'Home and utilities',
  Viaggi: 'Travel',
  'Pubblica amm.': 'Public administration',
  Telefono: 'Phone',
  Sviluppo: 'Development',
  "già presente (stesso sito, username e password di una voce del vault o di un'altra riga)":
    'already present (same site, username and password as an entry in the vault or another row)',
  'Nessuna azione: è già nel vault. Puoi cancellare la riga.':
    'No action needed: it is already in the vault. You can delete the row.',
  'Compila la colonna Password di questa riga.': 'Fill in the Password column for this row.',
  'Compila almeno Nome oppure URL.': 'Fill in at least Name or URL.',
  'Riga di esempio del modello: puoi cancellarla.': 'Template example row: you can delete it.',
  'Controlla i dati di questa riga (lunghezza dei campi, a capo, caratteri strani).':
    'Check the data in this row (field length, line breaks, odd characters).',
  Riga: 'Row',
  Motivo: 'Reason',
  'Cosa fare': 'What to do',
  '# Report dell\'importazione di "{{file}}". Le password e le note non sono incluse.':
    '# Import report for "{{file}}". Passwords and notes are not included.',
  'Le parole devono essere tra {{min}} e {{max}}.':
    'The words must be between {{min}} and {{max}}.',
  'Il separatore può avere fino a 3 simboli (nessuna lettera o cifra).':
    'The separator can have up to 3 symbols (no letters or digits).',
  'Lista di parole troppo piccola.': 'The word list is too small.',
  'Il blocco automatico deve essere 30 secondi, 1, 2 o 5 minuti, oppure Mai.':
    'Auto-lock must be 30 seconds, 1, 2 or 5 minutes, or Never.',
  "L'opzione «blocca alla minimizzazione» non è valida.":
    'The "lock on minimize" option is not valid.',
  "L'anticipo dei promemoria deve essere un numero intero di giorni tra {{min}} e {{max}}.":
    'The reminder lead time must be a whole number of days between {{min}} and {{max}}.',
  'Scorciatoia non valida: usa almeno Ctrl, Alt o Super più una lettera, una cifra o un tasto F (es. Ctrl+Alt+L).':
    'Invalid shortcut: use at least Ctrl, Alt or Super plus a letter, a digit or an F key (e.g. Ctrl+Alt+L).',
  'La cartella predefinita per i backup non è valida.': 'The default backup folder is not valid.',
  'La lingua scelta non è valida.': 'The selected language is not valid.',
  'molto debole': 'very weak',
  'molto forte': 'very strong',
  'Per i classici accessi a siti e servizi: indirizzo, username e password.':
    'For classic logins to sites and services: address, username and password.',
  'Per chiavi e token di programmi e servizi online (con eventuale secret e scadenza).':
    'For keys and tokens of programs and online services (with an optional secret and expiry).',
  'Per codici numerici: bancomat, carte, cancelli, casseforti.':
    'For numeric codes: bank cards, cards, gates, safes.',
  'Usa questo per salvare testi liberi, come codici di recupero o domande di sicurezza.':
    'Use this to save free text, such as recovery codes or security questions.',
  'Per firme digitali, accessi con codice utente e password separati, portali PA e home banking.':
    'For digital signatures, logins with separate user code and password, government portals and online banking.',
  'Indirizzo del sito. Serve per aprirlo con un clic e per riconoscere i siti già salvati.':
    'Address of the site. Used to open it with one click and to recognise sites already saved.',
  'Il nome utente o l’email con cui accedi al sito.':
    'The user name or email you use to log in to the site.',
  'La password dell’account. Resta nascosta finché non premi “Mostra”.':
    'The account password. It stays hidden until you press “Show”.',
  'Appunti liberi: domande di sicurezza, istruzioni, qualsiasi dettaglio utile.':
    'Free notes: security questions, instructions, any useful detail.',
  'Il nome o l’indirizzo del servizio a cui appartiene la chiave.':
    'The name or address of the service the key belongs to.',
  'Il codice segreto fornito dal servizio. Se è lungo se ne vedono solo gli ultimi 4 caratteri.':
    'The secret code provided by the service. If it is long, only the last 4 characters are shown.',
  'Un secondo valore, se il servizio ne fornisce uno (secret, token di aggiornamento…).':
    'A second value, if the service provides one (secret, refresh token…).',
  'Se la chiave scade, ti avvisiamo con anticipo (l’anticipo si regola nelle Impostazioni).':
    'If the key expires, we warn you in advance (the lead time is set in Settings).',
  'Appunti liberi: permessi della chiave, ambiente (test o produzione), ecc.':
    'Free notes: key permissions, environment (test or production), etc.',
  'A che cosa serve il PIN: ti aiuta a ritrovarlo, ad esempio “Carta Visa finale 1234”.':
    'What the PIN is for: it helps you find it again, e.g. “Visa card ending 1234”.',
  'Il codice numerico. Resta nascosto finché non premi “Mostra”.':
    'The numeric code. It stays hidden until you press “Show”.',
  'Per carte e dispositivi che scadono: ti avvisiamo prima di questa data.':
    'For cards and devices that expire: we warn you before this date.',
  'Appunti liberi.': 'Free notes.',
  'Testo libero e riservato: codici di recupero, risposte alle domande di sicurezza, numeri importanti. Resta nascosto finché non lo mostri.':
    'Free, private text: recovery codes, answers to security questions, important numbers. It stays hidden until you show it.',
  'A che cosa serve questo accesso, ad esempio “Firma digitale Aruba”.':
    'What this login is for, e.g. “Aruba digital signature”.',
  'Il nome utente, se l’accesso ne prevede uno.': 'The user name, if the login has one.',
  'La password, se presente. Resta nascosta finché non premi “Mostra”.':
    'The password, if any. It stays hidden until you press “Show”.',
  'Il codice che identifica te (diverso dallo username), tipico di firme digitali e portali.':
    'The code that identifies you (different from the username), typical of digital signatures and portals.',
  'Il numero di serie del dispositivo, del token o della smart card.':
    'The serial number of the device, token or smart card.',
  'Il PIN numerico associato. Resta nascosto finché non premi “Mostra”.':
    'The associated numeric PIN. It stays hidden until you press “Show”.',
  'Indirizzo del portale, per aprirlo con un clic.':
    'Address of the portal, to open it with one click.',
  'Se l’accesso scade (es. certificato di firma): ti avvisiamo con anticipo.':
    'If the login expires (e.g. signing certificate): we warn you in advance.',
  'Come vuoi chiamare questa voce: è il nome che vedrai nell’elenco.':
    'What you want to call this entry: it is the name you will see in the list.',
  '{{label}}: valore non valido.': '{{label}}: invalid value.',
  '{{label}}: massimo {{n}} caratteri.': '{{label}}: maximum {{n}} characters.',
  '{{label}}: non può contenere a capo.': '{{label}}: cannot contain line breaks.',
  '{{label}}: data non valida (usa il formato AAAA-MM-GG).':
    '{{label}}: invalid date (use the format YYYY-MM-DD).',
  'Dati non validi.': 'Invalid data.',
  'Tipo di voce non valido.': 'Invalid entry type.',
  'Campo obbligatorio: {{label}}.': 'Required field: {{label}}.',
  'Campi non validi.': 'Invalid fields.',
  'Campo non previsto per questo tipo di voce: {{key}}.':
    'Field not allowed for this entry type: {{key}}.',
  'Compila almeno uno tra: {{labels}}.': 'Fill in at least one of: {{labels}}.',
  'Icona non valida.': 'Invalid icon.',
  'Il tipo di una voce esistente non si può cambiare.':
    'The type of an existing entry cannot be changed.',
  'Data di scadenza': 'Expiry date',
  'Accesso a un sito': 'Website login',
  'Username e password di un sito o servizio.': 'Username and password of a site or service.',
  'Nome del sito': 'Site name',
  URL: 'URL',
  'https://…': 'https://…',
  'Chiave API': 'API key',
  'Chiave o token di un servizio, con eventuale secondo valore.':
    'Key or token of a service, with an optional second value.',
  'Servizio / URL': 'Service / URL',
  'Secret / token secondario': 'Secret / secondary token',
  PIN: 'PIN',
  'PIN di bancomat, carte, cancelli, casseforti.': 'PIN of bank cards, cards, gates, safes.',
  Descrizione: 'Description',
  'es. Intesa Sanpaolo, carta finale 1234': 'e.g. Chase bank, card ending 1234',
  'Nota sicura': 'Secure note',
  'Testo riservato: codici di recupero, domande di sicurezza.':
    'Private text: recovery codes, security questions.',
  Titolo: 'Title',
  Contenuto: 'Content',
  'Credenziali multiple': 'Multiple credentials',
  'Accessi con più codici: firma digitale, portali PA, home banking.':
    'Logins with several codes: digital signature, government portals, online banking.',
  'Codice utente': 'User code',
  'Codice seriale': 'Serial code',
  'Master password errata.': 'Wrong master password.',
  'Recovery key o secondo fattore non validi.': 'Invalid recovery key or second factor.',
  'Questo vault richiede il secondo fattore, che non è disponibile.':
    'This vault requires the second factor, which is not available.',
  'Il file del vault è danneggiato o è stato modificato.':
    'The vault file is damaged or has been modified.',
  'Il file del vault ha un formato non supportato da questa versione.':
    'The vault file has a format not supported by this version.',
  'Il file del vault usa parametri di sicurezza non accettabili.':
    'The vault file uses unacceptable security parameters.',
  'Operazione non riuscita.': 'Operation failed.',
  'Errore interno. Riprova.': 'Internal error. Try again.',
  'Importa da CSV o Excel': 'Import from CSV or Excel',
  'File CSV o Excel': 'CSV or Excel file',
  'File troppo grande (massimo 10 MB).': 'File too large (maximum 10 MB).',
  'Salva il modello CSV': 'Save the CSV template',
  'File CSV': 'CSV file',
  'Scegli la cartella predefinita per i backup': 'Choose the default folder for backups',
  'Cartella dei backup non raggiungibile': 'Backup folder not reachable',
  'La cartella predefinita per i backup non è raggiungibile.':
    'The default backup folder is not reachable.',
  '{{path}}\n\nPotrebbe essere un NAS spento o non collegato, o un disco rimosso. La cartella predefinita resta memorizzata: la prossima volta, se sarà di nuovo raggiungibile, verrà usata di nuovo.\n\nVuoi usare la cartella Download per questa volta?':
    '{{path}}\n\nIt could be a NAS that is switched off or disconnected, or a removed disk. The default folder stays saved: next time, if it is reachable again, it will be used again.\n\nDo you want to use the Downloads folder this time?',
  'Usa Download questa volta': 'Use Downloads this time',
  'Scegli un’altra cartella': 'Choose another folder',
  Annulla: 'Cancel',
  'Salva il backup cifrato': 'Save the encrypted backup',
  'Salva backup': 'Save backup',
  'Backup ApexCore Password Manager': 'ApexCore Password Manager backup',
  'Il file scritto non coincide: controlla la cartella di destinazione.':
    'The written file does not match: check the destination folder.',
  'Scegli il backup da ripristinare': 'Choose the backup to restore',
  'Tutti i file': 'All files',
  'File troppo grande.': 'File too large.',
  '{{label}} non valido.': '{{label}} is not valid.',
  'Richiesta non autorizzata.': 'Request not authorised.',
  'Recovery key': 'Recovery key',
  'Salva il report degli errori': 'Save the error report',
  'Salva il CSV delle password IN CHIARO': 'Save the CSV with passwords IN PLAIN TEXT',
  'Impostazioni non valide.': 'Invalid settings.',
  "La scorciatoia {{key}} è già usata da un'altra applicazione. Scegline un'altra nelle Impostazioni.":
    'The shortcut {{key}} is already used by another application. Choose another one in Settings.',
  'La scorciatoia {{key}} non è valida su questo sistema.':
    'The shortcut {{key}} is not valid on this system.',
  Modifica: 'Edit',
  Ripeti: 'Redo',
  Taglia: 'Cut',
  Copia: 'Copy',
  Incolla: 'Paste',
  'Seleziona tutto': 'Select all',
  'Il secondo fattore non è attivo.': 'The second factor is not active.',
  'Modulo nativo Windows Hello non trovato.': 'Native Windows Hello module not found.',
  'Verifica annullata.': 'Verification cancelled.',
  'Non sono riuscito ad aprire il modello: forse nessun programma è associato a questo tipo di file. Il file si trova qui: {{file}}':
    'I could not open the template: perhaps no program is associated with this file type. The file is here: {{file}}',
  'Secondo fattore attivo': 'Second factor active',
  'Secondo fattore non attivo - Sicurezza ridotta': 'Second factor not active - reduced security',
  'Il vault è già sbloccato.': 'The vault is already unlocked.',
  'Esiste già un vault.': 'A vault already exists.',
  'Configura ApexCore Password Manager': 'Set up ApexCore Password Manager',
  'Nessuna configurazione in corso.': 'No setup in progress.',
  'La master password deve avere almeno {{n}} caratteri.':
    'The master password must have at least {{n}} characters.',
  'La master password è troppo prevedibile: usa una frase lunga o mescola maiuscole, numeri e simboli.':
    'The master password is too predictable: use a long phrase or mix upper case, numbers and symbols.',
  'Troppi tentativi. Riprova tra {{n}} secondi.': 'Too many attempts. Try again in {{n}} seconds.',
  'Nessun vault da sbloccare.': 'No vault to unlock.',
  'Questo vault richiede il secondo fattore, non disponibile su questo PC. Usa la recovery key.':
    'This vault requires the second factor, which is not available on this PC. Use the recovery key.',
  'Sblocca ApexCore Password Manager': 'Unlock ApexCore Password Manager',
  'Scorciatoia non disponibile.': 'Shortcut not available.',
  "La scorciatoia {{key}} è già usata da un'altra applicazione (o non è registrabile). Scegline un'altra nelle Impostazioni.":
    'The shortcut {{key}} is already used by another application (or cannot be registered). Choose another one in Settings.',
  'Il vault è bloccato.': 'The vault is locked.',
  'Voce non trovata.': 'Entry not found.',
  'Campo non valido.': 'Invalid field.',
  'Voce non trovata nel cestino.': 'Entry not found in the bin.',
  'Tipo di importazione non valido.': 'Invalid import type.',
  'Nessuna importazione in corso.': 'No import in progress.',
  'Elenco non valido.': 'Invalid list.',
  'URL non valido.': 'Invalid URL.',
  'Si possono convertire solo gli accessi a un sito.': 'Only website logins can be converted.',
  'Non ci sono righe da segnalare per questa importazione.':
    'There are no rows to report for this import.',
  'Nessun vault.': 'No vault.',
  'Master password errata: il backup non è stato creato.':
    'Wrong master password: the backup was not created.',
  'Nessun backup scelto.': 'No backup chosen.',
  'Password del backup errata (oppure il file è stato modificato). Il vault attuale non è stato toccato.':
    'Wrong backup password (or the file has been modified). The current vault was not touched.',
  'Questo backup è stato creato da una versione più recente dell’app.':
    'This backup was created by a newer version of the app.',
  'Il file scelto non è un backup valido di ApexCore Password Manager.':
    'The chosen file is not a valid ApexCore Password Manager backup.',
  'Il contenuto del backup non è valido.': 'The backup content is not valid.',
  'Nessun ripristino in corso.': 'No restore in progress.',
  'Modalità non valida.': 'Invalid mode.',
  'Campo vuoto.': 'Empty field.',
  'Testo da copiare non valido.': 'Invalid text to copy.',
  Modello: 'Template',
  'Il file non è un Excel .xlsx valido (se è un CSV, salvalo con estensione .csv).':
    'The file is not a valid Excel .xlsx (if it is a CSV, save it with the .csv extension).',
  'Non riesco a leggere il file Excel: è danneggiato, protetto da password o non è un .xlsx.':
    'I cannot read the Excel file: it is damaged, password-protected or not an .xlsx.',
  'Il file Excel non contiene fogli.': 'The Excel file contains no sheets.',
  'Caricamento…': 'Loading…',
  'Il vault è stato bloccato automaticamente.': 'The vault was locked automatically.',
  'Apre la voce, così puoi correggerla': 'Opens the entry so you can fix it',
  'Audit delle password': 'Password audit',
  'Controllo in corso…': 'Checking…',
  'Controllate {{checked}} voci con password. È solo una segnalazione: non viene cambiato nulla.':
    'Checked {{checked}} entries with a password. This is only a report: nothing is changed.',
  '✓ Nessun problema trovato.': '✓ No problems found.',
  'Password riutilizzate ({{n}})': 'Reused passwords ({{n}})',
  'La stessa password usata su più siti: se ne scoprono una, possono entrare in tutti. Meglio una password diversa per ogni sito.':
    'The same password used on several sites: if one is discovered, they can all be accessed. It is better to use a different password for each site.',
  'Se una viene scoperta, tutti questi account sono a rischio.':
    'If one is discovered, all these accounts are at risk.',
  'Password deboli ({{n}})': 'Weak passwords ({{n}})',
  'Password corte o prevedibili, facili da indovinare. Sostituiscile con una generata dal Generatore.':
    'Short or predictable passwords, easy to guess. Replace them with one created by the Generator.',
  'Entropia stimata sotto {{WEAK_BITS}} bit, oppure password molto comune.':
    'Estimated entropy below {{WEAK_BITS}} bits, or a very common password.',
  'password molto comune': 'very common password',
  '~{{bits}} bit': '~{{bits}} bits',
  'Password vecchie ({{n}})': 'Old passwords ({{n}})',
  'Password che non cambi da molto tempo: conviene rinnovarle, soprattutto per banca ed email.':
    'Passwords you have not changed for a long time: they should be renewed, especially for banks and email.',
  'Non cambiate da oltre {{OLD_YEARS}} anni (per le voci senza data si usa quella di creazione).':
    'Not changed for over {{OLD_YEARS}} years (for entries without a date, the creation date is used).',
  '{{link}} — {{years}} anni': '{{link}} — {{years}} years',
  Chiudi: 'Close',
  'Backup salvato ({{entries}} voci): {{v1}}': 'Backup saved ({{entries}} entries): {{v1}}',
  'Esporta backup cifrato': 'Export encrypted backup',
  'Il file è cifrato con la tua master password e contiene tutte le voci (cestino compreso). Dopo aver confermato scegli tu la cartella: anche un disco di rete o il NAS.':
    'The file is encrypted with your master password and contains all entries (bin included). After confirming you choose the folder: it can also be a network drive or NAS.',
  'La finestra di salvataggio si aprirà in:': 'The save window will open in:',
  'Download di Windows': 'Windows Downloads',
  '(puoi scegliere una cartella predefinita da Impostazioni)':
    '(you can choose a default folder in Settings)',
  'Reinserisci la master password': 'Re-enter the master password',
  'Per sicurezza la chiediamo di nuovo anche se il vault è già aperto. Il backup viene cifrato con questa password.':
    'For safety we ask again even though the vault is already open. The backup is encrypted with this password.',
  'Per ripristinare servirà questa stessa password. Se in futuro cambi la master password, i vecchi backup richiedono comunque quella con cui sono stati creati.':
    'This same password will be needed to restore. If you change the master password in the future, old backups still require the one they were created with.',
  'Cifratura in corso…': 'Encrypting…',
  'Scegli dove salvare…': 'Choose where to save…',
  'ApexCore Password Manager': 'ApexCore Password Manager',
  'Versione dell’app installata': 'Installed app version',
  'Esportate {{count}} voci in chiaro. Cancella il file appena non ti serve più.':
    'Exported {{count}} entries in plain text. Delete the file as soon as you no longer need it.',
  'Esporta in CSV (in chiaro)': 'Export to CSV (plain text)',
  '<strong>Attenzione: il file NON sarà cifrato.</strong> Conterrà tutte le tue password in chiaro, leggibili da chiunque abbia il file (o lo trovi nel cestino, in un backup del PC, su un NAS…). Usalo solo per stampare o per passare a un altro gestore, e cancellalo subito dopo (anche dal Cestino di Windows).':
    '<strong>Warning: the file will NOT be encrypted.</strong> It will contain all your passwords in plain text, readable by anyone who has the file (or finds it in the recycle bin, in a PC backup, on a NAS…). Use it only to print or to move to another manager, and delete it right afterwards (also from the Windows Recycle Bin).',
  'Colonne: Nome; URL; Username; Password; Note, separate da punto e virgola (si apre già a colonne in Excel). Gli altri tipi di voce (PIN, chiavi API, note sicure, credenziali multiple) vengono ricondotti a queste colonne: ciò che non ha una colonna propria finisce in Note. Il cestino non è incluso. Le celle che iniziano con = + - @ hanno un apostrofo davanti, perché Excel non le scambi per formule.':
    'Columns: Name; URL; Username; Password; Notes, separated by semicolons (it already opens in columns in Excel). Other entry types (PIN, API keys, secure notes, multiple credentials) are mapped to these columns: whatever has no column of its own ends up in Notes. The bin is not included. Cells starting with = + - @ get an apostrophe in front, so Excel does not mistake them for formulas.',
  'Per sicurezza la chiediamo di nuovo anche se il vault è già aperto.':
    'For safety we ask again even though the vault is already open.',
  'Conferma di aver capito che il file conterrà le password leggibili da chiunque':
    'Confirm that you understand the file will contain passwords readable by anyone',
  'Ho capito: il file conterrà le mie password in chiaro':
    'I understand: the file will contain my passwords in plain text',
  'Scegli dove salvare il file CSV in chiaro': 'Choose where to save the plain-text CSV file',
  'Spunta prima la casella per confermare di aver capito':
    'Tick the box first to confirm you understand',
  'Esportazione…': 'Exporting…',
  Esporta: 'Export',
  'Porta i tuoi dati fuori da ApexCore.': 'Take your data out of ApexCore.',
  'Copia di sicurezza (.vpbackup) protetta dalla master password: per ripristinare il vault.':
    'Backup copy (.vpbackup) protected by the master password: to restore the vault.',
  'Crea un file di backup protetto dalla master password: conservalo in un posto sicuro (NAS, chiavetta)':
    'Creates a backup file protected by the master password: keep it in a safe place (NAS, USB stick)',
  'Elenco leggibile con le password in chiaro, per stamparlo o passare a un altro gestore.':
    'Readable list with passwords in plain text, to print or to move to another manager.',
  'Attenzione: il file non è cifrato. Chiede la master password e va cancellato appena non serve più.':
    'Warning: the file is not encrypted. It asks for the master password and must be deleted as soon as it is no longer needed.',
  'Importa e ripristina': 'Import and restore',
  'Porta dentro ApexCore dati che hai già.': 'Bring into ApexCore data you already have.',
  'Da Chrome, Edge, Firefox, oppure dal nostro modello compilato.':
    'From Chrome, Edge, Firefox, or from our filled-in template.',
  'Porta nel vault le password salvate in Chrome, Edge o Firefox (file CSV), oppure un elenco compilato col nostro modello (CSV o Excel)':
    'Brings into the vault the passwords saved in Chrome, Edge or Firefox (CSV file), or a list filled in with our template (CSV or Excel)',
  'Ripristina da backup': 'Restore from backup',
  'Unisci o sostituisci con un file .vpbackup. Il vault attuale resta intatto finché non confermi.':
    'Merge or replace with a .vpbackup file. The current vault stays intact until you confirm.',
  'Recupera le voci da un file .vpbackup: puoi unirle a quelle attuali o sostituire tutto':
    'Recover entries from a .vpbackup file: you can merge them with the current ones or replace everything',
  Sicurezza: 'Security',
  'Controlla la qualità delle tue password.': 'Check the quality of your passwords.',
  'Segnala password deboli, riutilizzate o vecchie. Solo segnalazione.':
    'Flags weak, reused or old passwords. Report only.',
  'Controlla il vault e ti dice quali password sono deboli, riutilizzate o vecchie. Non cambia nulla da solo.':
    'Checks the vault and tells you which passwords are weak, reused or old. It changes nothing by itself.',
  Dati: 'Data',
  'Chiude questa finestra e torna all’elenco delle voci (scorciatoia: Esc)':
    'Closes this window and returns to the list of entries (shortcut: Esc)',
  'Torna al Vault': 'Back to Vault',
  'Nasconde di nuovo il valore': 'Hides the value again',
  'Mostra il valore a schermo (resta visibile finché non lo nascondi)':
    'Shows the value on screen (it stays visible until you hide it)',
  Nascondi: 'Hide',
  Mostra: 'Show',
  'Copia negli appunti senza mostrarlo; verrà cancellato in automatico dopo pochi secondi':
    'Copies to the clipboard without showing it; it will be cleared automatically after a few seconds',
  'Aggiornata il {{v0}}': 'Updated on {{v0}}',
  'Spostare nel cestino? Potrai recuperarla per 30 giorni.':
    'Move to the bin? You will be able to recover it for 30 days.',
  No: 'No',
  'Sì, sposta': 'Yes, move it',
  'Trasforma questa voce in “Credenziali multiple” per aggiungere PIN, codice utente e codice seriale. I dati attuali restano.':
    'Turns this entry into “Multiple credentials” so you can add PIN, user code and serial code. The current data stays.',
  'Converti in Credenziali multiple': 'Convert to Multiple credentials',
  'Sposta la voce nel Cestino: potrai recuperarla per 30 giorni':
    'Moves the entry to the Bin: you can recover it for 30 days',
  Elimina: 'Delete',
  'Cambia i dati di questa voce': 'Changes the data of this entry',
  'Nuova voce': 'New entry',
  'I campi con * sono obbligatori.': 'Fields marked with * are required.',
  'URL ipotizzato dal nome: controllalo prima di salvare.':
    'URL guessed from the name: check it before saving.',
  'Compila almeno uno tra i campi riservati.': 'Fill in at least one of the private fields.',
  'Chiude il modulo senza salvare le modifiche': 'Closes the form without saving changes',
  'Compila prima i campi obbligatori (contrassegnati con *)':
    'Fill in the required fields first (marked with *)',
  'Salva la voce nel vault (cifrata)': 'Saves the entry in the vault (encrypted)',
  'Salvataggio…': 'Saving…',
  Salva: 'Save',
  'Nessuna voce salvata. Aggiungi la prima!': 'No entries saved. Add the first one!',
  'Nessun risultato.': 'No results.',
  'Siti salvati': 'Saved sites',
  'Clic per vedere i dettagli, copiare username e password o modificare la voce':
    'Click to see the details, copy the username and password or edit the entry',
  'Password copiata. Verrà cancellata dagli appunti tra {{clearsInSeconds}} secondi.':
    'Password copied. It will be cleared from the clipboard in {{clearsInSeconds}} seconds.',
  'Generatore di password': 'Password generator',
  Generatore: 'Generator',
  'Chiudi il generatore': 'Close the generator',
  'Nasconde il pannello del generatore': 'Hides the generator panel',
  'Tipo di generatore': 'Generator type',
  'Sequenza casuale di lettere, numeri e simboli: la più sicura, ma difficile da ricordare':
    'Random sequence of letters, numbers and symbols: the most secure, but hard to remember',
  'Più parole italiane casuali: facile da ricordare e da digitare, ottima come master password':
    'Several random Italian words: easy to remember and type, excellent as a master password',
  'Password casuale': 'Random password',
  Passphrase: 'Passphrase',
  'Crea una nuova password casuale con le opzioni scelte sotto':
    'Creates a new random password with the options chosen below',
  Genera: 'Generate',
  'Copia la password negli appunti (verrà cancellata in automatico)':
    'Copies the password to the clipboard (it will be cleared automatically)',
  'Inserisce questa password nel modulo aperto (poi ricordati di salvare)':
    'Inserts this password in the open form (then remember to save)',
  'Prima apri una voce in modifica o creane una nuova: poi potrai inserire qui la password':
    'First open an entry for editing or create a new one: then you can insert the password here',
  'Usa questa': 'Use this',
  'Lunghezza:': 'Length:',
  'Più è lunga, più è sicura. Per un account importante usa almeno 16 caratteri.':
    'The longer, the safer. For an important account use at least 16 characters.',
  'Trascina per scegliere la lunghezza': 'Drag to choose the length',
  'Lunghezza (numero)': 'Length (number)',
  'Maiuscole (A-Z)': 'Uppercase (A-Z)',
  'Include lettere maiuscole': 'Includes uppercase letters',
  'Minuscole (a-z)': 'Lowercase (a-z)',
  'Include lettere minuscole': 'Includes lowercase letters',
  'Numeri (0-9)': 'Numbers (0-9)',
  'Include cifre da 0 a 9': 'Includes digits from 0 to 9',
  'Simboli (!@#$…)': 'Symbols (!@#$…)',
  'Include simboli: rendono la password più robusta, ma alcuni siti non li accettano':
    'Includes symbols: they make the password stronger, but some sites do not accept them',
  'Toglie i caratteri che si confondono a occhio (I, l, 1, |, O, 0, o): utile se devi ricopiare la password a mano':
    'Removes characters that are easy to confuse by eye (I, l, 1, |, O, 0, o): useful if you have to copy the password by hand',
  'Escludi caratteri ambigui (I l 1 | O 0 o)': 'Exclude ambiguous characters (I l 1 | O 0 o)',
  'Icona (facoltativa)': 'Icon (optional)',
  'Serve solo a riconoscere la voce a colpo d’occhio nell’elenco. Se non scegli nulla si usa l’iniziale del nome.':
    'It only helps recognise the entry at a glance in the list. If you choose nothing, the initial of the name is used.',
  Icona: 'Icon',
  'Nessuna icona: nell’elenco compare la prima lettera del nome':
    'No icon: the first letter of the name appears in the list',
  Iniziale: 'Initial',
  'Categoria: {{label}}': 'Category: {{label}}',
  'Come vuoi chiamare la voce nell’elenco. Se vuoto si usa il sito dell’URL.':
    'What you want to call the entry in the list. If empty, the site from the URL is used.',
  'Indirizzo del sito (facoltativo).': 'Address of the site (optional).',
  'Nome utente o email (facoltativo).': 'User name or email (optional).',
  'Obbligatoria: senza password la riga non viene importata.':
    'Required: a row without a password is not imported.',
  'Testo libero (facoltativo).': 'Free text (optional).',
  'Modello salvato. Compilalo (una riga per voce) e importalo da qui.':
    'Template saved. Fill it in (one row per entry) and import it from here.',
  'Modello aperto. Compilalo, salvalo (va bene anche come .xlsx) e poi importalo da qui. Il file temporaneo viene cancellato alla chiusura dell’app.':
    'Template opened. Fill it in, save it (.xlsx is fine too) and then import it from here. The temporary file is deleted when the app closes.',
  'Apri il file a mano: {{path}}': 'Open the file by hand: {{path}}',
  'Report salvato. Aprilo con Excel: ogni riga dice cosa correggere nel file originale.':
    'Report saved. Open it with Excel: each row says what to fix in the original file.',
  'Importate {{imported}} voci.': 'Imported {{imported}} entries.',
  'Salva un file con il numero di ogni riga non importata, il motivo e cosa correggere. Non contiene password né note.':
    'Saves a file with the number of each row not imported, the reason and what to fix. It contains no passwords or notes.',
  'Importazione completata': 'Import completed',
  '<strong>1</strong> voce importata nel vault.':
    '<strong>1</strong> entry imported into the vault.',
  '<strong>{{n}}</strong> voci importate nel vault.':
    '<strong>{{n}}</strong> entries imported into the vault.',
  '<strong>1</strong> riga non è stata importata ({{fix}} da correggere, {{dup}} già presenti). Scarica il report per sapere quali sono e perché, poi correggi il file originale e importalo di nuovo.':
    '<strong>1</strong> row was not imported ({{fix}} to fix, {{dup}} already present). Download the report to see which and why, then fix the original file and import it again.',
  '<strong>{{n}}</strong> righe non sono state importate ({{fix}} da correggere, {{dup}} già presenti). Scarica il report per sapere quali sono e perché, poi correggi il file originale e importalo di nuovo.':
    '<strong>{{n}}</strong> rows were not imported ({{fix}} to fix, {{dup}} already present). Download the report to see which and why, then fix the original file and import it again.',
  'Nessuna riga scartata.': 'No rows skipped.',
  'Scarica il report degli errori': 'Download the error report',
  'Importa il tuo file': 'Import your file',
  'Scegli il file esportato da Chrome, Edge o Firefox, oppure il modello compilato (CSV o Excel .xlsx). Prima di importare vedrai un riepilogo: nulla viene salvato finché non confermi.':
    'Choose the file exported from Chrome, Edge or Firefox, or the filled-in template (CSV or Excel .xlsx). Before importing you will see a summary: nothing is saved until you confirm.',
  'Sceglie il file CSV o Excel da importare. Vedrai un riepilogo prima che venga salvato qualcosa.':
    'Chooses the CSV or Excel file to import. You will see a summary before anything is saved.',
  'Scegli file…': 'Choose file…',
  "Il file contiene le password in chiaro: dopo l'importazione eliminalo (anche dal Cestino) e, se possibile, svuota il cestino di Windows. Su un SSD l'eliminazione non è sicura al 100%.":
    'The file contains passwords in plain text: after importing, delete it (also from the Recycle Bin) and, if possible, empty the Windows recycle bin. On an SSD, deletion is not 100% secure.',
  'Non hai ancora un file? Scarica il modello': "Don't have a file yet? Download the template",
  'Una riga per ogni voce, sotto l’intestazione. Apri il file con Excel o il Blocco note.':
    'One row per entry, below the header. Open the file with Excel or Notepad.',
  '<strong>Password</strong> è obbligatoria: le righe senza password vengono saltate.':
    '<strong>Password</strong> is required: rows without a password are skipped.',
  'Se lasci vuoto <strong>Nome</strong>, si usa il sito ricavato dall’URL.':
    'If you leave <strong>Name</strong> empty, the site taken from the URL is used.',
  'La riga <strong>ESEMPIO</strong> e le righe che iniziano con <code>#</code> (istruzioni) vengono ignorate.':
    'The <strong>EXAMPLE</strong> row and rows starting with <code>#</code> (instructions) are ignored.',
  'Apre subito il modello come file Excel (.xlsx), con le colonne già separate, senza scegliere dove salvarlo. Il file temporaneo si cancella alla chiusura dell’app.':
    'Opens the template right away as an Excel file (.xlsx), with columns already separated, without choosing where to save it. The temporary file is deleted when the app closes.',
  'Apri modello con Excel': 'Open template with Excel',
  'Salva sul PC un file CSV già pronto, con istruzioni e una riga di esempio, da compilare e poi importare':
    'Saves a ready-made CSV file on the PC, with instructions and an example row, to fill in and then import',
  'Scarica modello CSV': 'Download CSV template',
  '<strong>{{file}}</strong>: {{n}} righe lette.': '<strong>{{file}}</strong>: {{n}} rows read.',
  '<strong>{{n}}</strong> da importare': '<strong>{{n}}</strong> to import',
  '{{duplicates}} già presenti (stesso sito, username e password): saltate':
    '{{duplicates}} already present (same site, username and password): skipped',
  '{{length}} non importabili': '{{length}} not importable',
  'Righe non importabili': 'Rows that cannot be imported',
  'riga {{line}}: {{reason}}': 'row {{line}}: {{reason}}',
  "Il numero di riga è quello del file (in Excel, il numero a sinistra). Scarica il report per avere l'elenco completo con cosa correggere.":
    'The row number is the one in the file (in Excel, the number on the left). Download the report for the full list with what to fix.',
  'Importa come': 'Import as',
  'Ogni riga diventa un normale accesso a un sito: username e password':
    'Each row becomes a normal website login: username and password',
  'Ogni riga diventa una voce “Credenziali multiple”: poi potrai aggiungere PIN, codice utente e codice seriale':
    'Each row becomes a “Multiple credentials” entry: you can then add PIN, user code and serial code',
  'Credenziali multiple (PIN e codici si aggiungono dopo)':
    'Multiple credentials (PIN and codes are added later)',
  'Importa 1 voce': 'Import 1 entry',
  'Importa {{n}} voci': 'Import {{n}} entries',
  'Voci senza URL ({{length}})': 'Entries without a URL ({{length}})',
  "Per {{length}} voci l'elenco locale propone un sito: controlla e spunta quelle giuste. ":
    'For {{length}} entries the local list suggests a site: check and tick the right ones. ',
  'Nessuna voce coincide con l’elenco locale. ': 'No entry matches the local list. ',
  "Per le altre apri la voce per scrivere l'URL, oppure cerca il sito sul web.":
    'For the others, open the entry to write the URL, or search for the site on the web.',
  'nessuna proposta': 'no suggestion',
  'Apre la voce per scrivere l’indirizzo a mano': 'Opens the entry to write the address by hand',
  Apri: 'Open',
  'Apre il browser con una ricerca del nome, per trovare l’indirizzo':
    'Opens the browser with a search for the name, to find the address',
  'Cerca sul Web': 'Search the web',
  'Scrive nelle voci spuntate l’indirizzo proposto':
    'Writes the suggested address into the ticked entries',
  'Applica 1 proposta': 'Apply 1 suggestion',
  'Applica {{n}} proposte': 'Apply {{n}} suggestions',
  'Apre il browser con una ricerca del nome, per trovare l’indirizzo giusto':
    'Opens the browser with a search for the name, to find the right address',
  "Non è nell'elenco locale: apre il browser con una ricerca del nome.":
    'Not in the local list: opens the browser with a search for the name.',
  'Trattino  -': 'Hyphen  -',
  Spazio: 'Space',
  'Punto  .': 'Full stop  .',
  'Sottolineato  _': 'Underscore  _',
  Nessuno: 'None',
  'Passphrase copiata. Verrà cancellata dagli appunti tra {{clearsInSeconds}} secondi.':
    'Passphrase copied. It will be cleared from the clipboard in {{clearsInSeconds}} seconds.',
  'Passphrase corta ({{v0}} bit): aggiungi parole.': 'Short passphrase ({{v0}} bits): add words.',
  'Crea una nuova frase con parole italiane scelte a caso':
    'Creates a new phrase with randomly chosen Italian words',
  'Copia la frase negli appunti (verrà cancellata in automatico)':
    'Copies the phrase to the clipboard (it will be cleared automatically)',
  'Inserisce questa frase nel modulo aperto (poi ricordati di salvare)':
    'Inserts this phrase in the open form (then remember to save)',
  'Prima apri una voce in modifica o creane una nuova: poi potrai inserire qui la frase':
    'First open an entry for editing or create a new one: then you can insert the phrase here',
  'Parole:': 'Words:',
  'Ogni parola aggiunge sicurezza. Con 6 o più parole la frase è molto robusta.':
    'Each word adds security. With 6 or more words the phrase is very strong.',
  Separatore: 'Separator',
  'Il simbolo messo tra una parola e la successiva (o nessuno).':
    'The symbol placed between one word and the next (or none).',
  'Scrive in maiuscolo la prima lettera di ogni parola: alcuni siti richiedono almeno una maiuscola':
    'Capitalises the first letter of each word: some sites require at least one capital letter',
  'Iniziali maiuscole': 'Capitalised initials',
  'Aggiunge due cifre in fondo: alcuni siti richiedono almeno un numero':
    'Adds two digits at the end: some sites require at least one number',
  'Numero finale di due cifre': 'Two-digit number at the end',
  '{{length}} parole italiane: ogni parola vale 11 bit. Consigliate almeno 6 parole.':
    '{{length}} Italian words: each word is worth 11 bits. At least 6 words recommended.',
  'Nasconde di nuovo il testo': 'Hides the text again',
  'Mostra il testo digitato (attenzione a chi guarda lo schermo)':
    'Shows the typed text (beware of who is looking at the screen)',
  'Ripristino completato: {{added}} voci aggiunte, {{updated}} aggiornate.':
    'Restore completed: {{added}} entries added, {{updated}} updated.',
  'Vault sostituito con il backup ({{total}} voci). Copia del vault precedente conservata accanto a vault.enc.':
    'Vault replaced with the backup ({{total}} entries). A copy of the previous vault was kept next to vault.enc.',
  'Scegli un file .vpbackup. Fino alla tua conferma finale il vault attuale non viene modificato.':
    'Choose a .vpbackup file. The current vault is not modified until your final confirmation.',
  'File:': 'File:',
  'Password del backup': 'Backup password',
  'La master password che avevi quando hai creato il backup (può essere diversa da quella di adesso).':
    'The master password you had when you created the backup (it can differ from the current one).',
  'È la master password in uso quando è stato creato il backup (può essere diversa da quella attuale).':
    'It is the master password in use when the backup was created (it can differ from the current one).',
  'Altro file…': 'Another file…',
  'Verifica in corso…': 'Checking…',
  'Apri backup': 'Open backup',
  'Backup del': 'Backup of',
  voci: 'entries',
  ' (+ {{trashed}} nel cestino)': ' (+ {{trashed}} in the bin)',
  'Come ripristinare': 'How to restore',
  'Sicuro: aggiunge le voci mancanti e tiene la copia più recente. Non toglie niente.':
    'Safe: adds the missing entries and keeps the most recent copy. It removes nothing.',
  '<strong>Unisci</strong> (consigliato): aggiunge {{added}} voci mancanti e aggiorna {{updated}} con la copia più recente; non elimina nulla.':
    '<strong>Merge</strong> (recommended): adds {{added}} missing entries and updates {{updated}} with the most recent copy; deletes nothing.',
  'Attenzione: il vault diventa identico al backup. Le voci create dopo il backup andrebbero perse (resta una copia del file attuale).':
    'Warning: the vault becomes identical to the backup. Entries created after the backup would be lost (a copy of the current file is kept).',
  '<strong>Sostituisci tutto</strong>: il vault diventa identico al backup. Le voci attuali non presenti nel backup vanno perse (una copia del file attuale viene conservata).':
    '<strong>Replace everything</strong>: the vault becomes identical to the backup. Current entries not in the backup are lost (a copy of the current file is kept).',
  'Sostituisci il vault': 'Replace the vault',
  'Unisci al vault': 'Merge into the vault',
  'Oltre alla master password, il vault chiede la verifica del dispositivo (Windows Hello: volto, impronta o PIN).':
    'Besides the master password, the vault asks for device verification (Windows Hello: face, fingerprint or PIN).',
  'Il vault è protetto solo dalla master password.':
    'The vault is protected by the master password only.',
  '30 secondi': '30 seconds',
  '1 minuto': '1 minute',
  '2 minuti': '2 minutes',
  '5 minuti': '5 minutes',
  'Mai (solo blocco manuale)': 'Never (manual lock only)',
  'Cartella dei backup: Download di Windows.': 'Backup folder: Windows Downloads.',
  'Cartella predefinita per i backup salvata.': 'Default backup folder saved.',
  'Blocco automatico disattivato.': 'Auto-lock turned off.',
  'Blocco automatico dopo {{time}}.': 'Auto-lock after {{time}}.',
  Impostazioni: 'Settings',
  'Sicurezza e promemoria. Le modifiche valgono dopo aver premuto Salva.':
    'Security and reminders. Changes apply after you press Save.',
  Lingua: 'Language',
  'La lingua dell’interfaccia. “Automatica” segue la lingua di Windows.':
    'The language of the interface. “Automatic” follows the Windows language.',
  'Automatica (lingua di Windows)': 'Automatic (Windows language)',
  'Blocco automatico dopo inattività': 'Auto-lock after inactivity',
  'Se non tocchi mouse o tastiera per questo tempo, il vault si blocca da solo e per rientrare serve di nuovo la master password.':
    'If you do not touch the mouse or keyboard for this time, the vault locks itself and the master password is needed again to get back in.',
  'Quando riduci la finestra a icona il vault si blocca subito, senza aspettare il tempo di inattività':
    'When you minimise the window the vault locks immediately, without waiting for the inactivity time',
  'Blocca immediatamente alla minimizzazione': 'Lock immediately on minimise',
  'Avvisa delle scadenze con anticipo di (giorni)': 'Warn about expiries in advance by (days)',
  'Per le voci con una data di scadenza (carte, chiavi, firme digitali) compare un promemoria in cima all’elenco con questo anticipo.':
    'For entries with an expiry date (cards, keys, digital signatures) a reminder appears at the top of the list this far in advance.',
  'Cartella predefinita per i backup': 'Default folder for backups',
  'Quando esporti un backup, la finestra di salvataggio si apre direttamente qui, con il nome del file già pronto. Se non scegli nulla si usa la cartella Download di Windows.':
    'When you export a backup, the save window opens directly here, with the file name already filled in. If you choose nothing, the Windows Downloads folder is used.',
  'Download di Windows (predefinita)': 'Windows Downloads (default)',
  'Scegli la cartella (anche su un altro disco o sul NAS) in cui salvare di solito i backup':
    'Choose the folder (also on another disk or on the NAS) where backups are usually saved',
  'Scegli…': 'Choose…',
  'Torna alla cartella Download di Windows': 'Back to the Windows Downloads folder',
  Predefinita: 'Default',
  'Il timer di inattività continua anche con la finestra minimizzata (predefinito 5 minuti). Il vault si blocca anche quando blocchi Windows o il PC va in sospensione. Al blocco vengono azzerate le chiavi e svuotati gli appunti.':
    'The inactivity timer keeps running even with the window minimised (default 5 minutes). The vault also locks when you lock Windows or the PC goes to sleep. On lock, the keys are wiped and the clipboard is cleared.',
  'Chiude le impostazioni senza salvare': 'Closes the settings without saving',
  'Applica e salva le impostazioni': 'Applies and saves the settings',
  'Scorciatoia per bloccare subito (valida in tutto Windows)':
    'Shortcut to lock immediately (works throughout Windows)',
  'Clicca il campo e premi la combinazione di tasti che vuoi (es. Ctrl+Alt+L). Con Canc o Backspace la disattivi. Funziona anche se la finestra non è in primo piano.':
    'Click the field and press the key combination you want (e.g. Ctrl+Alt+L). Delete or Backspace turns it off. It works even if the window is not in front.',
  'Premi la combinazione…': 'Press the combination…',
  Disattivata: 'Off',
  'Scorciatoia disattivata.': 'Shortcut turned off.',
  'Serve almeno Ctrl, Alt o Win più una lettera, una cifra o un tasto F.':
    'At least Ctrl, Alt or Win plus a letter, a digit or an F key is needed.',
  'Ripristina la scorciatoia consigliata': 'Restores the recommended shortcut',
  'Nessuna scorciatoia: il blocco resta possibile con il pulsante “Blocca ora”':
    'No shortcut: you can still lock with the “Lock now” button',
  Disattiva: 'Turn off',
  'Stima di quanto è difficile indovinare la password. Più bit = più sicura. Puntare almeno a “Buona”.':
    'Estimate of how hard the password is to guess. More bits = stronger. Aim for at least “Good”.',
  'Robustezza: —': 'Strength: —',
  'Robustezza: {{label}} (~{{bits}} bit di entropia)':
    'Strength: {{label}} (~{{bits}} bits of entropy)',
  'Esce dal Cestino e torna all’elenco delle voci':
    'Leaves the Bin and returns to the list of entries',
  'Le voci eliminate restano qui 30 giorni: puoi ripristinarle, poi spariscono per sempre':
    'Deleted entries stay here for 30 days: you can restore them, then they disappear for good',
  Cestino: 'Bin',
  'Annulla: il Cestino resta com’è': 'Cancel: the Bin stays as it is',
  'Elimina per sempre tutte le voci del Cestino. Non si può annullare.':
    'Permanently deletes all entries in the Bin. This cannot be undone.',
  'Elimina tutto': 'Delete all',
  'Elimina definitivamente tutte le voci del Cestino (ti chiederà conferma)':
    'Permanently deletes all entries in the Bin (it will ask for confirmation)',
  Svuota: 'Empty',
  'Il cestino è vuoto. Le voci eliminate restano qui 30 giorni.':
    'The bin is empty. Deleted entries stay here for 30 days.',
  'eliminata definitivamente tra 1 giorno': 'permanently deleted in 1 day',
  'eliminata definitivamente tra {{n}} giorni': 'permanently deleted in {{n}} days',
  'Conferma: elimina per sempre questa voce': 'Confirm: delete this entry for good',
  'Rimette la voce nell’elenco, com’era prima': 'Puts the entry back in the list, as it was before',
  Ripristina: 'Restore',
  'Elimina questa voce per sempre, senza aspettare i 30 giorni (ti chiederà conferma)':
    'Deletes this entry for good, without waiting for the 30 days (it will ask for confirmation)',
  'Elimina definitivamente {{name}}': 'Permanently delete {{name}}',
  "Errore di comunicazione con l'app.": 'Communication error with the app.',
  'Copia non riuscita: seleziona la chiave con il mouse e usa Ctrl+C.':
    'Copy failed: select the key with the mouse and use Ctrl+C.',
  'Salva la tua recovery key': 'Save your recovery key',
  'Serve se il secondo fattore (volto, impronta o PIN del PC) non sarà più disponibile, ad esempio dopo un cambio di PC. <strong>Non verrà mostrata di nuovo.</strong> Conservala fuori dal PC (carta, NAS, altro backup sicuro). Chi ha la recovery key <em>e</em> la master password può aprire il vault.':
    'It is needed if the second factor (face, fingerprint or PC PIN) is no longer available, for example after changing PC. <strong>It will not be shown again.</strong> Keep it outside the PC (paper, NAS, another safe backup). Whoever has the recovery key <em>and</em> the master password can open the vault.',
  'Copia la chiave negli appunti (si cancellano dopo 30 secondi): incollala subito dove la conservi':
    'Copies the key to the clipboard (it is cleared after 30 seconds): paste it right away where you keep it',
  'Copiata ✓': 'Copied ✓',
  'Ho salvato la recovery key in un posto sicuro': 'I have saved the recovery key in a safe place',
  'Torna alla scelta della master password': 'Back to the master password choice',
  Indietro: 'Back',
  'Completa la creazione del vault': 'Completes the creation of the vault',
  'Spunta prima la casella: hai salvato la recovery key?':
    'Tick the box first: have you saved the recovery key?',
  Continua: 'Continue',
  'Benvenuto in ApexCore Password Manager': 'Welcome to ApexCore Password Manager',
  "Scegli la <strong>master password</strong>: è l'unica che dovrai ricordare e <strong>non può essere recuperata</strong> se la dimentichi. Meglio una frase lunga (almeno {{MIN_LENGTH}} caratteri).":
    'Choose the <strong>master password</strong>: it is the only one you will have to remember and <strong>it cannot be recovered</strong> if you forget it. A long phrase is best (at least {{MIN_LENGTH}} characters).',
  'Master password': 'Master password',
  'Una frase lunga è meglio di una parola complicata: almeno 12 caratteri. Non può essere recuperata se la dimentichi.':
    'A long phrase is better than a complicated word: at least 12 characters. It cannot be recovered if you forget it.',
  'Ripeti la master password': 'Repeat the master password',
  'Riscrivila per essere sicuro di non aver sbagliato a digitare.':
    'Type it again to be sure you did not mistype it.',
  'Le due password non coincidono.': 'The two passwords do not match.',
  'Crea il vault cifrato con questa master password':
    'Creates the encrypted vault with this master password',
  'Servono almeno 12 caratteri e le due password devono coincidere':
    'At least 12 characters are needed and the two passwords must match',
  'Creazione in corso…': 'Creating…',
  'Crea il vault': 'Create the vault',
  Bentornato: 'Welcome back',
  'Inserisci la master password per aprire il tuo vault.':
    'Enter the master password to open your vault.',
  'Passaggi di sblocco': 'Unlock steps',
  '1 · Master password': '1 · Master password',
  '2 · Verifica del dispositivo': '2 · Device verification',
  'L’unica password da ricordare: apre tutto il vault. Se la dimentichi non si può recuperare.':
    'The only password to remember: it opens the whole vault. If you forget it, it cannot be recovered.',
  'Il codice di emergenza che ti è stato mostrato alla creazione del vault: serve se il secondo fattore (Windows Hello) non è più disponibile.':
    'The emergency code shown to you when the vault was created: needed if the second factor (Windows Hello) is no longer available.',
  'XXXX-XXXX-…': 'XXXX-XXXX-…',
  'Apre il vault dopo aver verificato la master password':
    'Opens the vault after checking the master password',
  Sblocca: 'Unlock',
  'Sblocca con il codice di emergenza, se il secondo fattore non funziona':
    'Unlock with the emergency code, if the second factor does not work',
  'Torna allo sblocco normale': 'Back to normal unlock',
  'Usa la recovery key': 'Use the recovery key',
  'Voce salvata.': 'Entry saved.',
  'Voce spostata nel cestino (recuperabile per 30 giorni).':
    'Entry moved to the bin (recoverable for 30 days).',
  'Voce ripristinata.': 'Entry restored.',
  'Voce eliminata definitivamente.': 'Entry permanently deleted.',
  'Cestino svuotato.': 'Bin emptied.',
  'Convertita in Credenziali multiple: ora puoi aggiungere PIN e codici.':
    'Converted to Multiple credentials: you can now add PIN and codes.',
  '{{label}} copiato. Verrà cancellato dagli appunti tra {{clearsInSeconds}} secondi.':
    '{{label}} copied. It will be cleared from the clipboard in {{clearsInSeconds}} seconds.',
  'Tornare alla lista? Le modifiche non salvate andranno perse.':
    'Go back to the list? Unsaved changes will be lost.',
  'Torna alla lista principale delle voci, da qualsiasi schermata':
    'Returns to the main list of entries, from any screen',
  Home: 'Home',
  'Apre o chiude il pannello per creare password casuali o frasi di accesso sicure':
    'Opens or closes the panel to create random passwords or secure passphrases',
  'Esporta e importa i dati, backup e ripristino, controllo delle password':
    'Export and import data, backup and restore, password check',
  'Le voci eliminate restano nel Cestino per 30 giorni: da qui puoi ripristinarle':
    'Deleted entries stay in the Bin for 30 days: from here you can restore them',
  'Blocco automatico, scorciatoia di blocco e avvisi di scadenza':
    'Auto-lock, lock shortcut and expiry warnings',
  'Chiude subito il vault: per rientrare serve la master password':
    'Closes the vault right away: the master password is needed to get back in',
  'Blocca ora': 'Lock now',
  'Scorciatoia di blocco non attiva.': 'Lock shortcut not active.',
  'Cambia scorciatoia…': 'Change shortcut…',
  'C’è <strong>1</strong> sito senza URL.': 'There is <strong>1</strong> site without a URL.',
  'Ci sono <strong>{{n}}</strong> siti senza URL.':
    'There are <strong>{{n}}</strong> sites without a URL.',
  'Risolvi…': 'Fix…',
  'Scadenze da controllare': 'Expiries to check',
  'Scadenze in arrivo': 'Upcoming expiries',
  'scaduta da 1 giorno': 'expired 1 day ago',
  'scaduta da {{n}} giorni': 'expired {{n}} days ago',
  'scade oggi': 'expires today',
  'scade tra 1 giorno': 'expires in 1 day',
  'scade tra {{n}} giorni': 'expires in {{n}} days',
  'Cerca per nome, username, URL…': 'Search by name, username, URL…',
  Cerca: 'Search',
  'Scrivi per filtrare subito l’elenco. Le password non vengono mai cercate.':
    'Type to filter the list right away. Passwords are never searched.',
  'Crea una nuova voce: scegli prima di che tipo (sito, PIN, nota sicura…)':
    'Creates a new entry: first choose its type (website, PIN, secure note…)',
  Nuova: 'New',
  'Filtra per tipo': 'Filter by type',
  'Mostra voci di ogni tipo': 'Show entries of every type',
  'Solo: {{label}}. {{hint}}': 'Only: {{label}}. {{hint}}',
  Tutti: 'All',
  'Il tuo vault è al sicuro': 'Your vault is safe',
  'Non hai ancora salvato nulla: crea la tua prima voce.':
    'You have not saved anything yet: create your first entry.',
  '1 voce salvata. Seleziona una voce a sinistra oppure creane una nuova.':
    '1 entry saved. Select an entry on the left or create a new one.',
  '{{n}} voci salvate. Seleziona una voce a sinistra oppure creane una nuova.':
    '{{n}} entries saved. Select an entry on the left or create a new one.',
  'Che cosa vuoi salvare?': 'What do you want to save?',
  'Scegli il tipo di voce: cambia i campi che ti vengono chiesti.':
    'Choose the entry type: it changes the fields you are asked for.',
  'Torna indietro senza creare nulla': 'Go back without creating anything',
  'Password inserita nel modulo (non ancora salvata).':
    'Password inserted in the form (not saved yet).',
  'URL aggiunto a 1 voce.': 'URL added to 1 entry.',
  'URL aggiunto a {{n}} voci.': 'URL added to {{n}} entries.',
  'dati non validi': 'invalid data',
  'La nuova master password deve essere diversa da quella attuale.':
    'The new master password must be different from the current one.',
  'Master password cambiata. I tuoi dati e la recovery key restano validi.':
    'Master password changed. Your data and recovery key remain valid.',
  'Cambia la master password': 'Change the master password',
  'Serve la password attuale. I dati e la recovery key restano validi; i vecchi backup richiedono comunque la password con cui sono stati creati.':
    'The current password is required. Your data and recovery key remain valid; old backups still need the password they were created with.',
  'Master password attuale': 'Current master password',
  'La password con cui apri il vault adesso.': 'The password you use to open the vault now.',
  'Nuova master password': 'New master password',
  'Ripeti la nuova master password': 'Repeat the new master password',
  'Cambia password': 'Change password',
  'Cambia la password con cui apri il vault. Serve quella attuale; i dati restano intatti.':
    'Changes the password you use to open the vault. The current one is required; your data stays intact.',
  'Apre la finestra per scegliere una nuova master password':
    'Opens the window to choose a new master password',
  'Cambia master password…': 'Change master password…',
  'Master password attuale errata: non è stato cambiato nulla.':
    'Current master password is wrong: nothing was changed.',
  'Le modifiche si salvano da sole, appena le fai.':
    'Changes are saved automatically, as soon as you make them.',
  Generale: 'General',
  'Lingua e scorciatoia da tastiera.': 'Language and keyboard shortcut.',
  'Come e quando il vault si chiude.': 'How and when the vault locks.',
  'Backup e scadenze': 'Backups and expiries',
  'Dove salvare i backup e quando avvisarti delle scadenze.':
    'Where to save backups and when to warn you about expiries.',
  'Salvato ✓': 'Saved ✓',
  'I giorni di preavviso devono essere un numero intero tra {{min}} e {{max}}.':
    'The warning days must be a whole number between {{min}} and {{max}}.',
  'La nuova master password deve avere almeno 12 caratteri.':
    'The new master password must be at least 12 characters long.',
  'Cerca…': 'Search…',
  'Cerca in': 'Search in',
  'Tutti i campi': 'All fields',
  'Solo Nome': 'Name only',
  'Solo Username': 'Username only',
  'Solo URL': 'URL only',
  'Scegli in quale campo cercare: per esempio “Solo Nome” ignora gli indirizzi e-mail negli username.':
    'Choose which field to search: for example “Name only” ignores e-mail addresses in usernames.',
  'Trascina per cambiare la larghezza della lista': 'Drag to change the list width',
  'Trascina per allargare o restringere la lista (doppio clic: larghezza standard)':
    'Drag to widen or narrow the list (double-click: default width)',
  'Aggiornamento disponibile': 'Update available',
  'È disponibile una nuova versione di ApexCore. Vuoi riavviare per installarla?':
    'A new version of ApexCore is available. Do you want to restart to install it?',
  'Versione {{version}}. Il vault verrà bloccato e riaperto con la master password.':
    'Version {{version}}. The vault will be locked and reopened with the master password.',
  'Riavvia e installa': 'Restart and install',
  'Più tardi': 'Later',
  'Versione {{version}} · test aggiornamento': 'Version {{version}} · update test',
};
