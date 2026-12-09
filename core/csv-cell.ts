/** Scrittura sicura delle celle CSV (separatore ';'): comune ai report e all'esportazione in chiaro. */

export const CSV_BOM = String.fromCharCode(0xfeff);
export const CSV_DELIMITER = ';';

/**
 * Neutralizza le formule (celle che iniziano con = + - @ o tabulazione/ritorno a capo: Excel le eseguirebbe)
 * anteponendo un apostrofo, e chiude tra virgolette se la cella contiene separatori, virgolette o a capo.
 */
export function csvCell(value: string): string {
  let v = value;
  if (/^[=+\-@\t\r]/.test(v)) v = `'${v}`;
  return /[";,\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}
