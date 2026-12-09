import path from 'node:path';
import * as XLSX from 'xlsx';
import { describe, expect, it } from 'vitest';
import {
  BACKUP_FORMAT,
  DEFAULT_SETTINGS,
  isValidBackupDir,
  mergeSettings,
  readPasswordCsv,
} from '../core';
import { resolveBackupStart } from '../electron/backup-dir';
import { buildTemplateXlsx, xlsxToCsvText } from '../electron/xlsx';

describe('modello Excel', () => {
  it('ha istruzioni, intestazioni e riga di esempio nelle colonne giuste', () => {
    const wb = XLSX.read(buildTemplateXlsx(), { type: 'buffer' });
    const ws = wb.Sheets[wb.SheetNames[0]!]!;
    const rows = XLSX.utils.sheet_to_json<string[]>(ws, { header: 1, defval: '' });
    const header = rows.findIndex((r) => r[0] === 'Nome');
    expect(header).toBeGreaterThan(3);
    expect(rows[header]).toEqual(['Nome', 'URL', 'Username', 'Password', 'Note']);
    expect(rows[header + 1]![0]).toMatch(/^ESEMPIO/);
    expect(rows.slice(0, header).every((r) => String(r[0]).startsWith('#'))).toBe(true);
    expect(JSON.stringify(rows)).not.toContain('punto e virgola'); // nota solo per il CSV
  });
  it('il modello vuoto si legge senza errori di formato (solo la riga di esempio scartata)', () => {
    const r = readPasswordCsv(xlsxToCsvText(buildTemplateXlsx()));
    expect(r.formatError).toBeUndefined();
    expect(r.records).toEqual([]);
    expect(r.rejected[0]!.reason).toMatch(/esempio/);
  });
  it('legge un file compilato: password con simboli, zeri iniziali e righe vuote', () => {
    const ws = XLSX.utils.aoa_to_sheet([
      ['# istruzioni'],
      ['Nome', 'URL', 'Username', 'Password', 'Note'],
      ['Amazon', 'https://amazon.it', 'mario', 'p;ss,"w"d', 'nota\nsu due righe'],
      [],
      ['Banca', '', 'luigi', '007', ''],
      ['', '', '', '', ''],
      ['Senza', '', '', '', ''],
    ]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Foglio1');
    const bytes = new Uint8Array(XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }) as Buffer);
    const r = readPasswordCsv(xlsxToCsvText(bytes));
    expect(r.records.map((x) => [x.name, x.password, x.note])).toEqual([
      ['Amazon', 'p;ss,"w"d', 'nota\nsu due righe'],
      ['Banca', '007', ''],
    ]);
    expect(r.rejected.map((x) => x.reason)).toEqual(['password mancante']);
  });
  it('un file che non è un .xlsx dà un errore comprensibile', () => {
    expect(() => xlsxToCsvText(new TextEncoder().encode('non sono un excel'))).toThrow(/Excel/);
  });
});

describe('cartella predefinita dei backup', () => {
  const dl = path.join('C:', 'Users', 'x', 'Downloads');
  const existing =
    (...ok: string[]) =>
    async (p: string) =>
      ok.includes(p);
  it('nessuna cartella scelta → Download', async () => {
    expect(await resolveBackupStart('', dl, existing())).toEqual({ dir: dl, missing: null });
  });
  it('cartella esistente → quella', async () => {
    const d = path.join('D:', 'Backup');
    expect(await resolveBackupStart(d, dl, existing(d))).toEqual({ dir: d, missing: null });
  });
  it("cartella sparita → l'ultima cartella disponibile risalendo", async () => {
    const parent = path.join('D:', 'Archivio');
    const gone = path.join(parent, 'Backup', '2026');
    expect(await resolveBackupStart(gone, dl, existing(parent))).toEqual({
      dir: parent,
      missing: gone,
    });
  });
  it('intero disco sparito → Download, con avviso', async () => {
    const gone = path.join('E:', 'Backup');
    expect(await resolveBackupStart(gone, dl, existing())).toEqual({ dir: dl, missing: gone });
  });
});

describe('impostazione backupDir e nomi dei backup', () => {
  it('predefinita vuota; accetta unità, rete e rifiuta il resto', () => {
    expect(DEFAULT_SETTINGS.backupDir).toBe('');
    for (const ok of ['', 'D:/ApexVault-Advance-Backup', 'D:\x5cBackup', '\x5c\x5cnas\x5cbackup']) {
      expect(isValidBackupDir(ok)).toBe(true);
    }
    for (const bad of ['relativa/cartella', 'D:', 5, null, 'D:/x'.padEnd(600, 'a')]) {
      expect(isValidBackupDir(bad)).toBe(false);
    }
    expect(mergeSettings(DEFAULT_SETTINGS, { backupDir: 'D:/B' }).backupDir).toBe('D:/B');
    expect(() => mergeSettings(DEFAULT_SETTINGS, { backupDir: 'boh' })).toThrow(/backup/);
  });
  it('il formato interno dei backup non cambia: i vecchi .vpbackup si leggono ancora', () => {
    expect(BACKUP_FORMAT).toBe('vaultpersonale-backup');
  });
});

describe('numeri di riga nei file Excel', () => {
  it('coincidono con quelli del foglio anche se il foglio inizia dopo righe vuote', () => {
    const ws = XLSX.utils.aoa_to_sheet([]);
    XLSX.utils.sheet_add_aoa(
      ws,
      [
        ['Nome', 'URL', 'Username', 'Password', 'Note'],
        ['Senza password', '', 'u', '', ''],
      ],
      { origin: 'A3' }, // i dati iniziano alla riga 3 di Excel
    );
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'F');
    const bytes = new Uint8Array(XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }) as Buffer);
    const r = readPasswordCsv(xlsxToCsvText(bytes));
    expect(r.rejected).toEqual([{ line: 4, reason: 'password mancante' }]);
  });
});
