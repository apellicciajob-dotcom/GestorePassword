/**
 * Lettura dei CSV di password esportati da Chrome, Edge e Firefox (e del modello dell'app).
 * Puro: nessun I/O. Gestisce virgolette, a capo dentro i campi, BOM, separatori , ; e tabulazione.
 *
 *  Chrome/Edge: name,url,username,password,note
 *  Firefox:     url,username,password,httpRealm,formActionOrigin,guid,timeCreated,timeLastUsed,timePasswordChanged
 *  Modello:     Nome,URL,Username,Password,Note
 */

import { tr } from './i18n';

export interface CsvRow {
  /** Numero di riga nel file (1 = intestazione). */
  line: number;
  cells: string[];
}

export function parseCsv(input: string): CsvRow[] {
  let text = input.replace(new RegExp(`^${BOM}+`), '');
  text = text.replace(/\r\n?/g, '\n');
  // Il separatore si sceglie sull'intestazione: le righe di commento iniziali (# ...) non contano.
  const firstLine = text.split('\n').find((l) => l.trim() !== '' && !/^"?#/.test(l)) ?? '';
  const delimiter = ([',', ';', '\t'] as const)
    .map((d) => ({ d, n: countOutsideQuotes(firstLine, d) }))
    .sort((a, b) => b.n - a.n)[0]!.d;

  const rows: CsvRow[] = [];
  let cells: string[] = [];
  let cell = '';
  let inQuotes = false;
  let line = 1;
  let rowLine = 1;
  let quotedCell = false;
  const endCell = () => {
    cells.push(cell);
    cell = '';
    quotedCell = false;
  };
  const endRow = () => {
    endCell();
    if (!(cells.length === 1 && cells[0] === '' && !quotedCell))
      rows.push({ line: rowLine, cells });
    cells = [];
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else inQuotes = false;
      } else {
        if (c === '\n') line++;
        cell += c;
      }
    } else if (c === '"' && cell === '') {
      inQuotes = true;
      quotedCell = true;
    } else if (c === delimiter) endCell();
    else if (c === '\n') {
      endRow();
      line++;
      rowLine = line;
    } else cell += c;
  }
  if (cell !== '' || cells.length > 0) endRow();
  return rows;
}

function countOutsideQuotes(s: string, d: string): number {
  let q = false;
  let n = 0;
  for (const c of s) {
    if (c === '"') q = !q;
    else if (c === d && !q) n++;
  }
  return n;
}

const fold = (t: string) =>
  t
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');

const ALIASES: Record<'name' | 'url' | 'username' | 'password' | 'note' | 'changed', string[]> = {
  name: [
    'name',
    'nome',
    'title',
    'titolo',
    'site',
    'sito',
    'account',
    'nombre',
    'nom',
    'titulo',
    'titre',
    'titel',
  ],
  url: [
    'url',
    'website',
    'sitoweb',
    'loginuri',
    'indirizzo',
    'web',
    'direccion',
    'adresse',
    'sitioweb',
  ],
  username: [
    'username',
    'login',
    'loginusername',
    'utente',
    'user',
    'nomeutente',
    'email',
    'usuario',
    'nombredeusuario',
    'nomdutilisateur',
    'identifiant',
    'benutzername',
    'benutzer',
  ],
  password: [
    'password',
    'loginpassword',
    'pass',
    'contrasena',
    'motdepasse',
    'passwort',
    'kennwort',
  ],
  note: [
    'note',
    'notes',
    'nota',
    'extra',
    'comment',
    'comments',
    'commenti',
    'notas',
    'notizen',
    'commentaire',
    'comentarios',
    'kommentar',
  ],
  changed: ['timepasswordchanged'],
};

export interface CsvRecord {
  line: number;
  name: string;
  url: string;
  username: string;
  password: string;
  note: string;
  /** Data dell'ultimo cambio password (ms), se il file la riporta (Firefox). */
  passwordChangedAt?: number;
}
export interface CsvReject {
  line: number;
  reason: string;
}
/** Dati NON sensibili di una riga scartata (mai password né note): servono al report degli errori. */
export interface CsvRowInfo {
  name: string;
  url: string;
  username: string;
}
export interface CsvParseResult {
  records: CsvRecord[];
  rejected: CsvReject[];
  /** Per ogni riga scartata (chiave = numero di riga), nome, URL e username letti dal file. */
  rejectedRows: Record<number, CsvRowInfo>;
  /** Presente se il file non è nel formato atteso (nessuna riga importabile). */
  formatError?: string;
}

/** Marcatori della riga di esempio del modello (in tutte le lingue): la riga non va importata. */
export const TEMPLATE_EXAMPLE_PREFIXES = [
  'ESEMPIO',
  'EXAMPLE',
  'EJEMPLO',
  'EXEMPLE',
  'BEISPIEL',
] as const;

const BOM = String.fromCharCode(0xfeff);
/** Separatore del modello: il punto e virgola, quello atteso da Excel con le impostazioni italiane. */
export const CSV_TEMPLATE_DELIMITER = ';';

