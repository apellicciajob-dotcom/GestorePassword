import { describe, expect, it, afterEach } from 'vitest';
import {
  CATALOGS,
  resolveLanguage,
  translate,
  tr,
  setLanguage,
  isLanguageSetting,
} from '../core/i18n';
import { mergeSettings, DEFAULT_SETTINGS } from '../core/settings';
// @ts-expect-error modulo .mjs senza tipi
import { collectKeys } from '../scripts/i18n-keys.mjs';

const keys: string[] = [...(collectKeys() as Map<string, string[]>).keys()];
const placeholders = (s: string) => (s.match(/\{\{\w+\}\}/g) ?? []).sort().join(',');
const tags = (s: string) => (s.match(/<\/?\w+>/g) ?? []).sort().join(',');

describe('cataloghi di traduzione', () => {
  for (const lang of ['en', 'es', 'fr', 'de'] as const) {
    it(`${lang}: ogni testo ha una traduzione con gli stessi segnaposto e tag`, () => {
      const cat = CATALOGS[lang];
      const missing = keys.filter((k) => !(k in cat));
      expect(missing).toEqual([]);
      for (const k of keys) {
        expect(placeholders(cat[k]!), k).toBe(placeholders(k));
        expect(tags(cat[k]!), k).toBe(tags(k));
      }
    });
  }
});

describe('lingua', () => {
  afterEach(() => setLanguage('it'));

  it('resolveLanguage segue il sistema solo con "auto"', () => {
    expect(resolveLanguage('de', 'it-IT')).toBe('de');
    expect(resolveLanguage('auto', 'es-MX')).toBe('es');
    expect(resolveLanguage('auto', 'fr-CA')).toBe('fr');
    expect(resolveLanguage('auto', 'ja-JP')).toBe('en');
  });

  it('translate usa i segnaposto e ripiega sull’italiano', () => {
    expect(translate('en', 'Importate {{imported}} voci.', { imported: 3 })).toBe(
      'Imported 3 entries.',
    );
    expect(translate('de', 'testo mai tradotto')).toBe('testo mai tradotto');
    setLanguage('fr');
    expect(tr('Chiudi')).toBe('Fermer');
  });

  it('il setting language è validato', () => {
    expect(isLanguageSetting('en')).toBe(true);
    expect(isLanguageSetting('xx')).toBe(false);
    expect(mergeSettings(DEFAULT_SETTINGS, { language: 'es' }).language).toBe('es');
    expect(() => mergeSettings(DEFAULT_SETTINGS, { language: 'xx' as never })).toThrow();
  });
});
