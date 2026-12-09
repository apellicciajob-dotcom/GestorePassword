import { useState } from 'react';
import { WORDLIST_IT } from '../../core/wordlist-it';
import {
  DEFAULT_PASSPHRASE,
  PASSPHRASE_MAX_WORDS,
  PASSPHRASE_MIN_WORDS,
  PASSPHRASE_WARN_BITS,
  generatePassphrase,
  passphraseEntropyBits,
  type PassphraseOptions,
} from '../../core/passphrase';
import { api, run } from '../lib/api';
import Info from './Info';
import StrengthMeter from './StrengthMeter';

const STORAGE_KEY = 'vp.passphrase.options'; // preferenze non sensibili
const SEPARATORS: { value: string; label: string }[] = [
  { value: '-', label: 'Trattino  -' },
  { value: ' ', label: 'Spazio' },
  { value: '.', label: 'Punto  .' },
  { value: '_', label: 'Sottolineato  _' },
  { value: '', label: 'Nessuno' },
];

function loadOptions(): PassphraseOptions {
  try {
    const raw = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? 'null',
    ) as Partial<PassphraseOptions> | null;
    if (raw) {
      const merged = { ...DEFAULT_PASSPHRASE, ...raw };
      passphraseEntropyBits(merged, WORDLIST_IT.length); // lancia se i valori salvati non sono validi
      return merged;
    }
  } catch {
    /* preferenze assenti o non valide */
  }
  return DEFAULT_PASSPHRASE;
}

/** Generatore di frasi di accesso: parole italiane scelte a caso, lunghezza e separatore a piacere. */
export default function PassphraseGenerator({
  canUse,
  onUse,
  onNotify,
}: {
  canUse: boolean;
  onUse: (value: string) => void;
  onNotify: (m: string) => void;
}) {
  const [options, setOptions] = useState<PassphraseOptions>(loadOptions);
  const [phrase, setPhrase] = useState(() => generatePassphrase(options, WORDLIST_IT));

  function change(patch: Partial<PassphraseOptions>) {
    const next = { ...options, ...patch };
    try {
      setPhrase(generatePassphrase(next, WORDLIST_IT));
    } catch {
      return;
    }
    setOptions(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  const bits = passphraseEntropyBits(options, WORDLIST_IT.length);

  async function copy() {
    const r = await run(api.copyText(phrase));
    onNotify(
      r.error !== undefined
        ? r.error
        : `Passphrase copiata. Verrà cancellata dagli appunti tra ${r.data.clearsInSeconds} secondi.`,
    );
  }

  return (
    <>
      <code className="generated selectable" data-testid="generated-phrase">
        {phrase}
      </code>
      <StrengthMeter password={phrase} bits={Math.round(bits)} />
      {bits < PASSPHRASE_WARN_BITS && (
        <p className="error small-text">
          Passphrase corta ({Math.round(bits)} bit): aggiungi parole.
        </p>
      )}
      <div className="row">
        <button
          className="btn primary"
          onClick={() => setPhrase(generatePassphrase(options, WORDLIST_IT))}
          data-tip="Crea una nuova frase con parole italiane scelte a caso"
        >
          Genera
        </button>
        <button
          className="btn"
          onClick={copy}
          data-tip="Copia la frase negli appunti (verrà cancellata in automatico)"
        >
          Copia
        </button>
        <button
          className="btn"
          onClick={() => onUse(phrase)}
          disabled={!canUse}
          data-tip={
            canUse
              ? 'Inserisce questa frase nel modulo aperto (poi ricordati di salvare)'
              : 'Prima apri una voce in modifica o creane una nuova: poi potrai inserire qui la frase'
          }
        >
          Usa questa
        </button>
      </div>
      <div className="field">
        <label htmlFor="pp-words">
          Parole: <strong>{options.words}</strong>
          <Info text="Ogni parola aggiunge sicurezza. Con 6 o più parole la frase è molto robusta." />
        </label>
        <input
          id="pp-words"
          type="range"
          min={PASSPHRASE_MIN_WORDS}
          max={PASSPHRASE_MAX_WORDS}
          value={options.words}
          onChange={(e) => change({ words: Number(e.target.value) })}
        />
      </div>
      <div className="field">
        <label htmlFor="pp-sep">
          Separatore
          <Info text="Il simbolo messo tra una parola e la successiva (o nessuno)." />
        </label>
        <select
          id="pp-sep"
          value={options.separator}
          onChange={(e) => change({ separator: e.target.value })}
        >
          {SEPARATORS.map((s) => (
            <option key={s.label} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
      <label
        className="check compact"
        data-tip="Scrive in maiuscolo la prima lettera di ogni parola: alcuni siti richiedono almeno una maiuscola"
      >
        <input
          type="checkbox"
          checked={options.capitalize}
          onChange={(e) => change({ capitalize: e.target.checked })}
        />
        Iniziali maiuscole
      </label>
      <label
        className="check compact"
        data-tip="Aggiunge due cifre in fondo: alcuni siti richiedono almeno un numero"
      >
        <input
          type="checkbox"
          checked={options.addNumber}
          onChange={(e) => change({ addNumber: e.target.checked })}
        />
        Numero finale di due cifre
      </label>
      <p className="muted small-text">
        {WORDLIST_IT.length} parole italiane: ogni parola vale 11 bit. Consigliate almeno 6 parole.
      </p>
    </>
  );
}
