/**
 * Report delle righe che l'importazione non ha preso: numero di riga, motivo, cosa fare e i soli dati
 * non sensibili della riga (nome, URL, username). MAI password né note. Puro: nessun I/O.
 */

import { CSV_BOM, CSV_DELIMITER, csvCell } from './csv-cell';

export interface ImportReportItem {
  /** Numero di riga nel file (per Excel: numero di riga del foglio). */
  line: number;
  reason: string;
  name: string;
  url: string;
  username: string;
}

export const DUPLICATE_REASON =
  "già presente (stesso sito, username e password di una voce del vault o di un'altra riga)";

/** Suggerimento per correggere il file, in base al motivo. */
export function adviceFor(reason: string): string {
  if (reason === DUPLICATE_REASON)
    return 'Nessuna azione: è già nel vault. Puoi cancellare la riga.';
  if (/password mancante/i.test(reason)) return 'Compila la colonna Password di questa riga.';
  if (/né nome né URL/i.test(reason)) return 'Compila almeno Nome oppure URL.';
  if (/esempio/i.test(reason)) return 'Riga di esempio del modello: puoi cancellarla.';
  return 'Controlla i dati di questa riga (lunghezza dei campi, a capo, caratteri strani).';
}

export const IMPORT_REPORT_HEADERS = [
  'Riga',
  'Motivo',
  'Cosa fare',
  'Nome',
  'URL',
  'Username',
] as const;

export function buildImportReport(fileName: string, items: readonly ImportReportItem[]): string {
  const lines = [
    csvCell(`# Report dell'importazione di "${fileName}". Le password e le note non sono incluse.`),
    IMPORT_REPORT_HEADERS.join(CSV_DELIMITER),
    ...items.map((i) =>
      [String(i.line), i.reason, adviceFor(i.reason), i.name, i.url, i.username]
        .map(csvCell)
        .join(CSV_DELIMITER),
    ),
  ];
  return `${CSV_BOM}${lines.join('\r\n')}\r\n`;
}
