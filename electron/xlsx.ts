/**
 * Modello di importazione in formato Excel (.xlsx) e lettura dei file .xlsx compilati.
 * La lettura converte il foglio in testo CSV (con ';') e poi passa dallo stesso lettore dei CSV:
 * un solo punto in cui si decide cosa è importabile.
 */
import * as XLSX from 'xlsx';
import {
  CSV_TEMPLATE_COMMENTS,
  CSV_TEMPLATE_DELIMITER,
  CSV_TEMPLATE_EXAMPLE,
  CSV_TEMPLATE_HEADERS,
} from '../core';
import { AppError } from './errors';

/** Righe massime lette da un foglio (protezione da file enormi). */
export const XLSX_MAX_ROWS = 50_000;
const COLUMNS = CSV_TEMPLATE_HEADERS.length;

/** Istruzioni del modello Excel: quelle del CSV senza la nota sul punto e virgola (qui non serve). */
export const XLSX_TEMPLATE_COMMENTS = CSV_TEMPLATE_COMMENTS.filter(
  (c) => !c.includes('punto e virgola'),
);

/** Un vero file Excel: istruzioni in alto (celle unite), intestazioni, riga di esempio, colonne larghe. */
export function buildTemplateXlsx(): Uint8Array {
  const rows: string[][] = [
    ...XLSX_TEMPLATE_COMMENTS.map((c) => [c]),
    [...CSV_TEMPLATE_HEADERS],
    [...CSV_TEMPLATE_EXAMPLE],
  ];
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [{ wch: 30 }, { wch: 32 }, { wch: 24 }, { wch: 24 }, { wch: 32 }];
  // Le istruzioni occupano tutta la larghezza, così si leggono per intero.
  ws['!merges'] = XLSX_TEMPLATE_COMMENTS.map((_, r) => ({
    s: { r, c: 0 },
    e: { r, c: COLUMNS - 1 },
  }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Modello');
  return new Uint8Array(XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }) as Buffer);
}

const quote = (v: string) => (/["\r\n;,\t]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

/** Primo foglio di un .xlsx → testo CSV (separatore ';'). Le righe vuote restano vuote: i numeri di riga non cambiano. */
export function xlsxToCsvText(bytes: Uint8Array): string {
  // Un .xlsx è un archivio ZIP (firma "PK"): tutto il resto (xls, html, testo…) viene rifiutato.
  const isZip = bytes.length > 4 && bytes[0] === 0x50 && bytes[1] === 0x4b;
  if (!isZip) {
    throw new AppError(
      'INVALID_INPUT',
      'Il file non è un Excel .xlsx valido (se è un CSV, salvalo con estensione .csv).',
    );
  }
  let sheet: XLSX.WorkSheet | undefined;
  try {
    const wb = XLSX.read(bytes, {
      type: 'buffer',
      sheetRows: XLSX_MAX_ROWS,
      cellFormula: false,
      cellHTML: false,
      cellStyles: false,
    });
    const first = wb.SheetNames[0];
    sheet = first === undefined ? undefined : wb.Sheets[first];
  } catch {
    throw new AppError(
      'INVALID_INPUT',
      'Non riesco a leggere il file Excel: è danneggiato, protetto da password o non è un .xlsx.',
    );
  }
  if (!sheet) throw new AppError('INVALID_INPUT', 'Il file Excel non contiene fogli.');
  const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    raw: false, // testo come lo mostra Excel
    defval: '',
    blankrows: true,
  });
  // Se il foglio inizia dopo righe vuote, queste si ripristinano: il numero di riga nei report coincide con quello di Excel.
  const firstRow = XLSX.utils.decode_range(sheet['!ref'] ?? 'A1').s.r;
  const lines = rows.map((r) => {
    const cells = r.map((c) => String(c ?? ''));
    return cells.every((c) => c === '') ? '' : cells.map(quote).join(CSV_TEMPLATE_DELIMITER);
  });
  return [...Array<string>(firstRow).fill(''), ...lines].join('\n');
}
