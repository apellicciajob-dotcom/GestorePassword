/** Promemoria di scadenza: calcolo puro su date AAAA-MM-GG (nessun fuso orario coinvolto). */
export type ExpiryState = { state: 'expired' | 'soon'; daysLeft: number } | null;

const DAY = 86_400_000;
const toDay = (iso: string) =>
  Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / DAY;

/** Data locale di `now` come AAAA-MM-GG. */
export function localIsoDate(now: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}

/** "expired" se la data è passata, "soon" se scade entro `warnDays` giorni (oggi incluso), altrimenti null. */
export function expiryState(
  expiresAt: string | undefined,
  today: string,
  warnDays: number,
): ExpiryState {
  if (!expiresAt || !/^\d{4}-\d{2}-\d{2}$/.test(expiresAt)) return null;
  const daysLeft = toDay(expiresAt) - toDay(today);
  if (daysLeft < 0) return { state: 'expired', daysLeft };
  if (daysLeft <= warnDays) return { state: 'soon', daysLeft };
  return null;
}
