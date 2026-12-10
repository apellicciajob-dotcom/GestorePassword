/**
 * Esportazione in chiaro (CSV) con le colonne standard Nome;URL;Username;Password;Note.
 * I tipi che hanno campi diversi (PIN, chiavi API, note sicure, credenziali multiple) vengono ricondotti
 * alle 5 colonne: i valori che non hanno una colonna propria finiscono in Note come "Etichetta: valore".
 * Puro: nessun I/O.
 */
import { tr } from './i18n';
import { CSV_BOM, CSV_DELIMITER, csvCell } from './csv-cell';
import { templateHeaders } from './csv';
import { typeDef, type EntryType } from './vault/types';
import type { VaultEntry } from './vault/model';

type Column = 'url' | 'username' | 'password';

/** Quale campo di ogni tipo va in quale colonna. Tutto il resto va in Note. */
const MAPPING: Record<EntryType, Partial<Record<Column, string>>> = {
  login: { url: 'url', username: 'username', password: 'password' },
  api_key: { url: 'servizio', password: 'chiave_api' },
  pin: { password: 'pin' },
  nota_sicura: {},
  credenziali_multiple: { url: 'url', username: 'username', password: 'password' },
};

export interface ExportRow {
  name: string;
  url: string;
  username: string;
  password: string;
  note: string;
}

export function toExportRow(e: Pick<VaultEntry, 'type' | 'name' | 'fields'>): ExportRow {
  const map = MAPPING[e.type];
  const used = new Set(Object.values(map));
  const get = (key: string | undefined) => (key ? (e.fields[key] ?? '') : '');
  const def = typeDef(e.type);
  const note: string[] = [];
  if (e.fields.note) note.push(e.fields.note);
  for (const f of def.fields) {
    const v = e.fields[f.key];
    if (!v || used.has(f.key) || f.key === 'note') continue;
    note.push(`${tr(f.label)}: ${v}`);
  }
  return {
    name: e.name,
    url: get(map.url),
    username: get(map.username),
    password: get(map.password),
    note: note.join('\n'),
  };
}

/** CSV (UTF-8 con BOM, separatore ';') delle voci date. Chi chiama passa solo le voci attive, non il cestino. */
export function buildPlainCsv(
  entries: readonly Pick<VaultEntry, 'type' | 'name' | 'fields'>[],
): string {
  const lines = [
    templateHeaders().join(CSV_DELIMITER),
    ...entries.map((e) => {
      const r = toExportRow(e);
      return [r.name, r.url, r.username, r.password, r.note].map(csvCell).join(CSV_DELIMITER);
    }),
  ];
  return `${CSV_BOM}${lines.join('\r\n')}\r\n`;
}
