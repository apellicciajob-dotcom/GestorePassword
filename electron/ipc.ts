/**
 * Canali IPC tra renderer e main. Ogni handler:
 *  - verifica che la richiesta arrivi dalla nostra pagina (non da altri frame/URL);
 *  - convalida i tipi degli argomenti (il renderer non è fidato);
 *  - restituisce { ok, data } oppure { ok:false, code, message } con testi sicuri per l'utente.
 */
import { app, ipcMain, type IpcMainInvokeEvent } from 'electron';
import type { ApiResult, EntryInput, Settings } from '../core';
import { csvTemplate, tr } from '../core';
import { buildTemplateXlsx } from './xlsx';
import { AppError, describeError } from './errors';
import type { FilePort } from './files';
import type { VaultService } from './vault-service';

/** Ciò che serve per riconoscere l'origine di una richiesta IPC (valido per invoke e send). */
export type SenderEvent = Pick<IpcMainInvokeEvent, 'senderFrame'>;

function str(v: unknown, label: string, max = 10_000): string {
  if (typeof v !== 'string' || v.length > max)
    throw new AppError('INVALID_INPUT', tr('{{label}} non valido.', { label: tr(label) }));
  return v;
}

function input(v: unknown): EntryInput {
  if (!v || typeof v !== 'object') throw new AppError('INVALID_INPUT', 'Dati non validi.');
  return v as EntryInput; // i campi sono convalidati in core/vault/model.ts (normalizeInput)
}

