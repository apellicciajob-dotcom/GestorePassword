/**
 * Traduzioni condivise da interfaccia (react-i18next) e processo principale (messaggi di errore, report,
 * modelli, finestre di dialogo). La CHIAVE è il testo italiano: l'italiano è la lingua di partenza e non ha
 * catalogo; per le altre lingue c'è un catalogo "testo italiano → traduzione". Un testo mancante si mostra in
 * italiano (mai una chiave tecnica). I segnaposto sono {{nome}}. Puro: nessun I/O.
 */
import { de } from './locales/de';
import { en } from './locales/en';
import { es } from './locales/es';
import { fr } from './locales/fr';

export const LANGUAGES = ['it', 'en', 'es', 'fr', 'de'] as const;
export type Language = (typeof LANGUAGES)[number];
/** 'auto' = lingua di Windows (se supportata, altrimenti inglese). */
export type LanguageSetting = 'auto' | Language;

/** Nome di ogni lingua nella lingua stessa (così si riconosce anche se l'interfaccia è in una lingua ignota). */
export const LANGUAGE_NAMES: Record<Language, string> = {
  it: 'Italiano',
  en: 'English',
  es: 'Español',
  fr: 'Français',
  de: 'Deutsch',
};

export interface LanguageState {
  setting: LanguageSetting;
  language: Language;
}

export type Catalog = Readonly<Record<string, string>>;
export const CATALOGS: Record<Exclude<Language, 'it'>, Catalog> = { en, es, fr, de };

export function isLanguageSetting(v: unknown): v is LanguageSetting {
  return v === 'auto' || (LANGUAGES as readonly unknown[]).includes(v);
}

/** Lingua effettiva: quella scelta, oppure (auto) quella di Windows se supportata, altrimenti inglese. */
export function resolveLanguage(setting: LanguageSetting, osLocale: string): Language {
  if (setting !== 'auto') return setting;
  const base = osLocale.toLowerCase().split(/[-_]/)[0] ?? '';
  return (LANGUAGES as readonly string[]).includes(base) ? (base as Language) : 'en';
}

export function interpolate(text: string, params?: Record<string, string | number>): string {
  if (!params) return text;
  return text.replace(/\{\{\s*(\w+)\s*\}\}/g, (m, k: string) =>
    k in params ? String(params[k]) : m,
  );
}

export function translate(
  lang: Language,
  text: string,
  params?: Record<string, string | number>,
): string {
  const found = lang === 'it' ? undefined : CATALOGS[lang][text];
  return interpolate(found ?? text, params);
}

let current: Language = 'it';
export const getLanguage = (): Language => current;
export const setLanguage = (l: Language): void => {
  current = l;
};

/** Traduce nella lingua corrente del processo principale. */
export const tr = (text: string, params?: Record<string, string | number>): string =>
  translate(current, text, params);

/** Segna un testo da tradurre che si trova fuori da una funzione (es. tabelle): si traduce poi al momento dell'uso. */
export const msg = (text: string): string => text;
