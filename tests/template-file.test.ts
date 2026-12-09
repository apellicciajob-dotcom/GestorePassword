import { mkdtemp, readFile, rm, writeFile, access } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { csvTemplate, readPasswordCsv } from '../core';
import { TEMPLATE_FILE_NAME, cleanTemplateDir, openTemplateFile } from '../electron/template-file';

let root: string;
beforeEach(async () => {
  root = await mkdtemp(path.join(os.tmpdir(), 'vp-tpl-'));
});
afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});
const exists = (p: string) =>
  access(p).then(
    () => true,
    () => false,
  );

describe('modello CSV temporaneo', () => {
  it('crea la cartella, scrive il modello identico e lo apre', async () => {
    const dir = path.join(root, 'VaultPersonale');
    const opened: string[] = [];
    const r = await openTemplateFile(dir, csvTemplate(), async (f) => {
      opened.push(f);
      return '';
    });
    expect(r).toEqual({ opened: true, path: path.join(dir, TEMPLATE_FILE_NAME) });
    expect(opened).toEqual([r.path]);
    expect(await readFile(r.path, 'utf8')).toBe(csvTemplate());
  });
  it('il file scritto ha un solo BOM e si rilegge senza errori di formato', async () => {
    const r = await openTemplateFile(root, csvTemplate(), async () => '');
    const bytes = await readFile(r.path);
    expect([...bytes.subarray(0, 6)]).toEqual([0xef, 0xbb, 0xbf, 0x23, 0x20, 0x4d]); // BOM + "# M"
    const parsed = readPasswordCsv(bytes.toString('utf8'));
    expect(parsed.formatError).toBeUndefined();
    expect(parsed.rejected[0]!.reason).toMatch(/esempio/);
  });
  it('anche con un doppio BOM il modello resta leggibile', () => {
    const bom = String.fromCharCode(0xfeff);
    expect(readPasswordCsv(bom + csvTemplate()).formatError).toBeUndefined();
  });
  it('se non si apre: messaggio chiaro con il percorso del file', async () => {
    const r = await openTemplateFile(root, 'x', async () => 'Nessuna applicazione associata');
    expect(r.opened).toBe(false);
    expect(r.message).toContain(r.path);
    expect(await exists(r.path)).toBe(true);
  });
  it("se l'apertura lancia un errore: stesso messaggio, nessuna eccezione", async () => {
    const r = await openTemplateFile(root, 'x', async () => {
      throw new Error('boom');
    });
    expect(r.opened).toBe(false);
    expect(r.message).toContain(r.path);
  });
  it('la pulizia cancella cartella e file; non fallisce se manca', async () => {
    const dir = path.join(root, 'VaultPersonale');
    const r = await openTemplateFile(dir, 'x', async () => '');
    expect(await cleanTemplateDir(dir)).toBe(true);
    expect(await exists(r.path)).toBe(false);
    expect(await exists(dir)).toBe(false);
    expect(await cleanTemplateDir(dir)).toBe(true);
  });
  it('sostituisce un modello rimasto da prima', async () => {
    await writeFile(path.join(root, TEMPLATE_FILE_NAME), 'vecchio');
    const r = await openTemplateFile(root, csvTemplate(), async () => '');
    expect(await readFile(r.path, 'utf8')).toBe(csvTemplate());
  });
});
