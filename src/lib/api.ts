import type { ApiResult } from '../../core/api';
import { tr } from '../../core/i18n';

export const api = window.vaultApi;

/** Esegue una chiamata e la trasforma in { data } oppure { error } (messaggio già in italiano). */
export async function run<T>(
  call: Promise<ApiResult<T>>,
): Promise<{ data: T; error?: undefined } | { data?: undefined; error: string; code: string }> {
  try {
    const r = await call;
    return r.ok ? { data: r.data } : { error: r.message, code: r.code };
  } catch {
    return { error: tr("Errore di comunicazione con l'app."), code: 'IPC' };
  }
}
