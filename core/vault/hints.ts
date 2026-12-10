/**
 * Testi di aiuto (tooltip) per i tipi di voce e i loro campi. Separati dal registro dei tipi
 * perché sono solo interfaccia: nessuna logica di validazione dipende da qui.
 */
import { tr } from '../i18n';
import type { EntryType } from './types';

export const TYPE_HINTS: Record<EntryType, string> = {
  login: 'Per i classici accessi a siti e servizi: indirizzo, username e password.',
  api_key: 'Per chiavi e token di programmi e servizi online (con eventuale secret e scadenza).',
  pin: 'Per codici numerici: bancomat, carte, cancelli, casseforti.',
  nota_sicura:
    'Usa questo per salvare testi liberi, come codici di recupero o domande di sicurezza.',
  credenziali_multiple:
    'Per firme digitali, accessi con codice utente e password separati, portali PA e home banking.',
};

export const FIELD_HINTS: Record<EntryType, Record<string, string>> = {
  login: {
    url: 'Indirizzo del sito. Serve per aprirlo con un clic e per riconoscere i siti già salvati.',
    username: 'Il nome utente o l’email con cui accedi al sito.',
    password: 'La password dell’account. Resta nascosta finché non premi “Mostra”.',
    note: 'Appunti liberi: domande di sicurezza, istruzioni, qualsiasi dettaglio utile.',
  },
  api_key: {
    servizio: 'Il nome o l’indirizzo del servizio a cui appartiene la chiave.',
    chiave_api:
      'Il codice segreto fornito dal servizio. Se è lungo se ne vedono solo gli ultimi 4 caratteri.',
    token_secondario:
      'Un secondo valore, se il servizio ne fornisce uno (secret, token di aggiornamento…).',
    scadenza:
      'Se la chiave scade, ti avvisiamo con anticipo (l’anticipo si regola nelle Impostazioni).',
    note: 'Appunti liberi: permessi della chiave, ambiente (test o produzione), ecc.',
  },
  pin: {
    descrizione:
      'A che cosa serve il PIN: ti aiuta a ritrovarlo, ad esempio “Carta Visa finale 1234”.',
    pin: 'Il codice numerico. Resta nascosto finché non premi “Mostra”.',
    scadenza: 'Per carte e dispositivi che scadono: ti avvisiamo prima di questa data.',
    note: 'Appunti liberi.',
  },
  nota_sicura: {
    contenuto:
      'Testo libero e riservato: codici di recupero, risposte alle domande di sicurezza, numeri importanti. Resta nascosto finché non lo mostri.',
  },
  credenziali_multiple: {
    descrizione: 'A che cosa serve questo accesso, ad esempio “Firma digitale Aruba”.',
    username: 'Il nome utente, se l’accesso ne prevede uno.',
    password: 'La password, se presente. Resta nascosta finché non premi “Mostra”.',
    codice_utente:
      'Il codice che identifica te (diverso dallo username), tipico di firme digitali e portali.',
    codice_seriale: 'Il numero di serie del dispositivo, del token o della smart card.',
    pin: 'Il PIN numerico associato. Resta nascosto finché non premi “Mostra”.',
    url: 'Indirizzo del portale, per aprirlo con un clic.',
    data_scadenza: 'Se l’accesso scade (es. certificato di firma): ti avvisiamo con anticipo.',
    note: 'Appunti liberi.',
  },
};

export const NAME_HINT = 'Come vuoi chiamare questa voce: è il nome che vedrai nell’elenco.';

/** Versioni tradotte (lingua corrente): usare queste nell'interfaccia. */
export const typeHint = (t: EntryType): string => tr(TYPE_HINTS[t]);
export const fieldHint = (t: EntryType, key: string): string | undefined => {
  const h = FIELD_HINTS[t][key];
  return h === undefined ? undefined : tr(h);
};
export const nameHint = (): string => tr(NAME_HINT);
