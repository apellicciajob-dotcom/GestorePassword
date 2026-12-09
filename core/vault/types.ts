/**
 * REGISTRO DEI TIPI DI VOCE. Unica fonte di verità su quali campi ha ogni tipo e come si comportano:
 * validazione, modulo, dettaglio, mascheramento, copia, ricerca, scadenze, audit, importazione ed
 * esportazione leggono tutte da qui. Aggiungere un tipo = aggiungere una voce a TYPES.
 *
 * "Sensibile" (secret) è un concetto di interfaccia: nascosto di default, mai nella lista, mai nella
 * ricerca. Tutto il contenuto del vault è comunque cifrato a riposo come un unico blocco.
 */

export type EntryType = 'login' | 'api_key' | 'pin' | 'nota_sicura' | 'credenziali_multiple';

/** Come si nasconde un valore sensibile nel dettaglio. */
export type MaskMode =
  | 'full' // sempre tutto nascosto (password, PIN, contenuto delle note)
  | 'last4-if-long'; // se lungo almeno 12 caratteri mostra gli ultimi 4, altrimenti tutto nascosto

export interface FieldDef {
  key: string;
  label: string;
  /** text = una riga; url = una riga, mostrata come link; date = AAAA-MM-GG; */
  kind: 'text' | 'url' | 'date';
  multiline?: boolean;
  secret?: boolean;
  mask?: MaskMode; // solo per i campi sensibili (predefinito 'full')
  required?: boolean;
  maxLength: number;
  /** Cifre/lettere per tastiera: solo suggerimento per il modulo. */
  numeric?: boolean;
  /** Compare nella ricerca e nel testo di ricerca della lista. Mai vero per i campi sensibili. */
  searchable?: boolean;
  /** Il generatore di password può proporre un valore per questo campo. */
  generatable?: boolean;
  /** Mostra la barra di robustezza (solo per vere password, non per PIN o codici). */
  strength?: boolean;
  placeholder?: string;
}

export interface TypeDef {
  type: EntryType;
  label: string;
  description: string;
  /** Etichetta del campo "nome" (che è comune a tutti i tipi). */
  nameLabel: string;
  fields: FieldDef[];
  /** Campi NON sensibili, in ordine, il primo non vuoto è il sottotitolo nella lista. */
  subtitleFields: string[];
  /** Campo data di scadenza (per i promemoria), se il tipo ne ha uno. */
  expiryField?: string;
  /** Se presente, almeno uno di questi campi deve essere compilato. */
  requireOneOf?: string[];
}

export const NAME_MAX = 200;

const note: FieldDef = {
  key: 'note',
  label: 'Note',
  kind: 'text',
  multiline: true,
  maxLength: 10_000,
};
const scadenza: FieldDef = {
  key: 'scadenza',
  label: 'Data di scadenza',
  kind: 'date',
  maxLength: 10,
};