const q = (v: string) => (/[",;\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

/** Intestazioni del modello e dell'esportazione, nella lingua corrente (l'importatore le riconosce tutte). */
export function templateHeaders(): string[] {
  return [tr('Nome'), 'URL', tr('Username'), tr('Password'), tr('Note')];
}

/** Righe di istruzioni in testa al modello (iniziano con #: l'importazione le ignora). */
export function templateComments(withDelimiterNote = true): string[] {
  return [
    tr('# MODELLO DI IMPORTAZIONE - ApexCore Password Manager'),
    tr(
      "# Compila una riga per ogni voce, sotto l'intestazione. Le righe che iniziano con # vengono ignorate.",
    ),
    tr("# Nome = come vuoi chiamare la voce (se lo lasci vuoto si usa il sito dell'URL)."),
    tr('# URL = indirizzo del sito. Username = nome utente o email.'),
    tr('# Password = OBBLIGATORIA: le righe senza password non vengono importate.'),
    tr('# Note = testo libero facoltativo.'),
    ...(withDelimiterNote
      ? [tr('# Questo file usa il punto e virgola (;) per separare le colonne.')]
      : []),
    tr('# La riga che inizia con ESEMPIO serve solo a mostrare il formato: puoi cancellarla.'),
    tr("# Dopo l'importazione elimina questo file: contiene le password in chiaro."),
  ];
}

/** Riga di esempio mostrata nel modello e nell'anteprima dell'app. */
export function templateExample(): string[] {
  return [
    tr('ESEMPIO - elimina questa riga'),
    tr('https://www.esempio.it'),
    tr('mario.rossi'),
    tr('LaMiaPassword'),
    tr('Nota facoltativa'),
  ];
}

/** Contenuto del modello CSV: istruzioni (commenti), intestazioni e una riga di esempio (ignorata). */
export function csvTemplate(): string {
  const lines = [
    // Tra virgolette se contengono il separatore: in Excel restano in una sola cella.
    ...templateComments().map(q),
    templateHeaders().join(CSV_TEMPLATE_DELIMITER),
    templateExample().map(q).join(CSV_TEMPLATE_DELIMITER),
  ];
  // BOM iniziale: Excel riconosce l'UTF-8 e mostra bene le lettere accentate.
  return `${BOM}${lines.join('\r\n')}\r\n`;
}

function hostOf(url: string): string {
  try {
    return new URL(url.includes('://') ? url : `https://${url}`).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

export function readPasswordCsv(text: string): CsvParseResult {
  const all = parseCsv(text);
  // Righe di commento PRIMA dell'intestazione (istruzioni del modello): ignorate.
  // Dopo l'intestazione nessuna riga è un commento, così un sito chiamato "#qualcosa" non si perde.
  let skip = 0;
  while (all[skip]?.cells[0]?.startsWith('#')) skip++;
  const rows = all.slice(skip);
  if (rows.length === 0) {
    return { records: [], rejected: [], rejectedRows: {}, formatError: tr('Il file è vuoto.') };
  }
  const header = rows[0]!.cells.map(fold);
  const col = (k: keyof typeof ALIASES) => header.findIndex((h) => ALIASES[k].includes(h));
  const idx = {
    name: col('name'),
    url: col('url'),
    username: col('username'),
    password: col('password'),
    note: col('note'),
    changed: col('changed'),
  };
  if (idx.password < 0) {
    return {
      records: [],
      rejected: [],
      rejectedRows: {},
      formatError: tr(
        'Colonna "Password" non trovata. Il file deve avere un\'intestazione (es. Nome, URL, Username, Password, Note): scarica il modello per vedere il formato.',
      ),
    };
  }
  const records: CsvRecord[] = [];
  const rejected: CsvReject[] = [];
  const rejectedRows: Record<number, CsvRowInfo> = {};
  for (const row of rows.slice(1)) {
    const get = (i: number) => (i >= 0 ? (row.cells[i] ?? '') : '');
    const url = get(idx.url).trim();
    const password = get(idx.password);
    let name = get(idx.name).trim();
    rejectedRows[row.line] = { name, url, username: get(idx.username).trim() };
    if (TEMPLATE_EXAMPLE_PREFIXES.some((p) => name.toUpperCase().startsWith(p))) {
      rejected.push({ line: row.line, reason: 'riga di esempio del modello' });
      continue;
    }
    if (!name) name = hostOf(url);
    if (!name) rejected.push({ line: row.line, reason: 'né nome né URL' });
    else if (password === '') rejected.push({ line: row.line, reason: 'password mancante' });
    else {
      const changed = Number(get(idx.changed));
      records.push({
        line: row.line,
        name,
        url,
        username: get(idx.username).trim(),
        password,
        note: get(idx.note),
        passwordChangedAt: Number.isFinite(changed) && changed > 0 ? changed : undefined,
      });
    }
  }
  // Le informazioni servono solo per le righe scartate.
  const rejectedLines = new Set(rejected.map((r) => r.line));
  for (const line of Object.keys(rejectedRows).map(Number)) {
    if (!rejectedLines.has(line)) delete rejectedRows[line];
  }
  return { records, rejected, rejectedRows };
}
