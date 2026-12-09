/** Converte un evento di tastiera nel formato scorciatoia di Electron ("Ctrl+Alt+L"); null se non valido. */
export function acceleratorFromEvent(e: KeyboardEvent): string | null {
  const code = e.code;
  let key: string | null = null;
  if (/^Key[A-Z]$/.test(code)) key = code.slice(3);
  else if (/^Digit[0-9]$/.test(code)) key = code.slice(5);
  else if (/^F([1-9]|1[0-9]|2[0-4])$/.test(code)) key = code;
  if (!key) return null; // solo modificatori o tasto non supportato
  const mods = [
    e.ctrlKey && 'Ctrl',
    e.altKey && 'Alt',
    e.shiftKey && 'Shift',
    e.metaKey && 'Super',
  ].filter(Boolean) as string[];
  if (!mods.some((m) => m !== 'Shift')) return null;
  return [...mods, key].join('+');
}