export const TYPES: readonly TypeDef[] = [
  {
    type: 'login',
    label: 'Accesso a un sito',
    description: 'Username e password di un sito o servizio.',
    nameLabel: 'Nome del sito',
    subtitleFields: ['username', 'url'],
    fields: [
      {
        key: 'url',
        label: 'URL',
        kind: 'url',
        maxLength: 2000,
        searchable: true,
        placeholder: 'https://…',
      },
      { key: 'username', label: 'Username', kind: 'text', maxLength: 500, searchable: true },
      {
        key: 'password',
        label: 'Password',
        kind: 'text',
        secret: true,
        required: true,
        maxLength: 1000,
        generatable: true,
        strength: true,
      },
      note,
    ],
  },
  {
    type: 'api_key',
    label: 'Chiave API',
    description: 'Chiave o token di un servizio, con eventuale secondo valore.',
    nameLabel: 'Nome',
    subtitleFields: ['servizio'],
    expiryField: 'scadenza',
    fields: [
      { key: 'servizio', label: 'Servizio / URL', kind: 'url', maxLength: 2000, searchable: true },
      {
        key: 'chiave_api',
        label: 'Chiave API',
        kind: 'text',
        secret: true,
        mask: 'last4-if-long',
        required: true,
        maxLength: 4000,
      },
      {
        key: 'token_secondario',
        label: 'Secret / token secondario',
        kind: 'text',
        secret: true,
        mask: 'last4-if-long',
        maxLength: 4000,
      },
      scadenza,
      note,
    ],
  },
  {
    type: 'pin',
    label: 'PIN',
    description: 'PIN di bancomat, carte, cancelli, casseforti.',
    nameLabel: 'Nome',
    subtitleFields: ['descrizione'],
    expiryField: 'scadenza',
    fields: [
      {
        key: 'descrizione',
        label: 'Descrizione',
        kind: 'text',
        maxLength: 500,
        searchable: true,
        placeholder: 'es. Intesa Sanpaolo, carta finale 1234',
      },
      {
        key: 'pin',
        label: 'PIN',
        kind: 'text',
        secret: true,
        required: true,
        numeric: true,
        maxLength: 32,
      },
      scadenza,
      note,
    ],
  },
  {
    type: 'nota_sicura',
    label: 'Nota sicura',
    description: 'Testo riservato: codici di recupero, domande di sicurezza.',
    nameLabel: 'Titolo',
    subtitleFields: [],
    fields: [
      {
        key: 'contenuto',
        label: 'Contenuto',
        kind: 'text',
        multiline: true,
        secret: true,
        required: true,
        maxLength: 50_000,
      },
    ],
  },
  {
    type: 'credenziali_multiple',
    label: 'Credenziali multiple',
    description: 'Accessi con più codici: firma digitale, portali PA, home banking.',
    nameLabel: 'Nome',
    subtitleFields: ['descrizione', 'username', 'url'],
    expiryField: 'data_scadenza',
    requireOneOf: ['password', 'codice_utente', 'codice_seriale', 'pin'],
    fields: [
      { key: 'descrizione', label: 'Descrizione', kind: 'text', maxLength: 500, searchable: true },
      { key: 'username', label: 'Username', kind: 'text', maxLength: 500, searchable: true },
      {
        key: 'password',
        label: 'Password',
        kind: 'text',
        secret: true,
        maxLength: 1000,
        generatable: true,
        strength: true,
      },
      { key: 'codice_utente', label: 'Codice utente', kind: 'text', secret: true, maxLength: 500 },
      {
        key: 'codice_seriale',
        label: 'Codice seriale',
        kind: 'text',
        secret: true,
        mask: 'last4-if-long',
        maxLength: 1000,
      },
      { key: 'pin', label: 'PIN', kind: 'text', secret: true, numeric: true, maxLength: 32 },
      {
        key: 'url',
        label: 'URL',
        kind: 'url',
        maxLength: 2000,
        searchable: true,
        placeholder: 'https://…',
      },
      { ...scadenza, key: 'data_scadenza' },
      note,
    ],
  },
];

export const DEFAULT_TYPE: EntryType = 'login';

const BY_TYPE = new Map<string, TypeDef>(TYPES.map((t) => [t.type, t]));

export function isEntryType(v: unknown): v is EntryType {
  return typeof v === 'string' && BY_TYPE.has(v);
}

export function typeDef(type: EntryType): TypeDef {
  const def = BY_TYPE.get(type);
  if (!def) throw new Error(`Tipo sconosciuto: ${type}`);
  return def;
}

export function fieldDef(type: EntryType, key: string): FieldDef | undefined {
  return typeDef(type).fields.find((f) => f.key === key);
}

/** Lunghezza minima perché si mostrino gli ultimi 4 caratteri di un valore sensibile. */
export const LAST4_MIN_LENGTH = 12;
const DOTS = '••••••••••••'; // lunghezza fissa: non rivela la lunghezza del valore

/** Come appare un valore sensibile quando è nascosto. I PIN e le password non sono mai parziali. */
export function maskValue(def: FieldDef, value: string): string {
  if (!def.secret) return value;
  if (value === '') return '';
  if (def.mask === 'last4-if-long' && [...value].length >= LAST4_MIN_LENGTH) {
    return `•••• ${[...value].slice(-4).join('')}`;
  }
  return DOTS;
}
