/** Inizializzazione di react-i18next. Le chiavi sono i testi italiani (l'italiano non ha catalogo). */
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { CATALOGS, setLanguage, type Language } from '../core/i18n';

void i18n.use(initReactI18next).init({
  resources: Object.fromEntries(
    Object.entries(CATALOGS).map(([lng, translation]) => [lng, { translation }]),
  ),
  lng: 'it',
  fallbackLng: false,
  keySeparator: false,
  nsSeparator: false,
  returnEmptyString: false,
  interpolation: { escapeValue: false }, // React già neutralizza l'HTML
});

/** Cambia la lingua dell'interfaccia e dei testi generati dal core nel renderer (modello, suggerimenti…). */
export function applyLanguage(lang: Language): void {
  setLanguage(lang);
  document.documentElement.lang = lang;
  void i18n.changeLanguage(lang);
}

export default i18n;
