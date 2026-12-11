import type { Catalog } from '../i18n';

export const fr: Catalog = {
  'Password non valida.': 'Mot de passe non valide.',
  Nome: 'Nom',
  Username: "Nom d'utilisateur",
  Password: 'Mot de passe',
  Note: 'Notes',
  '# MODELLO DI IMPORTAZIONE - ApexCore Password Manager':
    "# MODÈLE D'IMPORTATION - ApexCore Password Manager",
  "# Compila una riga per ogni voce, sotto l'intestazione. Le righe che iniziano con # vengono ignorate.":
    "# Remplissez une ligne par entrée, sous l'en-tête. Les lignes commençant par # sont ignorées.",
  "# Nome = come vuoi chiamare la voce (se lo lasci vuoto si usa il sito dell'URL).":
    "# Nom = comment vous voulez appeler l'entrée (si vide, le site de l'URL est utilisé).",
  '# URL = indirizzo del sito. Username = nome utente o email.':
    "# URL = adresse du site. Nom d'utilisateur = identifiant ou e-mail.",
  '# Password = OBBLIGATORIA: le righe senza password non vengono importate.':
    '# Mot de passe = OBLIGATOIRE : les lignes sans mot de passe ne sont pas importées.',
  '# Note = testo libero facoltativo.': '# Notes = texte libre facultatif.',
  '# Questo file usa il punto e virgola (;) per separare le colonne.':
    '# Ce fichier utilise le point-virgule (;) pour séparer les colonnes.',
  '# La riga che inizia con ESEMPIO serve solo a mostrare il formato: puoi cancellarla.':
    '# La ligne commençant par EXEMPLE sert uniquement à montrer le format : vous pouvez la supprimer.',
  "# Dopo l'importazione elimina questo file: contiene le password in chiaro.":
    "# Après l'importation, supprimez ce fichier : il contient vos mots de passe en clair.",
  'ESEMPIO - elimina questa riga': 'EXEMPLE - supprimez cette ligne',
  'https://www.esempio.it': 'https://www.exemple.fr',
  'mario.rossi': 'jean.dupont',
  LaMiaPassword: 'MonMotDePasse',
  'Nota facoltativa': 'Note facultative',
  'Il file è vuoto.': 'Le fichier est vide.',
  'Colonna "Password" non trovata. Il file deve avere un\'intestazione (es. Nome, URL, Username, Password, Note): scarica il modello per vedere il formato.':
    "Colonne « Mot de passe » introuvable. Le fichier doit avoir une ligne d'en-tête (par ex. Nom, URL, Nom d'utilisateur, Mot de passe, Notes) : téléchargez le modèle pour voir le format.",
  'riga di esempio del modello': "ligne d'exemple du modèle",
  'né nome né URL': 'ni nom ni URL',
  'password mancante': 'mot de passe manquant',
  'La lunghezza deve essere un numero intero tra {{min}} e {{max}}.':
    'La longueur doit être un nombre entier entre {{min}} et {{max}}.',
  'Seleziona almeno un tipo di caratteri.': 'Sélectionnez au moins un type de caractères.',
  'La lunghezza è troppo corta per i tipi di caratteri scelti.':
    'La longueur est trop courte pour les types de caractères choisis.',
  Generico: 'Général',
  Banca: 'Banque',
  Social: 'Réseaux sociaux',
  Lavoro: 'Travail',
  Shopping: 'Achats',
  Email: 'E-mail',
  Cloud: 'Cloud',
  Svago: 'Loisirs',
  Salute: 'Santé',
  'Casa e utenze': 'Maison et services',
  Viaggi: 'Voyages',
  'Pubblica amm.': 'Administration publique',
  Telefono: 'Téléphone',
  Sviluppo: 'Développement',
  "già presente (stesso sito, username e password di una voce del vault o di un'altra riga)":
    "déjà présente (même site, identifiant et mot de passe qu'une entrée du coffre ou d'une autre ligne)",
  'Nessuna azione: è già nel vault. Puoi cancellare la riga.':
    'Aucune action : elle est déjà dans le coffre. Vous pouvez supprimer la ligne.',
  'Compila la colonna Password di questa riga.':
    'Renseignez la colonne Mot de passe de cette ligne.',
  'Compila almeno Nome oppure URL.': 'Renseignez au moins Nom ou URL.',
  'Riga di esempio del modello: puoi cancellarla.':
    "Ligne d'exemple du modèle : vous pouvez la supprimer.",
  'Controlla i dati di questa riga (lunghezza dei campi, a capo, caratteri strani).':
    'Vérifiez les données de cette ligne (longueur des champs, retours à la ligne, caractères inhabituels).',
  Riga: 'Ligne',
  Motivo: 'Motif',
  'Cosa fare': 'Que faire',
  '# Report dell\'importazione di "{{file}}". Le password e le note non sono incluse.':
    "# Rapport d'importation de « {{file}} ». Les mots de passe et les notes ne sont pas inclus.",
  'Le parole devono essere tra {{min}} e {{max}}.':
    'Le nombre de mots doit être compris entre {{min}} et {{max}}.',
  'Il separatore può avere fino a 3 simboli (nessuna lettera o cifra).':
    "Le séparateur peut contenir jusqu'à 3 symboles (ni lettres ni chiffres).",
  'Lista di parole troppo piccola.': 'La liste de mots est trop petite.',
  'Il blocco automatico deve essere 30 secondi, 1, 2 o 5 minuti, oppure Mai.':
    'Le verrouillage automatique doit être de 30 secondes, 1, 2 ou 5 minutes, ou Jamais.',
  "L'opzione «blocca alla minimizzazione» non è valida.":
    "L'option « verrouiller à la réduction » n'est pas valide.",
  "L'anticipo dei promemoria deve essere un numero intero di giorni tra {{min}} e {{max}}.":
    "Le délai d'avertissement doit être un nombre entier de jours entre {{min}} et {{max}}.",
  'Scorciatoia non valida: usa almeno Ctrl, Alt o Super più una lettera, una cifra o un tasto F (es. Ctrl+Alt+L).':
    'Raccourci non valide : utilisez au moins Ctrl, Alt ou Super plus une lettre, un chiffre ou une touche F (ex. Ctrl+Alt+L).',
  'La cartella predefinita per i backup non è valida.':
    "Le dossier de sauvegarde par défaut n'est pas valide.",
  'La lingua scelta non è valida.': "La langue choisie n'est pas valide.",
  'molto debole': 'très faible',
  'molto forte': 'très forte',
  'Per i classici accessi a siti e servizi: indirizzo, username e password.':
    'Pour les connexions classiques à des sites et services : adresse, identifiant et mot de passe.',
  'Per chiavi e token di programmi e servizi online (con eventuale secret e scadenza).':
    'Pour les clés et jetons de programmes et de services en ligne (avec secret et expiration facultatifs).',
  'Per codici numerici: bancomat, carte, cancelli, casseforti.':
    'Pour les codes numériques : cartes bancaires, cartes, portails, coffres-forts.',
  'Usa questo per salvare testi liberi, come codici di recupero o domande di sicurezza.':
    'Utilisez-le pour enregistrer du texte libre, comme des codes de récupération ou des questions de sécurité.',
  'Per firme digitali, accessi con codice utente e password separati, portali PA e home banking.':
    'Pour les signatures numériques, les accès avec code utilisateur et mot de passe séparés, les portails administratifs et la banque en ligne.',
  'Indirizzo del sito. Serve per aprirlo con un clic e per riconoscere i siti già salvati.':
    "Adresse du site. Sert à l'ouvrir en un clic et à reconnaître les sites déjà enregistrés.",
  'Il nome utente o l’email con cui accedi al sito.':
    "L'identifiant ou l'e-mail avec lequel vous vous connectez au site.",
  'La password dell’account. Resta nascosta finché non premi “Mostra”.':
    "Le mot de passe du compte. Il reste masqué tant que vous n'appuyez pas sur « Afficher ».",
  'Appunti liberi: domande di sicurezza, istruzioni, qualsiasi dettaglio utile.':
    'Notes libres : questions de sécurité, instructions, tout détail utile.',
  'Il nome o l’indirizzo del servizio a cui appartiene la chiave.':
    "Le nom ou l'adresse du service auquel appartient la clé.",
  'Il codice segreto fornito dal servizio. Se è lungo se ne vedono solo gli ultimi 4 caratteri.':
    "Le code secret fourni par le service. S'il est long, seuls les 4 derniers caractères sont visibles.",
  'Un secondo valore, se il servizio ne fornisce uno (secret, token di aggiornamento…).':
    "Une deuxième valeur, si le service en fournit une (secret, jeton d'actualisation…).",
  'Se la chiave scade, ti avvisiamo con anticipo (l’anticipo si regola nelle Impostazioni).':
    "Si la clé expire, nous vous prévenons à l'avance (le délai se règle dans les Paramètres).",
  'Appunti liberi: permessi della chiave, ambiente (test o produzione), ecc.':
    'Notes libres : autorisations de la clé, environnement (test ou production), etc.',
  'A che cosa serve il PIN: ti aiuta a ritrovarlo, ad esempio “Carta Visa finale 1234”.':
    'À quoi sert le code PIN : cela vous aide à le retrouver, par exemple « Carte Visa se terminant par 1234 ».',
  'Il codice numerico. Resta nascosto finché non premi “Mostra”.':
    "Le code numérique. Il reste masqué tant que vous n'appuyez pas sur « Afficher ».",
  'Per carte e dispositivi che scadono: ti avvisiamo prima di questa data.':
    'Pour les cartes et appareils qui expirent : nous vous prévenons avant cette date.',
  'Appunti liberi.': 'Notes libres.',
  'Testo libero e riservato: codici di recupero, risposte alle domande di sicurezza, numeri importanti. Resta nascosto finché non lo mostri.':
    "Texte libre et confidentiel : codes de récupération, réponses aux questions de sécurité, numéros importants. Il reste masqué tant que vous ne l'affichez pas.",
  'A che cosa serve questo accesso, ad esempio “Firma digitale Aruba”.':
    'À quoi sert cet accès, par exemple « Signature numérique Aruba ».',
  'Il nome utente, se l’accesso ne prevede uno.': "L'identifiant, si l'accès en prévoit un.",
  'La password, se presente. Resta nascosta finché non premi “Mostra”.':
    "Le mot de passe, le cas échéant. Il reste masqué tant que vous n'appuyez pas sur « Afficher ».",
  'Il codice che identifica te (diverso dallo username), tipico di firme digitali e portali.':
    "Le code qui vous identifie (différent de l'identifiant), typique des signatures numériques et des portails.",
  'Il numero di serie del dispositivo, del token o della smart card.':
    "Le numéro de série de l'appareil, du jeton ou de la carte à puce.",
  'Il PIN numerico associato. Resta nascosto finché non premi “Mostra”.':
    "Le code PIN numérique associé. Il reste masqué tant que vous n'appuyez pas sur « Afficher ».",
  'Indirizzo del portale, per aprirlo con un clic.':
    "Adresse du portail, pour l'ouvrir en un clic.",
  'Se l’accesso scade (es. certificato di firma): ti avvisiamo con anticipo.':
    "Si l'accès expire (ex. certificat de signature) : nous vous prévenons à l'avance.",
  'Come vuoi chiamare questa voce: è il nome che vedrai nell’elenco.':
    "Comment vous voulez appeler cette entrée : c'est le nom que vous verrez dans la liste.",
  '{{label}}: valore non valido.': '{{label}} : valeur non valide.',
  '{{label}}: massimo {{n}} caratteri.': '{{label}} : {{n}} caractères maximum.',
  '{{label}}: non può contenere a capo.': '{{label}} : ne peut pas contenir de retours à la ligne.',
  '{{label}}: data non valida (usa il formato AAAA-MM-GG).':
    '{{label}} : date non valide (utilisez le format AAAA-MM-JJ).',
  'Dati non validi.': 'Données non valides.',
  'Tipo di voce non valido.': "Type d'entrée non valide.",
  'Campo obbligatorio: {{label}}.': 'Champ obligatoire : {{label}}.',
  'Campi non validi.': 'Champs non valides.',
  'Campo non previsto per questo tipo di voce: {{key}}.':
    "Champ non prévu pour ce type d'entrée : {{key}}.",
  'Compila almeno uno tra: {{labels}}.': 'Renseignez au moins un des champs suivants : {{labels}}.',
  'Icona non valida.': 'Icône non valide.',
  'Il tipo di una voce esistente non si può cambiare.':
    "Le type d'une entrée existante ne peut pas être modifié.",
  'Data di scadenza': "Date d'expiration",
  'Accesso a un sito': 'Connexion à un site',
  'Username e password di un sito o servizio.': "Identifiant et mot de passe d'un site ou service.",
  'Nome del sito': 'Nom du site',
  URL: 'URL',
  'https://…': 'https://…',
  'Chiave API': 'Clé API',
  'Chiave o token di un servizio, con eventuale secondo valore.':
    "Clé ou jeton d'un service, avec une deuxième valeur facultative.",
  'Servizio / URL': 'Service / URL',
  'Secret / token secondario': 'Secret / jeton secondaire',
  PIN: 'PIN',
  'PIN di bancomat, carte, cancelli, casseforti.':
    'Code PIN de cartes bancaires, cartes, portails, coffres-forts.',
  Descrizione: 'Description',
  'es. Intesa Sanpaolo, carta finale 1234': 'ex. Crédit Agricole, carte finissant par 1234',
  'Nota sicura': 'Note sécurisée',
  'Testo riservato: codici di recupero, domande di sicurezza.':
    'Texte confidentiel : codes de récupération, questions de sécurité.',
  Titolo: 'Titre',
  Contenuto: 'Contenu',
  'Credenziali multiple': 'Identifiants multiples',
  'Accessi con più codici: firma digitale, portali PA, home banking.':
    'Accès avec plusieurs codes : signature numérique, portails administratifs, banque en ligne.',
  'Codice utente': 'Code utilisateur',
  'Codice seriale': 'Code de série',
  'Master password errata.': 'Mot de passe principal incorrect.',
  'Recovery key o secondo fattore non validi.':
    'Clé de récupération ou second facteur non valides.',
  'Questo vault richiede il secondo fattore, che non è disponibile.':
    "Ce coffre exige le second facteur, qui n'est pas disponible.",
  'Il file del vault è danneggiato o è stato modificato.':
    'Le fichier du coffre est endommagé ou a été modifié.',
  'Il file del vault ha un formato non supportato da questa versione.':
    'Le fichier du coffre a un format non pris en charge par cette version.',
  'Il file del vault usa parametri di sicurezza non accettabili.':
    'Le fichier du coffre utilise des paramètres de sécurité inacceptables.',
  'Operazione non riuscita.': "L'opération a échoué.",
  'Errore interno. Riprova.': 'Erreur interne. Réessayez.',
  'Importa da CSV o Excel': 'Importer depuis CSV ou Excel',
  'File CSV o Excel': 'Fichier CSV ou Excel',
  'File troppo grande (massimo 10 MB).': 'Fichier trop volumineux (10 Mo maximum).',
  'Salva il modello CSV': 'Enregistrer le modèle CSV',
  'File CSV': 'Fichier CSV',
  'Scegli la cartella predefinita per i backup': 'Choisissez le dossier par défaut des sauvegardes',
  'Cartella dei backup non raggiungibile': 'Dossier de sauvegarde inaccessible',
  'La cartella predefinita per i backup non è raggiungibile.':
    'Le dossier de sauvegarde par défaut est inaccessible.',
  '{{path}}\n\nPotrebbe essere un NAS spento o non collegato, o un disco rimosso. La cartella predefinita resta memorizzata: la prossima volta, se sarà di nuovo raggiungibile, verrà usata di nuovo.\n\nVuoi usare la cartella Download per questa volta?':
    "{{path}}\n\nIl peut s'agir d'un NAS éteint ou déconnecté, ou d'un disque retiré. Le dossier par défaut reste enregistré : la prochaine fois, s'il est de nouveau accessible, il sera réutilisé.\n\nVoulez-vous utiliser le dossier Téléchargements cette fois ?",
  'Usa Download questa volta': 'Utiliser Téléchargements cette fois',
  'Scegli un’altra cartella': 'Choisir un autre dossier',
  Annulla: 'Annuler',
  'Salva il backup cifrato': 'Enregistrer la sauvegarde chiffrée',
  'Salva backup': 'Enregistrer la sauvegarde',
  'Backup ApexCore Password Manager': 'Sauvegarde ApexCore Password Manager',
  'Il file scritto non coincide: controlla la cartella di destinazione.':
    'Le fichier écrit ne correspond pas : vérifiez le dossier de destination.',
  'Scegli il backup da ripristinare': 'Choisissez la sauvegarde à restaurer',
  'Tutti i file': 'Tous les fichiers',
  'File troppo grande.': 'Fichier trop volumineux.',
  '{{label}} non valido.': "{{label}} n'est pas valide.",
  'Richiesta non autorizzata.': 'Requête non autorisée.',
  'Recovery key': 'Clé de récupération',
  'Salva il report degli errori': "Enregistrer le rapport d'erreurs",
  'Salva il CSV delle password IN CHIARO': 'Enregistrer le CSV avec les mots de passe EN CLAIR',
  'Impostazioni non valide.': 'Paramètres non valides.',
  "La scorciatoia {{key}} è già usata da un'altra applicazione. Scegline un'altra nelle Impostazioni.":
    'Le raccourci {{key}} est déjà utilisé par une autre application. Choisissez-en un autre dans les Paramètres.',
  'La scorciatoia {{key}} non è valida su questo sistema.':
    "Le raccourci {{key}} n'est pas valide sur ce système.",
  Modifica: 'Édition',
  Ripeti: 'Rétablir',
  Taglia: 'Couper',
  Copia: 'Copier',
  Incolla: 'Coller',
  'Seleziona tutto': 'Tout sélectionner',
  'Il secondo fattore non è attivo.': "Le second facteur n'est pas actif.",
  'Modulo nativo Windows Hello non trovato.': 'Module natif Windows Hello introuvable.',
  'Verifica annullata.': 'Vérification annulée.',
  'Non sono riuscito ad aprire il modello: forse nessun programma è associato a questo tipo di file. Il file si trova qui: {{file}}':
    "Impossible d'ouvrir le modèle : aucun programme n'est peut-être associé à ce type de fichier. Le fichier se trouve ici : {{file}}",
  'Secondo fattore attivo': 'Second facteur actif',
  'Secondo fattore non attivo - Sicurezza ridotta': 'Second facteur inactif - sécurité réduite',
  'Il vault è già sbloccato.': 'Le coffre est déjà déverrouillé.',
  'Esiste già un vault.': 'Un coffre existe déjà.',
  'Configura ApexCore Password Manager': 'Configurer ApexCore Password Manager',
  'Nessuna configurazione in corso.': 'Aucune configuration en cours.',
  'La master password deve avere almeno {{n}} caratteri.':
    'Le mot de passe principal doit comporter au moins {{n}} caractères.',
  'La master password è troppo prevedibile: usa una frase lunga o mescola maiuscole, numeri e simboli.':
    'Le mot de passe principal est trop prévisible : utilisez une longue phrase ou mélangez majuscules, chiffres et symboles.',
  'Troppi tentativi. Riprova tra {{n}} secondi.':
    'Trop de tentatives. Réessayez dans {{n}} secondes.',
  'Nessun vault da sbloccare.': 'Aucun coffre à déverrouiller.',
  'Questo vault richiede il secondo fattore, non disponibile su questo PC. Usa la recovery key.':
    "Ce coffre exige le second facteur, qui n'est pas disponible sur ce PC. Utilisez la clé de récupération.",
  'Sblocca ApexCore Password Manager': 'Déverrouiller ApexCore Password Manager',
  'Scorciatoia non disponibile.': 'Raccourci non disponible.',
  "La scorciatoia {{key}} è già usata da un'altra applicazione (o non è registrabile). Scegline un'altra nelle Impostazioni.":
    'Le raccourci {{key}} est déjà utilisé par une autre application (ou ne peut pas être enregistré). Choisissez-en un autre dans les Paramètres.',
  'Il vault è bloccato.': 'Le coffre est verrouillé.',
  'Voce non trovata.': 'Entrée introuvable.',
  'Campo non valido.': 'Champ non valide.',
  'Voce non trovata nel cestino.': 'Entrée introuvable dans la corbeille.',
  'Tipo di importazione non valido.': "Type d'importation non valide.",
  'Nessuna importazione in corso.': 'Aucune importation en cours.',
  'Elenco non valido.': 'Liste non valide.',
  'URL non valido.': 'URL non valide.',
  'Si possono convertire solo gli accessi a un sito.':
    'Seuls les accès à un site peuvent être convertis.',
  'Non ci sono righe da segnalare per questa importazione.':
    "Il n'y a aucune ligne à signaler pour cette importation.",
  'Nessun vault.': 'Aucun coffre.',
  'Master password errata: il backup non è stato creato.':
    "Mot de passe principal incorrect : la sauvegarde n'a pas été créée.",
  'Nessun backup scelto.': 'Aucune sauvegarde choisie.',
  'Password del backup errata (oppure il file è stato modificato). Il vault attuale non è stato toccato.':
    "Mot de passe de sauvegarde incorrect (ou le fichier a été modifié). Le coffre actuel n'a pas été touché.",
  'Questo backup è stato creato da una versione più recente dell’app.':
    "Cette sauvegarde a été créée par une version plus récente de l'application.",
  'Il file scelto non è un backup valido di ApexCore Password Manager.':
    "Le fichier choisi n'est pas une sauvegarde ApexCore Password Manager valide.",
  'Il contenuto del backup non è valido.': "Le contenu de la sauvegarde n'est pas valide.",
  'Nessun ripristino in corso.': 'Aucune restauration en cours.',
  'Modalità non valida.': 'Mode non valide.',
  'Campo vuoto.': 'Champ vide.',
  'Testo da copiare non valido.': 'Texte à copier non valide.',
  Modello: 'Modèle',
  'Il file non è un Excel .xlsx valido (se è un CSV, salvalo con estensione .csv).':
    "Le fichier n'est pas un Excel .xlsx valide (si c'est un CSV, enregistrez-le avec l'extension .csv).",
  'Non riesco a leggere il file Excel: è danneggiato, protetto da password o non è un .xlsx.':
    "Impossible de lire le fichier Excel : il est endommagé, protégé par mot de passe ou n'est pas un .xlsx.",
  'Il file Excel non contiene fogli.': 'Le fichier Excel ne contient aucune feuille.',
  'Caricamento…': 'Chargement…',
  'Il vault è stato bloccato automaticamente.': 'Le coffre a été verrouillé automatiquement.',
  'Apre la voce, così puoi correggerla': "Ouvre l'entrée pour que vous puissiez la corriger",
  'Audit delle password': 'Audit des mots de passe',
  'Controllo in corso…': 'Vérification en cours…',
  'Controllate {{checked}} voci con password. È solo una segnalazione: non viene cambiato nulla.':
    "{{checked}} entrées avec mot de passe vérifiées. Ce n'est qu'un signalement : rien n'est modifié.",
  '✓ Nessun problema trovato.': '✓ Aucun problème détecté.',
  'Password riutilizzate ({{n}})': 'Mots de passe réutilisés ({{n}})',
  'La stessa password usata su più siti: se ne scoprono una, possono entrare in tutti. Meglio una password diversa per ogni sito.':
    "Le même mot de passe utilisé sur plusieurs sites : si l'un est découvert, tous sont accessibles. Mieux vaut un mot de passe différent pour chaque site.",
  'Se una viene scoperta, tutti questi account sono a rischio.':
    "Si l'un est découvert, tous ces comptes sont en danger.",
  'Password deboli ({{n}})': 'Mots de passe faibles ({{n}})',
  'Password corte o prevedibili, facili da indovinare. Sostituiscile con una generata dal Generatore.':
    'Mots de passe courts ou prévisibles, faciles à deviner. Remplacez-les par un mot de passe créé avec le Générateur.',
  'Entropia stimata sotto {{WEAK_BITS}} bit, oppure password molto comune.':
    'Entropie estimée inférieure à {{WEAK_BITS}} bits, ou mot de passe très courant.',
  'password molto comune': 'mot de passe très courant',
  '~{{bits}} bit': '~{{bits}} bits',
  'Password vecchie ({{n}})': 'Mots de passe anciens ({{n}})',
  'Password che non cambi da molto tempo: conviene rinnovarle, soprattutto per banca ed email.':
    "Mots de passe que vous n'avez pas changés depuis longtemps : il vaut mieux les renouveler, surtout pour la banque et l'e-mail.",
  'Non cambiate da oltre {{OLD_YEARS}} anni (per le voci senza data si usa quella di creazione).':
    'Non changés depuis plus de {{OLD_YEARS}} ans (pour les entrées sans date, la date de création est utilisée).',
  '{{link}} — {{years}} anni': '{{link}} — {{years}} ans',
  Chiudi: 'Fermer',
  'Backup salvato ({{entries}} voci): {{v1}}':
    'Sauvegarde enregistrée ({{entries}} entrées) : {{v1}}',
  'Esporta backup cifrato': 'Exporter la sauvegarde chiffrée',
  'Il file è cifrato con la tua master password e contiene tutte le voci (cestino compreso). Dopo aver confermato scegli tu la cartella: anche un disco di rete o il NAS.':
    'Le fichier est chiffré avec votre mot de passe principal et contient toutes les entrées (corbeille comprise). Après confirmation, vous choisissez le dossier : ce peut être aussi un lecteur réseau ou un NAS.',
  'La finestra di salvataggio si aprirà in:': "La fenêtre d'enregistrement s'ouvrira dans :",
  'Download di Windows': 'Téléchargements de Windows',
  '(puoi scegliere una cartella predefinita da Impostazioni)':
    '(vous pouvez choisir un dossier par défaut dans les Paramètres)',
  'Reinserisci la master password': 'Saisissez à nouveau le mot de passe principal',
  'Per sicurezza la chiediamo di nuovo anche se il vault è già aperto. Il backup viene cifrato con questa password.':
    'Par sécurité, nous la demandons à nouveau même si le coffre est déjà ouvert. La sauvegarde est chiffrée avec ce mot de passe.',
  'Per ripristinare servirà questa stessa password. Se in futuro cambi la master password, i vecchi backup richiedono comunque quella con cui sono stati creati.':
    'Ce même mot de passe sera nécessaire pour restaurer. Si vous changez le mot de passe principal plus tard, les anciennes sauvegardes nécessiteront toujours celui avec lequel elles ont été créées.',
  'Cifratura in corso…': 'Chiffrement en cours…',
  'Scegli dove salvare…': 'Choisir où enregistrer…',
  'ApexCore Password Manager': 'ApexCore Password Manager',
  'Versione dell’app installata': "Version installée de l'application",
  'Esportate {{count}} voci in chiaro. Cancella il file appena non ti serve più.':
    "{{count}} entrées exportées en clair. Supprimez le fichier dès que vous n'en avez plus besoin.",
  'Esporta in CSV (in chiaro)': 'Exporter en CSV (en clair)',
  '<strong>Attenzione: il file NON sarà cifrato.</strong> Conterrà tutte le tue password in chiaro, leggibili da chiunque abbia il file (o lo trovi nel cestino, in un backup del PC, su un NAS…). Usalo solo per stampare o per passare a un altro gestore, e cancellalo subito dopo (anche dal Cestino di Windows).':
    '<strong>Attention : le fichier ne sera PAS chiffré.</strong> Il contiendra tous vos mots de passe en clair, lisibles par quiconque possède le fichier (ou le trouve dans la corbeille, dans une sauvegarde du PC, sur un NAS…). Utilisez-le uniquement pour imprimer ou pour passer à un autre gestionnaire, et supprimez-le aussitôt après (y compris de la Corbeille de Windows).',
  'Colonne: Nome; URL; Username; Password; Note, separate da punto e virgola (si apre già a colonne in Excel). Gli altri tipi di voce (PIN, chiavi API, note sicure, credenziali multiple) vengono ricondotti a queste colonne: ciò che non ha una colonna propria finisce in Note. Il cestino non è incluso. Le celle che iniziano con = + - @ hanno un apostrofo davanti, perché Excel non le scambi per formule.':
    "Colonnes : Nom ; URL ; Nom d'utilisateur ; Mot de passe ; Notes, séparées par des points-virgules (s'ouvre déjà en colonnes dans Excel). Les autres types d'entrée (PIN, clés API, notes sécurisées, identifiants multiples) sont ramenés à ces colonnes : ce qui n'a pas de colonne propre va dans Notes. La corbeille n'est pas incluse. Les cellules commençant par = + - @ sont précédées d'une apostrophe, pour qu'Excel ne les prenne pas pour des formules.",
  'Per sicurezza la chiediamo di nuovo anche se il vault è già aperto.':
    'Par sécurité, nous la demandons à nouveau même si le coffre est déjà ouvert.',
  'Conferma di aver capito che il file conterrà le password leggibili da chiunque':
    'Confirmez que vous avez compris que le fichier contiendra des mots de passe lisibles par tous',
  'Ho capito: il file conterrà le mie password in chiaro':
    "J'ai compris : le fichier contiendra mes mots de passe en clair",
  'Scegli dove salvare il file CSV in chiaro': 'Choisissez où enregistrer le fichier CSV en clair',
  'Spunta prima la casella per confermare di aver capito':
    "Cochez d'abord la case pour confirmer que vous avez compris",
  'Esportazione…': 'Exportation…',
  Esporta: 'Exporter',
  'Porta i tuoi dati fuori da ApexCore.': "Sortez vos données d'ApexCore.",
  'Copia di sicurezza (.vpbackup) protetta dalla master password: per ripristinare il vault.':
    'Copie de sauvegarde (.vpbackup) protégée par le mot de passe principal : pour restaurer le coffre.',
  'Crea un file di backup protetto dalla master password: conservalo in un posto sicuro (NAS, chiavetta)':
    'Crée un fichier de sauvegarde protégé par le mot de passe principal : conservez-le en lieu sûr (NAS, clé USB)',
  'Elenco leggibile con le password in chiaro, per stamparlo o passare a un altro gestore.':
    "Liste lisible avec les mots de passe en clair, pour l'imprimer ou passer à un autre gestionnaire.",
  'Attenzione: il file non è cifrato. Chiede la master password e va cancellato appena non serve più.':
    "Attention : le fichier n'est pas chiffré. Il demande le mot de passe principal et doit être supprimé dès qu'il n'est plus utile.",
  'Importa e ripristina': 'Importer et restaurer',
  'Porta dentro ApexCore dati che hai già.':
    'Importez dans ApexCore des données que vous avez déjà.',
  'Da Chrome, Edge, Firefox, oppure dal nostro modello compilato.':
    'Depuis Chrome, Edge, Firefox, ou depuis notre modèle rempli.',
  'Porta nel vault le password salvate in Chrome, Edge o Firefox (file CSV), oppure un elenco compilato col nostro modello (CSV o Excel)':
    'Importe dans le coffre les mots de passe enregistrés dans Chrome, Edge ou Firefox (fichier CSV), ou une liste remplie avec notre modèle (CSV ou Excel)',
  'Ripristina da backup': 'Restaurer depuis une sauvegarde',
  'Unisci o sostituisci con un file .vpbackup. Il vault attuale resta intatto finché non confermi.':
    "Fusionnez ou remplacez avec un fichier .vpbackup. Le coffre actuel reste intact jusqu'à votre confirmation.",
  'Recupera le voci da un file .vpbackup: puoi unirle a quelle attuali o sostituire tutto':
    'Récupérez des entrées depuis un fichier .vpbackup : vous pouvez les fusionner avec les actuelles ou tout remplacer',
  Sicurezza: 'Sécurité',
  'Controlla la qualità delle tue password.': 'Vérifiez la qualité de vos mots de passe.',
  'Segnala password deboli, riutilizzate o vecchie. Solo segnalazione.':
    'Signale les mots de passe faibles, réutilisés ou anciens. Signalement uniquement.',
  'Controlla il vault e ti dice quali password sono deboli, riutilizzate o vecchie. Non cambia nulla da solo.':
    'Contrôle le coffre et vous indique quels mots de passe sont faibles, réutilisés ou anciens. Il ne modifie rien de lui-même.',
  Dati: 'Données',
  'Chiude questa finestra e torna all’elenco delle voci (scorciatoia: Esc)':
    'Ferme cette fenêtre et revient à la liste des entrées (raccourci : Échap)',
  'Torna al Vault': 'Retour au coffre',
  'Nasconde di nuovo il valore': 'Masque à nouveau la valeur',
  'Mostra il valore a schermo (resta visibile finché non lo nascondi)':
    "Affiche la valeur à l'écran (elle reste visible jusqu'à ce que vous la masquiez)",
  Nascondi: 'Masquer',
  Mostra: 'Afficher',
  'Copia negli appunti senza mostrarlo; verrà cancellato in automatico dopo pochi secondi':
    "Copie dans le presse-papiers sans l'afficher ; il sera effacé automatiquement après quelques secondes",
  'Aggiornata il {{v0}}': 'Mise à jour le {{v0}}',
  'Spostare nel cestino? Potrai recuperarla per 30 giorni.':
    'Déplacer vers la corbeille ? Vous pourrez la récupérer pendant 30 jours.',
  No: 'Non',
  'Sì, sposta': 'Oui, déplacer',
  'Trasforma questa voce in “Credenziali multiple” per aggiungere PIN, codice utente e codice seriale. I dati attuali restano.':
    'Transforme cette entrée en « Identifiants multiples » pour ajouter PIN, code utilisateur et code de série. Les données actuelles sont conservées.',
  'Converti in Credenziali multiple': 'Convertir en Identifiants multiples',
  'Sposta la voce nel Cestino: potrai recuperarla per 30 giorni':
    "Déplace l'entrée dans la Corbeille : vous pourrez la récupérer pendant 30 jours",
  Elimina: 'Supprimer',
  'Cambia i dati di questa voce': 'Modifie les données de cette entrée',
  'Nuova voce': 'Nouvelle entrée',
  'I campi con * sono obbligatori.': "Les champs marqués d'un * sont obligatoires.",
  'URL ipotizzato dal nome: controllalo prima di salvare.':
    "URL déduite du nom : vérifiez-la avant d'enregistrer.",
  'Compila almeno uno tra i campi riservati.': "Renseignez au moins l'un des champs confidentiels.",
  'Chiude il modulo senza salvare le modifiche':
    'Ferme le formulaire sans enregistrer les modifications',
  'Compila prima i campi obbligatori (contrassegnati con *)':
    "Renseignez d'abord les champs obligatoires (marqués d'un *)",
  'Salva la voce nel vault (cifrata)': "Enregistre l'entrée dans le coffre (chiffrée)",
  'Salvataggio…': 'Enregistrement…',
  Salva: 'Enregistrer',
  'Nessuna voce salvata. Aggiungi la prima!': 'Aucune entrée enregistrée. Ajoutez la première !',
  'Nessun risultato.': 'Aucun résultat.',
  'Siti salvati': 'Sites enregistrés',
  'Clic per vedere i dettagli, copiare username e password o modificare la voce':
    "Cliquez pour voir les détails, copier l'identifiant et le mot de passe ou modifier l'entrée",
  'Password copiata. Verrà cancellata dagli appunti tra {{clearsInSeconds}} secondi.':
    'Mot de passe copié. Il sera effacé du presse-papiers dans {{clearsInSeconds}} secondes.',
  'Generatore di password': 'Générateur de mots de passe',
  Generatore: 'Générateur',
  'Chiudi il generatore': 'Fermer le générateur',
  'Nasconde il pannello del generatore': 'Masque le panneau du générateur',
  'Tipo di generatore': 'Type de générateur',
  'Sequenza casuale di lettere, numeri e simboli: la più sicura, ma difficile da ricordare':
    'Séquence aléatoire de lettres, chiffres et symboles : la plus sûre, mais difficile à retenir',
  'Più parole italiane casuali: facile da ricordare e da digitare, ottima come master password':
    'Plusieurs mots italiens aléatoires : facile à retenir et à saisir, excellent comme mot de passe principal',
  'Password casuale': 'Mot de passe aléatoire',
  Passphrase: 'Phrase secrète',
  'Crea una nuova password casuale con le opzioni scelte sotto':
    'Crée un nouveau mot de passe aléatoire avec les options choisies ci-dessous',
  Genera: 'Générer',
  'Copia la password negli appunti (verrà cancellata in automatico)':
    'Copie le mot de passe dans le presse-papiers (il sera effacé automatiquement)',
  'Inserisce questa password nel modulo aperto (poi ricordati di salvare)':
    'Insère ce mot de passe dans le formulaire ouvert (pensez ensuite à enregistrer)',
  'Prima apri una voce in modifica o creane una nuova: poi potrai inserire qui la password':
    "Ouvrez d'abord une entrée en modification ou créez-en une nouvelle : vous pourrez ensuite insérer le mot de passe ici",
  'Usa questa': 'Utiliser celui-ci',
  'Lunghezza:': 'Longueur :',
  'Più è lunga, più è sicura. Per un account importante usa almeno 16 caratteri.':
    'Plus il est long, plus il est sûr. Pour un compte important, utilisez au moins 16 caractères.',
  'Trascina per scegliere la lunghezza': 'Faites glisser pour choisir la longueur',
  'Lunghezza (numero)': 'Longueur (nombre)',
  'Maiuscole (A-Z)': 'Majuscules (A-Z)',
  'Include lettere maiuscole': 'Inclut les lettres majuscules',
  'Minuscole (a-z)': 'Minuscules (a-z)',
  'Include lettere minuscole': 'Inclut les lettres minuscules',
  'Numeri (0-9)': 'Chiffres (0-9)',
  'Include cifre da 0 a 9': 'Inclut les chiffres de 0 à 9',
  'Simboli (!@#$…)': 'Symboles (!@#$…)',
  'Include simboli: rendono la password più robusta, ma alcuni siti non li accettano':
    'Inclut des symboles : ils renforcent le mot de passe, mais certains sites ne les acceptent pas',
  'Toglie i caratteri che si confondono a occhio (I, l, 1, |, O, 0, o): utile se devi ricopiare la password a mano':
    "Retire les caractères faciles à confondre à l'œil (I, l, 1, |, O, 0, o) : utile si vous devez recopier le mot de passe à la main",
  'Escludi caratteri ambigui (I l 1 | O 0 o)': 'Exclure les caractères ambigus (I l 1 | O 0 o)',
  'Icona (facoltativa)': 'Icône (facultative)',
  'Serve solo a riconoscere la voce a colpo d’occhio nell’elenco. Se non scegli nulla si usa l’iniziale del nome.':
    "Sert uniquement à reconnaître l'entrée d'un coup d'œil dans la liste. Si vous ne choisissez rien, l'initiale du nom est utilisée.",
  Icona: 'Icône',
  'Nessuna icona: nell’elenco compare la prima lettera del nome':
    'Aucune icône : la première lettre du nom apparaît dans la liste',
  Iniziale: 'Initiale',
  'Categoria: {{label}}': 'Catégorie : {{label}}',
  'Come vuoi chiamare la voce nell’elenco. Se vuoto si usa il sito dell’URL.':
    "Comment vous voulez appeler l'entrée dans la liste. Si vide, le site de l'URL est utilisé.",
  'Indirizzo del sito (facoltativo).': 'Adresse du site (facultatif).',
  'Nome utente o email (facoltativo).': 'Identifiant ou e-mail (facultatif).',
  'Obbligatoria: senza password la riga non viene importata.':
    "Obligatoire : une ligne sans mot de passe n'est pas importée.",
  'Testo libero (facoltativo).': 'Texte libre (facultatif).',
  'Modello salvato. Compilalo (una riga per voce) e importalo da qui.':
    "Modèle enregistré. Remplissez-le (une ligne par entrée) et importez-le d'ici.",
  'Modello aperto. Compilalo, salvalo (va bene anche come .xlsx) e poi importalo da qui. Il file temporaneo viene cancellato alla chiusura dell’app.':
    "Modèle ouvert. Remplissez-le, enregistrez-le (le .xlsx convient aussi) puis importez-le d'ici. Le fichier temporaire est supprimé à la fermeture de l'application.",
  'Apri il file a mano: {{path}}': 'Ouvrez le fichier manuellement : {{path}}',
  'Report salvato. Aprilo con Excel: ogni riga dice cosa correggere nel file originale.':
    "Rapport enregistré. Ouvrez-le avec Excel : chaque ligne indique quoi corriger dans le fichier d'origine.",
  'Importate {{imported}} voci.': '{{imported}} entrées importées.',
  'Salva un file con il numero di ogni riga non importata, il motivo e cosa correggere. Non contiene password né note.':
    'Enregistre un fichier avec le numéro de chaque ligne non importée, le motif et quoi corriger. Il ne contient ni mots de passe ni notes.',
  'Importazione completata': 'Importation terminée',
  '<strong>1</strong> voce importata nel vault.':
    '<strong>1</strong> entrée importée dans le coffre.',
  '<strong>{{n}}</strong> voci importate nel vault.':
    '<strong>{{n}}</strong> entrées importées dans le coffre.',
  '<strong>1</strong> riga non è stata importata ({{fix}} da correggere, {{dup}} già presenti). Scarica il report per sapere quali sono e perché, poi correggi il file originale e importalo di nuovo.':
    "<strong>1</strong> ligne n'a pas été importée ({{fix}} à corriger, {{dup}} déjà présentes). Téléchargez le rapport pour savoir lesquelles et pourquoi, puis corrigez le fichier d'origine et importez-le à nouveau.",
  '<strong>{{n}}</strong> righe non sono state importate ({{fix}} da correggere, {{dup}} già presenti). Scarica il report per sapere quali sono e perché, poi correggi il file originale e importalo di nuovo.':
    "<strong>{{n}}</strong> lignes n'ont pas été importées ({{fix}} à corriger, {{dup}} déjà présentes). Téléchargez le rapport pour savoir lesquelles et pourquoi, puis corrigez le fichier d'origine et importez-le à nouveau.",
  'Nessuna riga scartata.': 'Aucune ligne ignorée.',
  'Scarica il report degli errori': "Télécharger le rapport d'erreurs",
  'Importa il tuo file': 'Importez votre fichier',
  'Scegli il file esportato da Chrome, Edge o Firefox, oppure il modello compilato (CSV o Excel .xlsx). Prima di importare vedrai un riepilogo: nulla viene salvato finché non confermi.':
    "Choisissez le fichier exporté depuis Chrome, Edge ou Firefox, ou le modèle rempli (CSV ou Excel .xlsx). Avant d'importer, vous verrez un récapitulatif : rien n'est enregistré avant votre confirmation.",
  'Sceglie il file CSV o Excel da importare. Vedrai un riepilogo prima che venga salvato qualcosa.':
    'Choisit le fichier CSV ou Excel à importer. Vous verrez un récapitulatif avant tout enregistrement.',
  'Scegli file…': 'Choisir un fichier…',
  "Il file contiene le password in chiaro: dopo l'importazione eliminalo (anche dal Cestino) e, se possibile, svuota il cestino di Windows. Su un SSD l'eliminazione non è sicura al 100%.":
    "Le fichier contient les mots de passe en clair : après l'importation, supprimez-le (aussi de la Corbeille) et, si possible, videz la corbeille de Windows. Sur un SSD, la suppression n'est pas sûre à 100 %.",
  'Non hai ancora un file? Scarica il modello': 'Pas encore de fichier ? Téléchargez le modèle',
  'Una riga per ogni voce, sotto l’intestazione. Apri il file con Excel o il Blocco note.':
    "Une ligne par entrée, sous l'en-tête. Ouvrez le fichier avec Excel ou le Bloc-notes.",
  '<strong>Password</strong> è obbligatoria: le righe senza password vengono saltate.':
    '<strong>Mot de passe</strong> est obligatoire : les lignes sans mot de passe sont ignorées.',
  'Se lasci vuoto <strong>Nome</strong>, si usa il sito ricavato dall’URL.':
    "Si vous laissez <strong>Nom</strong> vide, le site tiré de l'URL est utilisé.",
  'La riga <strong>ESEMPIO</strong> e le righe che iniziano con <code>#</code> (istruzioni) vengono ignorate.':
    'La ligne <strong>EXEMPLE</strong> et les lignes commençant par <code>#</code> (instructions) sont ignorées.',
  'Apre subito il modello come file Excel (.xlsx), con le colonne già separate, senza scegliere dove salvarlo. Il file temporaneo si cancella alla chiusura dell’app.':
    "Ouvre aussitôt le modèle comme fichier Excel (.xlsx), colonnes déjà séparées, sans choisir où l'enregistrer. Le fichier temporaire est supprimé à la fermeture de l'application.",
  'Apri modello con Excel': 'Ouvrir le modèle avec Excel',
  'Salva sul PC un file CSV già pronto, con istruzioni e una riga di esempio, da compilare e poi importare':
    "Enregistre sur le PC un fichier CSV prêt à l'emploi, avec instructions et une ligne d'exemple, à remplir puis importer",
  'Scarica modello CSV': 'Télécharger le modèle CSV',
  '<strong>{{file}}</strong>: {{n}} righe lette.': '<strong>{{file}}</strong> : {{n}} lignes lues.',
  '<strong>{{n}}</strong> da importare': '<strong>{{n}}</strong> à importer',
  '{{duplicates}} già presenti (stesso sito, username e password): saltate':
    '{{duplicates}} déjà présentes (même site, identifiant et mot de passe) : ignorées',
  '{{length}} non importabili': '{{length}} non importables',
  'Righe non importabili': 'Lignes non importables',
  'riga {{line}}: {{reason}}': 'ligne {{line}} : {{reason}}',
  "Il numero di riga è quello del file (in Excel, il numero a sinistra). Scarica il report per avere l'elenco completo con cosa correggere.":
    'Le numéro de ligne est celui du fichier (dans Excel, le numéro à gauche). Téléchargez le rapport pour avoir la liste complète avec quoi corriger.',
  'Importa come': 'Importer comme',
  'Ogni riga diventa un normale accesso a un sito: username e password':
    'Chaque ligne devient une connexion normale à un site : identifiant et mot de passe',
  'Ogni riga diventa una voce “Credenziali multiple”: poi potrai aggiungere PIN, codice utente e codice seriale':
    'Chaque ligne devient une entrée « Identifiants multiples » : vous pourrez ensuite ajouter PIN, code utilisateur et code de série',
  'Credenziali multiple (PIN e codici si aggiungono dopo)':
    "Identifiants multiples (PIN et codes s'ajoutent ensuite)",
  'Importa 1 voce': 'Importer 1 entrée',
  'Importa {{n}} voci': 'Importer {{n}} entrées',
  'Voci senza URL ({{length}})': 'Entrées sans URL ({{length}})',
  "Per {{length}} voci l'elenco locale propone un sito: controlla e spunta quelle giuste. ":
    'Pour {{length}} entrées, la liste locale propose un site : vérifiez et cochez les bonnes. ',
  'Nessuna voce coincide con l’elenco locale. ': 'Aucune entrée ne correspond à la liste locale. ',
  "Per le altre apri la voce per scrivere l'URL, oppure cerca il sito sul web.":
    "Pour les autres, ouvrez l'entrée pour saisir l'URL, ou cherchez le site sur le web.",
  'nessuna proposta': 'aucune proposition',
  'Apre la voce per scrivere l’indirizzo a mano':
    "Ouvre l'entrée pour saisir l'adresse manuellement",
  Apri: 'Ouvrir',
  'Apre il browser con una ricerca del nome, per trovare l’indirizzo':
    "Ouvre le navigateur avec une recherche du nom, pour trouver l'adresse",
  'Cerca sul Web': 'Rechercher sur le web',
  'Scrive nelle voci spuntate l’indirizzo proposto':
    "Écrit l'adresse proposée dans les entrées cochées",
  'Applica 1 proposta': 'Appliquer 1 proposition',
  'Applica {{n}} proposte': 'Appliquer {{n}} propositions',
  'Apre il browser con una ricerca del nome, per trovare l’indirizzo giusto':
    'Ouvre le navigateur avec une recherche du nom, pour trouver la bonne adresse',
  "Non è nell'elenco locale: apre il browser con una ricerca del nome.":
    'Pas dans la liste locale : ouvre le navigateur avec une recherche du nom.',
  'Trattino  -': 'Tiret  -',
  Spazio: 'Espace',
  'Punto  .': 'Point  .',
  'Sottolineato  _': 'Tiret bas  _',
  Nessuno: 'Aucun',
  'Passphrase copiata. Verrà cancellata dagli appunti tra {{clearsInSeconds}} secondi.':
    'Phrase copiée. Elle sera effacée du presse-papiers dans {{clearsInSeconds}} secondes.',
  'Passphrase corta ({{v0}} bit): aggiungi parole.':
    'Phrase courte ({{v0}} bits) : ajoutez des mots.',
  'Crea una nuova frase con parole italiane scelte a caso':
    'Crée une nouvelle phrase avec des mots italiens choisis au hasard',
  'Copia la frase negli appunti (verrà cancellata in automatico)':
    'Copie la phrase dans le presse-papiers (elle sera effacée automatiquement)',
  'Inserisce questa frase nel modulo aperto (poi ricordati di salvare)':
    'Insère cette phrase dans le formulaire ouvert (pensez ensuite à enregistrer)',
  'Prima apri una voce in modifica o creane una nuova: poi potrai inserire qui la frase':
    "Ouvrez d'abord une entrée en modification ou créez-en une nouvelle : vous pourrez ensuite insérer la phrase ici",
  'Parole:': 'Mots :',
  'Ogni parola aggiunge sicurezza. Con 6 o più parole la frase è molto robusta.':
    'Chaque mot ajoute de la sécurité. Avec 6 mots ou plus, la phrase est très robuste.',
  Separatore: 'Séparateur',
  'Il simbolo messo tra una parola e la successiva (o nessuno).':
    'Le symbole placé entre un mot et le suivant (ou aucun).',
  'Scrive in maiuscolo la prima lettera di ogni parola: alcuni siti richiedono almeno una maiuscola':
    'Met en majuscule la première lettre de chaque mot : certains sites exigent au moins une majuscule',
  'Iniziali maiuscole': 'Initiales en majuscule',
  'Aggiunge due cifre in fondo: alcuni siti richiedono almeno un numero':
    'Ajoute deux chiffres à la fin : certains sites exigent au moins un chiffre',
  'Numero finale di due cifre': 'Nombre final de deux chiffres',
  '{{length}} parole italiane: ogni parola vale 11 bit. Consigliate almeno 6 parole.':
    '{{length}} mots italiens : chaque mot vaut 11 bits. Au moins 6 mots sont recommandés.',
  'Nasconde di nuovo il testo': 'Masque à nouveau le texte',
  'Mostra il testo digitato (attenzione a chi guarda lo schermo)':
    "Affiche le texte saisi (attention à qui regarde l'écran)",
  'Ripristino completato: {{added}} voci aggiunte, {{updated}} aggiornate.':
    'Restauration terminée : {{added}} entrées ajoutées, {{updated}} mises à jour.',
  'Vault sostituito con il backup ({{total}} voci). Copia del vault precedente conservata accanto a vault.enc.':
    'Coffre remplacé par la sauvegarde ({{total}} entrées). Une copie du coffre précédent est conservée à côté de vault.enc.',
  'Scegli un file .vpbackup. Fino alla tua conferma finale il vault attuale non viene modificato.':
    "Choisissez un fichier .vpbackup. Le coffre actuel n'est pas modifié avant votre confirmation finale.",
  'File:': 'Fichier :',
  'Password del backup': 'Mot de passe de la sauvegarde',
  'La master password che avevi quando hai creato il backup (può essere diversa da quella di adesso).':
    "Le mot de passe principal que vous aviez lors de la création de la sauvegarde (il peut différer de l'actuel).",
  'È la master password in uso quando è stato creato il backup (può essere diversa da quella attuale).':
    "C'est le mot de passe principal utilisé lors de la création de la sauvegarde (il peut différer de l'actuel).",
  'Altro file…': 'Autre fichier…',
  'Verifica in corso…': 'Vérification en cours…',
  'Apri backup': 'Ouvrir la sauvegarde',
  'Backup del': 'Sauvegarde du',
  voci: 'entrées',
  ' (+ {{trashed}} nel cestino)': ' (+ {{trashed}} dans la corbeille)',
  'Come ripristinare': 'Comment restaurer',
  'Sicuro: aggiunge le voci mancanti e tiene la copia più recente. Non toglie niente.':
    'Sûr : ajoute les entrées manquantes et garde la copie la plus récente. Ne supprime rien.',
  '<strong>Unisci</strong> (consigliato): aggiunge {{added}} voci mancanti e aggiorna {{updated}} con la copia più recente; non elimina nulla.':
    '<strong>Fusionner</strong> (recommandé) : ajoute {{added}} entrées manquantes et met à jour {{updated}} avec la copie la plus récente ; ne supprime rien.',
  'Attenzione: il vault diventa identico al backup. Le voci create dopo il backup andrebbero perse (resta una copia del file attuale).':
    'Attention : le coffre devient identique à la sauvegarde. Les entrées créées après la sauvegarde seraient perdues (une copie du fichier actuel est conservée).',
  '<strong>Sostituisci tutto</strong>: il vault diventa identico al backup. Le voci attuali non presenti nel backup vanno perse (una copia del file attuale viene conservata).':
    '<strong>Tout remplacer</strong> : le coffre devient identique à la sauvegarde. Les entrées actuelles absentes de la sauvegarde sont perdues (une copie du fichier actuel est conservée).',
  'Sostituisci il vault': 'Remplacer le coffre',
  'Unisci al vault': 'Fusionner avec le coffre',
  'Oltre alla master password, il vault chiede la verifica del dispositivo (Windows Hello: volto, impronta o PIN).':
    "En plus du mot de passe principal, le coffre demande la vérification de l'appareil (Windows Hello : visage, empreinte ou PIN).",
  'Il vault è protetto solo dalla master password.':
    'Le coffre est protégé uniquement par le mot de passe principal.',
  '30 secondi': '30 secondes',
  '1 minuto': '1 minute',
  '2 minuti': '2 minutes',
  '5 minuti': '5 minutes',
  'Mai (solo blocco manuale)': 'Jamais (verrouillage manuel uniquement)',
  'Cartella dei backup: Download di Windows.':
    'Dossier de sauvegarde : Téléchargements de Windows.',
  'Cartella predefinita per i backup salvata.': 'Dossier de sauvegarde par défaut enregistré.',
  'Blocco automatico disattivato.': 'Verrouillage automatique désactivé.',
  'Blocco automatico dopo {{time}}.': 'Verrouillage automatique après {{time}}.',
  Impostazioni: 'Paramètres',
  'Sicurezza e promemoria. Le modifiche valgono dopo aver premuto Salva.':
    "Sécurité et rappels. Les modifications s'appliquent après avoir appuyé sur Enregistrer.",
  Lingua: 'Langue',
  'La lingua dell’interfaccia. “Automatica” segue la lingua di Windows.':
    "La langue de l'interface. « Automatique » suit la langue de Windows.",
  'Automatica (lingua di Windows)': 'Automatique (langue de Windows)',
  'Blocco automatico dopo inattività': 'Verrouillage automatique après inactivité',
  'Se non tocchi mouse o tastiera per questo tempo, il vault si blocca da solo e per rientrare serve di nuovo la master password.':
    'Si vous ne touchez ni la souris ni le clavier pendant ce temps, le coffre se verrouille tout seul et le mot de passe principal est de nouveau nécessaire pour y accéder.',
  'Quando riduci la finestra a icona il vault si blocca subito, senza aspettare il tempo di inattività':
    "Quand vous réduisez la fenêtre, le coffre se verrouille immédiatement, sans attendre le délai d'inactivité",
  'Blocca immediatamente alla minimizzazione': 'Verrouiller immédiatement à la réduction',
  'Avvisa delle scadenze con anticipo di (giorni)':
    "Prévenir des expirations à l'avance de (jours)",
  'Per le voci con una data di scadenza (carte, chiavi, firme digitali) compare un promemoria in cima all’elenco con questo anticipo.':
    "Pour les entrées avec une date d'expiration (cartes, clés, signatures numériques), un rappel apparaît en haut de la liste avec cette avance.",
  'Cartella predefinita per i backup': 'Dossier par défaut des sauvegardes',
  'Quando esporti un backup, la finestra di salvataggio si apre direttamente qui, con il nome del file già pronto. Se non scegli nulla si usa la cartella Download di Windows.':
    "Quand vous exportez une sauvegarde, la fenêtre d'enregistrement s'ouvre directement ici, avec le nom du fichier déjà prêt. Si vous ne choisissez rien, le dossier Téléchargements de Windows est utilisé.",
  'Download di Windows (predefinita)': 'Téléchargements de Windows (par défaut)',
  'Scegli la cartella (anche su un altro disco o sul NAS) in cui salvare di solito i backup':
    'Choisissez le dossier (aussi sur un autre disque ou sur le NAS) où enregistrer habituellement les sauvegardes',
  'Scegli…': 'Choisir…',
  'Torna alla cartella Download di Windows': 'Revenir au dossier Téléchargements de Windows',
  Predefinita: 'Par défaut',
  'Il timer di inattività continua anche con la finestra minimizzata (predefinito 5 minuti). Il vault si blocca anche quando blocchi Windows o il PC va in sospensione. Al blocco vengono azzerate le chiavi e svuotati gli appunti.':
    "Le minuteur d'inactivité continue même fenêtre réduite (5 minutes par défaut). Le coffre se verrouille aussi quand vous verrouillez Windows ou que le PC se met en veille. Au verrouillage, les clés sont effacées et le presse-papiers vidé.",
  'Chiude le impostazioni senza salvare': 'Ferme les paramètres sans enregistrer',
  'Applica e salva le impostazioni': 'Applique et enregistre les paramètres',
  'Scorciatoia per bloccare subito (valida in tutto Windows)':
    'Raccourci pour verrouiller immédiatement (valable dans tout Windows)',
  'Clicca il campo e premi la combinazione di tasti che vuoi (es. Ctrl+Alt+L). Con Canc o Backspace la disattivi. Funziona anche se la finestra non è in primo piano.':
    "Cliquez dans le champ et appuyez sur la combinaison de touches souhaitée (ex. Ctrl+Alt+L). Avec Suppr ou Retour arrière, vous la désactivez. Elle fonctionne même si la fenêtre n'est pas au premier plan.",
  'Premi la combinazione…': 'Appuyez sur la combinaison…',
  Disattivata: 'Désactivé',
  'Scorciatoia disattivata.': 'Raccourci désactivé.',
  'Serve almeno Ctrl, Alt o Win più una lettera, una cifra o un tasto F.':
    'Il faut au moins Ctrl, Alt ou Win plus une lettre, un chiffre ou une touche F.',
  'Ripristina la scorciatoia consigliata': 'Rétablit le raccourci recommandé',
  'Nessuna scorciatoia: il blocco resta possibile con il pulsante “Blocca ora”':
    'Aucun raccourci : vous pouvez toujours verrouiller avec le bouton « Verrouiller maintenant »',
  Disattiva: 'Désactiver',
  'Stima di quanto è difficile indovinare la password. Più bit = più sicura. Puntare almeno a “Buona”.':
    'Estimation de la difficulté à deviner le mot de passe. Plus de bits = plus sûr. Visez au moins « Bon ».',
  'Robustezza: —': 'Robustesse : —',
  'Robustezza: {{label}} (~{{bits}} bit di entropia)':
    "Robustesse : {{label}} (~{{bits}} bits d'entropie)",
  'Esce dal Cestino e torna all’elenco delle voci':
    'Quitte la Corbeille et revient à la liste des entrées',
  'Le voci eliminate restano qui 30 giorni: puoi ripristinarle, poi spariscono per sempre':
    'Les entrées supprimées restent ici 30 jours : vous pouvez les restaurer, puis elles disparaissent définitivement',
  Cestino: 'Corbeille',
  'Annulla: il Cestino resta com’è': 'Annuler : la Corbeille reste telle quelle',
  'Elimina per sempre tutte le voci del Cestino. Non si può annullare.':
    'Supprime définitivement toutes les entrées de la Corbeille. Cette action est irréversible.',
  'Elimina tutto': 'Tout supprimer',
  'Elimina definitivamente tutte le voci del Cestino (ti chiederà conferma)':
    'Supprime définitivement toutes les entrées de la Corbeille (une confirmation sera demandée)',
  Svuota: 'Vider',
  'Il cestino è vuoto. Le voci eliminate restano qui 30 giorni.':
    'La corbeille est vide. Les entrées supprimées restent ici 30 jours.',
  'eliminata definitivamente tra 1 giorno': 'supprimée définitivement dans 1 jour',
  'eliminata definitivamente tra {{n}} giorni': 'supprimée définitivement dans {{n}} jours',
  'Conferma: elimina per sempre questa voce': 'Confirmer : supprimer cette entrée définitivement',
  'Rimette la voce nell’elenco, com’era prima': "Remet l'entrée dans la liste, comme avant",
  Ripristina: 'Restaurer',
  'Elimina questa voce per sempre, senza aspettare i 30 giorni (ti chiederà conferma)':
    'Supprime cette entrée définitivement, sans attendre les 30 jours (une confirmation sera demandée)',
  'Elimina definitivamente {{name}}': 'Supprimer définitivement {{name}}',
  "Errore di comunicazione con l'app.": "Erreur de communication avec l'application.",
  'Copia non riuscita: seleziona la chiave con il mouse e usa Ctrl+C.':
    'Échec de la copie : sélectionnez la clé avec la souris et utilisez Ctrl+C.',
  'Salva la tua recovery key': 'Enregistrez votre clé de récupération',
  'Serve se il secondo fattore (volto, impronta o PIN del PC) non sarà più disponibile, ad esempio dopo un cambio di PC. <strong>Non verrà mostrata di nuovo.</strong> Conservala fuori dal PC (carta, NAS, altro backup sicuro). Chi ha la recovery key <em>e</em> la master password può aprire il vault.':
    "Elle est nécessaire si le second facteur (visage, empreinte ou PIN du PC) n'est plus disponible, par exemple après un changement de PC. <strong>Elle ne sera plus affichée.</strong> Conservez-la hors du PC (papier, NAS, autre sauvegarde sûre). Quiconque possède la clé de récupération <em>et</em> le mot de passe principal peut ouvrir le coffre.",
  'Copia la chiave negli appunti (si cancellano dopo 30 secondi): incollala subito dove la conservi':
    "Copie la clé dans le presse-papiers (effacé après 30 secondes) : collez-la aussitôt à l'endroit où vous la conservez",
  'Copiata ✓': 'Copiée ✓',
  'Ho salvato la recovery key in un posto sicuro':
    "J'ai conservé la clé de récupération en lieu sûr",
  'Torna alla scelta della master password': 'Revenir au choix du mot de passe principal',
  Indietro: 'Retour',
  'Completa la creazione del vault': 'Termine la création du coffre',
  'Spunta prima la casella: hai salvato la recovery key?':
    "Cochez d'abord la case : avez-vous conservé la clé de récupération ?",
  Continua: 'Continuer',
  'Benvenuto in ApexCore Password Manager': 'Bienvenue dans ApexCore Password Manager',
  "Scegli la <strong>master password</strong>: è l'unica che dovrai ricordare e <strong>non può essere recuperata</strong> se la dimentichi. Meglio una frase lunga (almeno {{MIN_LENGTH}} caratteri).":
    "Choisissez le <strong>mot de passe principal</strong> : c'est le seul à retenir et <strong>il ne peut pas être récupéré</strong> si vous l'oubliez. Une longue phrase est préférable (au moins {{MIN_LENGTH}} caractères).",
  'Master password': 'Mot de passe principal',
  'Una frase lunga è meglio di una parola complicata: almeno 12 caratteri. Non può essere recuperata se la dimentichi.':
    "Une longue phrase vaut mieux qu'un mot compliqué : au moins 12 caractères. Elle ne peut pas être récupérée si vous l'oubliez.",
  'Ripeti la master password': 'Répétez le mot de passe principal',
  'Riscrivila per essere sicuro di non aver sbagliato a digitare.':
    'Saisissez-la à nouveau pour être sûr de ne pas vous être trompé.',
  'Le due password non coincidono.': 'Les deux mots de passe ne correspondent pas.',
  'Crea il vault cifrato con questa master password':
    'Crée le coffre chiffré avec ce mot de passe principal',
  'Servono almeno 12 caratteri e le due password devono coincidere':
    'Il faut au moins 12 caractères et les deux mots de passe doivent correspondre',
  'Creazione in corso…': 'Création en cours…',
  'Crea il vault': 'Créer le coffre',
  Bentornato: 'Bon retour',
  'Inserisci la master password per aprire il tuo vault.':
    'Saisissez le mot de passe principal pour ouvrir votre coffre.',
  'Passaggi di sblocco': 'Étapes de déverrouillage',
  '1 · Master password': '1 · Mot de passe principal',
  '2 · Verifica del dispositivo': "2 · Vérification de l'appareil",
  'L’unica password da ricordare: apre tutto il vault. Se la dimentichi non si può recuperare.':
    "Le seul mot de passe à retenir : il ouvre tout le coffre. Si vous l'oubliez, il ne peut pas être récupéré.",
  'Il codice di emergenza che ti è stato mostrato alla creazione del vault: serve se il secondo fattore (Windows Hello) non è più disponibile.':
    "Le code de secours qui vous a été montré à la création du coffre : nécessaire si le second facteur (Windows Hello) n'est plus disponible.",
  'XXXX-XXXX-…': 'XXXX-XXXX-…',
  'Apre il vault dopo aver verificato la master password':
    'Ouvre le coffre après vérification du mot de passe principal',
  Sblocca: 'Déverrouiller',
  'Sblocca con il codice di emergenza, se il secondo fattore non funziona':
    'Déverrouille avec le code de secours, si le second facteur ne fonctionne pas',
  'Torna allo sblocco normale': 'Revenir au déverrouillage normal',
  'Usa la recovery key': 'Utiliser la clé de récupération',
  'Voce salvata.': 'Entrée enregistrée.',
  'Voce spostata nel cestino (recuperabile per 30 giorni).':
    'Entrée déplacée vers la corbeille (récupérable pendant 30 jours).',
  'Voce ripristinata.': 'Entrée restaurée.',
  'Voce eliminata definitivamente.': 'Entrée supprimée définitivement.',
  'Cestino svuotato.': 'Corbeille vidée.',
  'Convertita in Credenziali multiple: ora puoi aggiungere PIN e codici.':
    'Convertie en Identifiants multiples : vous pouvez maintenant ajouter PIN et codes.',
  '{{label}} copiato. Verrà cancellato dagli appunti tra {{clearsInSeconds}} secondi.':
    '{{label}} copié. Il sera effacé du presse-papiers dans {{clearsInSeconds}} secondes.',
  'Tornare alla lista? Le modifiche non salvate andranno perse.':
    'Revenir à la liste ? Les modifications non enregistrées seront perdues.',
  'Torna alla lista principale delle voci, da qualsiasi schermata':
    "Revient à la liste principale des entrées, depuis n'importe quel écran",
  Home: 'Accueil',
  'Apre o chiude il pannello per creare password casuali o frasi di accesso sicure':
    'Ouvre ou ferme le panneau pour créer des mots de passe aléatoires ou des phrases secrètes sûres',
  'Esporta e importa i dati, backup e ripristino, controllo delle password':
    'Exporter et importer des données, sauvegarde et restauration, contrôle des mots de passe',
  'Le voci eliminate restano nel Cestino per 30 giorni: da qui puoi ripristinarle':
    "Les entrées supprimées restent 30 jours dans la Corbeille : vous pouvez les restaurer d'ici",
  'Blocco automatico, scorciatoia di blocco e avvisi di scadenza':
    "Verrouillage automatique, raccourci de verrouillage et avertissements d'expiration",
  'Chiude subito il vault: per rientrare serve la master password':
    'Ferme le coffre immédiatement : le mot de passe principal est nécessaire pour y revenir',
  'Blocca ora': 'Verrouiller maintenant',
  'Scorciatoia di blocco non attiva.': 'Raccourci de verrouillage inactif.',
  'Cambia scorciatoia…': 'Changer de raccourci…',
  'C’è <strong>1</strong> sito senza URL.': 'Il y a <strong>1</strong> site sans URL.',
  'Ci sono <strong>{{n}}</strong> siti senza URL.': 'Il y a <strong>{{n}}</strong> sites sans URL.',
  'Risolvi…': 'Résoudre…',
  'Scadenze da controllare': 'Expirations à vérifier',
  'Scadenze in arrivo': 'Expirations à venir',
  'scaduta da 1 giorno': 'expirée depuis 1 jour',
  'scaduta da {{n}} giorni': 'expirée depuis {{n}} jours',
  'scade oggi': "expire aujourd'hui",
  'scade tra 1 giorno': 'expire dans 1 jour',
  'scade tra {{n}} giorni': 'expire dans {{n}} jours',
  'Cerca per nome, username, URL…': 'Rechercher par nom, identifiant, URL…',
  Cerca: 'Rechercher',
  'Scrivi per filtrare subito l’elenco. Le password non vengono mai cercate.':
    'Saisissez pour filtrer aussitôt la liste. Les mots de passe ne sont jamais recherchés.',
  'Crea una nuova voce: scegli prima di che tipo (sito, PIN, nota sicura…)':
    "Crée une nouvelle entrée : choisissez d'abord son type (site, PIN, note sécurisée…)",
  Nuova: 'Nouvelle',
  'Filtra per tipo': 'Filtrer par type',
  'Mostra voci di ogni tipo': 'Affiche les entrées de tous les types',
  'Solo: {{label}}. {{hint}}': 'Seulement : {{label}}. {{hint}}',
  Tutti: 'Toutes',
  'Il tuo vault è al sicuro': 'Votre coffre est en sécurité',
  'Non hai ancora salvato nulla: crea la tua prima voce.':
    "Vous n'avez encore rien enregistré : créez votre première entrée.",
  '1 voce salvata. Seleziona una voce a sinistra oppure creane una nuova.':
    '1 entrée enregistrée. Sélectionnez une entrée à gauche ou créez-en une nouvelle.',
  '{{n}} voci salvate. Seleziona una voce a sinistra oppure creane una nuova.':
    '{{n}} entrées enregistrées. Sélectionnez une entrée à gauche ou créez-en une nouvelle.',
  'Che cosa vuoi salvare?': 'Que voulez-vous enregistrer ?',
  'Scegli il tipo di voce: cambia i campi che ti vengono chiesti.':
    "Choisissez le type d'entrée : cela change les champs demandés.",
  'Torna indietro senza creare nulla': 'Revenir en arrière sans rien créer',
  'Password inserita nel modulo (non ancora salvata).':
    'Mot de passe inséré dans le formulaire (pas encore enregistré).',
  'URL aggiunto a 1 voce.': 'URL ajoutée à 1 entrée.',
  'URL aggiunto a {{n}} voci.': 'URL ajoutée à {{n}} entrées.',
  'dati non validi': 'données non valides',
  'La nuova master password deve essere diversa da quella attuale.':
    "Le nouveau mot de passe principal doit être différent de l'actuel.",
  'Master password cambiata. I tuoi dati e la recovery key restano validi.':
    'Mot de passe principal modifié. Vos données et la clé de récupération restent valides.',
  'Cambia la master password': 'Changer le mot de passe principal',
  'Serve la password attuale. I dati e la recovery key restano validi; i vecchi backup richiedono comunque la password con cui sono stati creati.':
    'Le mot de passe actuel est requis. Vos données et la clé de récupération restent valides ; les anciennes sauvegardes nécessitent toujours le mot de passe avec lequel elles ont été créées.',
  'Master password attuale': 'Mot de passe principal actuel',
  'La password con cui apri il vault adesso.':
    'Le mot de passe avec lequel vous ouvrez le coffre actuellement.',
  'Nuova master password': 'Nouveau mot de passe principal',
  'Ripeti la nuova master password': 'Répétez le nouveau mot de passe principal',
  'Cambia password': 'Changer le mot de passe',
  'Cambia la password con cui apri il vault. Serve quella attuale; i dati restano intatti.':
    'Change le mot de passe avec lequel vous ouvrez le coffre. Le mot de passe actuel est requis ; vos données restent intactes.',
  'Apre la finestra per scegliere una nuova master password':
    'Ouvre la fenêtre pour choisir un nouveau mot de passe principal',
  'Cambia master password…': 'Changer le mot de passe principal…',
  'Master password attuale errata: non è stato cambiato nulla.':
    "Le mot de passe principal actuel est incorrect : rien n'a été modifié.",
  'Le modifiche si salvano da sole, appena le fai.':
    "Les modifications s'enregistrent automatiquement, dès que vous les faites.",
  Generale: 'Général',
  'Lingua e scorciatoia da tastiera.': 'Langue et raccourci clavier.',
  'Come e quando il vault si chiude.': 'Comment et quand le coffre se verrouille.',
  'Backup e scadenze': 'Sauvegardes et expirations',
  'Dove salvare i backup e quando avvisarti delle scadenze.':
    'Où enregistrer les sauvegardes et quand vous prévenir des expirations.',
  'Salvato ✓': 'Enregistré ✓',
  'I giorni di preavviso devono essere un numero intero tra {{min}} e {{max}}.':
    'Les jours de préavis doivent être un nombre entier entre {{min}} et {{max}}.',
  'La nuova master password deve avere almeno 12 caratteri.':
    'Le nouveau mot de passe principal doit comporter au moins 12 caractères.',
  'Cerca…': 'Rechercher…',
  'Cerca in': 'Rechercher dans',
  'Tutti i campi': 'Tous les champs',
  'Solo Nome': 'Nom uniquement',
  'Solo Username': 'Identifiant uniquement',
  'Solo URL': 'URL uniquement',
  'Scegli in quale campo cercare: per esempio “Solo Nome” ignora gli indirizzi e-mail negli username.':
    'Choisissez le champ où chercher : par exemple « Nom uniquement » ignore les adresses e-mail dans les identifiants.',
  'Trascina per cambiare la larghezza della lista':
    'Faites glisser pour changer la largeur de la liste',
  'Trascina per allargare o restringere la lista (doppio clic: larghezza standard)':
    'Faites glisser pour élargir ou réduire la liste (double-clic : largeur standard)',
  'Aggiornamento disponibile': 'Mise à jour disponible',
  'È disponibile una nuova versione di ApexCore. Vuoi riavviare per installarla?':
    'Une nouvelle version d’ApexCore est disponible. Voulez-vous redémarrer pour l’installer ?',
  'Versione {{version}}. Il vault verrà bloccato e riaperto con la master password.':
    'Version {{version}}. Le coffre sera verrouillé puis rouvert avec le mot de passe principal.',
  'Riavvia e installa': 'Redémarrer et installer',
  'Più tardi': 'Plus tard',
  'Versione {{version}} · test aggiornamento': 'Version {{version}} · test de mise à jour',
};