export function registerIpc(
  service: VaultService,
  isTrustedSender: (e: SenderEvent) => boolean,
  files: FilePort,
): void {
  const handle = <A extends unknown[], T>(channel: string, fn: (...args: A) => Promise<T> | T) =>
    ipcMain.handle(channel, async (event, ...args): Promise<ApiResult<T>> => {
      if (!isTrustedSender(event))
        return { ok: false, code: 'FORBIDDEN', message: tr('Richiesta non autorizzata.') };
      try {
        return { ok: true, data: await fn(...(args as A)) };
      } catch (e) {
        return { ok: false, ...describeError(e) };
      }
    });

  const status = () => service.getStatus();

  ipcMain.handle('app:info', (event) => {
    if (!isTrustedSender(event)) throw new Error('Sender IPC non autorizzato');
    return { version: app.getVersion(), platform: process.platform };
  });

  handle('vault:status', status);
  handle('vault:beginSetup', (pw: unknown) => service.beginSetup(str(pw, 'Password', 1000)));
  handle('vault:confirmSetup', async () => {
    await service.confirmSetup();
    return status();
  });
  handle('vault:cancelSetup', () => {
    service.cancelSetup();
    return null;
  });
  handle('vault:unlock', async (pw: unknown) => {
    await service.unlock(str(pw, 'Password', 1000));
    return status();
  });
  handle('vault:unlockRecovery', async (pw: unknown, key: unknown) => {
    await service.unlockWithRecovery(
      str(pw, tr('Password'), 1000),
      str(key, tr('Recovery key'), 200),
    );
    return status();
  });
  handle('vault:lock', () => {
    service.lock();
    return status();
  });
  handle('vault:list', () => service.listEntries());
  handle('vault:reveal', (id: unknown, key: unknown) =>
    service.revealField(str(id, 'Id', 100), str(key, 'Campo', 100)),
  );
  handle('vault:getForEdit', (id: unknown) => service.getEntryForEdit(str(id, 'Id', 100)));
  handle('vault:get', (id: unknown) => service.getEntry(str(id, 'Id', 100)));
  handle('vault:add', (e: unknown) => service.addEntry(input(e)));
  handle('vault:update', (id: unknown, e: unknown) =>
    service.updateEntry(str(id, 'Id', 100), input(e)),
  );
  handle('vault:delete', async (id: unknown) => {
    await service.deleteEntry(str(id, 'Id', 100));
    return null;
  });
  handle('vault:listTrash', () => service.listTrash());
  handle('vault:restore', async (id: unknown) => {
    await service.restoreEntry(str(id, 'Id', 100));
    return null;
  });
  handle('vault:purge', async (id: unknown) => {
    await service.purgeEntry(str(id, 'Id', 100));
    return null;
  });
  handle('vault:emptyTrash', async () => ({ removed: await service.emptyTrash() }));
  handle('import:pick', async () => {
    const f = await files.pickCsv();
    return f ? service.previewCsv(f.name, f.text) : null;
  });
  handle('import:confirm', async (type: unknown) => ({
    imported: await service.confirmImport(
      type === undefined ? 'login' : (str(type, 'Tipo', 40) as 'login'),
    ),
  }));
  handle('vault:applyUrls', async (items: unknown) => ({
    applied: await service.applyUrls(items as { id: string; url: string }[]),
  }));
  handle('vault:convert', (id: unknown) => service.convertToMultiple(str(id, 'Id', 100)));
  handle('import:cancel', () => {
    service.cancelImport();
    return null;
  });
  handle('import:saveReport', () =>
    files.saveCsv(
      'report-importazione.csv',
      service.importReport(),
      tr('Salva il report degli errori'),
    ),
  );
  handle('import:template', () => files.saveCsv('modello-importazione.csv', csvTemplate()));
  handle('import:openTemplate', () => files.openTemplate(buildTemplateXlsx()));
  handle('settings:pickBackupDir', () => files.pickFolder(service.getSettings().backupDir));
  handle('backup:export', async (password: unknown) => {
    const { bytes, entries } = await service.createBackup(str(password, 'Password', 1000));
    const location = await files.saveBackup(
      service.backupFileName(),
      bytes,
      service.getSettings().backupDir,
    );
    return { saved: location !== null, location: location ?? undefined, entries };
  });
  handle('vault:changePassword', async (oldPassword: unknown, newPassword: unknown) => {
    await service.changeMasterPassword(
      str(oldPassword, 'Password', 1000),
      str(newPassword, 'Password', 1000),
    );
    return null;
  });
  handle('export:plainCsv', async (password: unknown) => {
    const { text, count } = await service.exportPlainCsv(str(password, 'Password', 1000));
    const saved = await files.saveCsv(
      'password-in-chiaro.csv',
      text,
      tr('Salva il CSV delle password IN CHIARO'),
    );
    return { saved, count };
  });
  handle('backup:pick', async () => {
    const f = await files.pickBackup();
    if (!f) return null;
    service.stageBackup(f.name, f.bytes);
    return { fileName: f.name };
  });
  handle('backup:preview', (password: unknown) =>
    service.previewBackup(str(password, 'Password', 1000)),
  );
  handle('backup:confirm', (mode: unknown) =>
    service.confirmRestore(str(mode, 'Modalità', 20) as 'merge'),
  );
  handle('backup:cancel', () => {
    service.cancelRestore();
    return null;
  });
  handle('settings:shortcutStatus', () => service.getShortcutStatus());
  handle('vault:audit', () => service.runAudit());
  handle('web:search', async (text: unknown) => {
    await files.openWebSearch(str(text, 'Testo', 200));
    return null;
  });
  handle('app:language', () => service.getLanguage());
  handle('settings:get', () => service.getSettings());
  handle('settings:set', (patch: unknown) => {
    if (!patch || typeof patch !== 'object')
      throw new AppError('INVALID_INPUT', 'Impostazioni non valide.');
    return service.updateSettings(patch as Partial<Settings>);
  });
  // Segnalazione di attività: nessuna risposta (canale a senso unico), ignorata se non attendibile.
  ipcMain.on('vault:activity', (event) => {
    if (isTrustedSender(event)) service.activity();
  });
  handle('clipboard:copyText', (text: unknown) => service.copyText(str(text, 'Testo', 10_000)));
  handle('vault:copy', (id: unknown, field: unknown) =>
    service.copyField(str(id, 'Id', 100), str(field, 'Campo', 100)),
  );
}
