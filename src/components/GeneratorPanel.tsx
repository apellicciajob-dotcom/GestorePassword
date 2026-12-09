import { useState } from 'react';
import {
  DEFAULT_OPTIONS,
  MAX_LENGTH,
  MIN_LENGTH,
  generatePassword,
  generatorEntropyBits,
  type GeneratorOptions,
} from '../../core/generator';
import { api, run } from '../lib/api';
import PassphraseGenerator from './PassphraseGenerator';
import StrengthMeter from './StrengthMeter';

const STORAGE_KEY = 'vp.generator.options'; // preferenze non sensibili (mai le password)

function loadOptions(): GeneratorOptions {
  try {
    const raw = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? 'null',
    ) as Partial<GeneratorOptions> | null;
    if (raw) {
      const merged = { ...DEFAULT_OPTIONS, ...raw };
      generatorEntropyBits(merged); // lancia se i valori salvati non sono validi
      return merged;
    }
  } catch {
    /* preferenze assenti o non valide: default */
  }
  return DEFAULT_OPTIONS;
}

/** Colora cifre e simboli per leggere meglio la password (il testo resta selezionabile). */
function Colored({ text }: { text: string }) {
  return (
    <>
      {[...text].map((c, i) => (
        <span
          key={i}
          className={/[0-9]/.test(c) ? 'ch-digit' : /[A-Za-z]/.test(c) ? undefined : 'ch-symbol'}
        >
          {c}
        </span>
      ))}
    </>
  );
}

/** Pannello generatore: opzioni, barra di robustezza, Genera / Copia / Usa questa. */
export default function GeneratorPanel({
  canUse,
  onUse,
  onNotify,
  onClose,
}: {
  canUse: boolean;
  onUse: (password: string) => void;
  onNotify: (message: string) => void;
  onClose: () => void;
}) {
  const [options, setOptions] = useState<GeneratorOptions>(loadOptions);
  const [password, setPassword] = useState(() => generatePassword(options));
  const [mode, setMode] = useState<'password' | 'passphrase'>('password');

  function change(patch: Partial<GeneratorOptions>) {
    const next = { ...options, ...patch };
    try {
      setPassword(generatePassword(next));
    } catch {
      return; // combinazione non valida (es. nessuna classe): ignora la modifica
    }
    setOptions(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  async function copy() {
    const r = await run(api.copyText(password));
    onNotify(
      r.error !== undefined
        ? r.error
        : `Password copiata. Verrà cancellata dagli appunti tra ${r.data.clearsInSeconds} secondi.`,
    );
  }

  const activeCount = [options.lower, options.upper, options.digits, options.symbols].filter(
    Boolean,
  ).length;
  const toggle = (key: 'lower' | 'upper' | 'digits' | 'symbols', label: string) => (
    <label className="check compact">
      <input
        type="checkbox"
        checked={options[key]}
        disabled={options[key] && activeCount === 1} // almeno una classe deve restare attiva
        onChange={(e) => change({ [key]: e.target.checked })}
      />
      {label}
    </label>
  );

  return (
    <aside className="generator" aria-label="Generatore di password">
      <div className="row between">
        <h2>Generatore</h2>
        <button className="btn ghost small" onClick={onClose} aria-label="Chiudi il generatore">
          Chiudi
        </button>
      </div>

      <div className="type-filter tabs" role="tablist" aria-label="Tipo di generatore">
        {(['password', 'passphrase'] as const).map((m) => (
          <button
            key={m}
            role="tab"
            aria-selected={mode === m}
            className={`chip ${mode === m ? 'on' : ''}`}
            onClick={() => setMode(m)}
          >
            {m === 'password' ? 'Password casuale' : 'Passphrase'}
          </button>
        ))}
      </div>
      {mode === 'passphrase' ? (
        <PassphraseGenerator canUse={canUse} onUse={onUse} onNotify={onNotify} />
      ) : (
        <>
          <code className="generated selectable" data-testid="generated">
            <Colored text={password} />
          </code>
          <StrengthMeter password={password} bits={generatorEntropyBits(options)} />

          <div className="row">
            <button className="btn primary" onClick={() => setPassword(generatePassword(options))}>
              Genera
            </button>
            <button className="btn" onClick={copy}>
              Copia
            </button>
            <button
              className="btn"
              onClick={() => onUse(password)}
              disabled={!canUse}
              title={canUse ? undefined : 'Apri una voce in modifica per usarla'}
            >
              Usa questa
            </button>
          </div>

          <div className="field">
            <label htmlFor="g-len">
              Lunghezza: <strong>{options.length}</strong>
            </label>
            <div className="input-group">
              <input
                id="g-len"
                type="range"
                min={MIN_LENGTH}
                max={MAX_LENGTH}
                value={options.length}
                onChange={(e) => change({ length: Number(e.target.value) })}
              />
              <input
                className="num"
                type="number"
                min={MIN_LENGTH}
                max={MAX_LENGTH}
                value={options.length}
                aria-label="Lunghezza (numero)"
                onChange={(e) => {
                  const n = Math.round(Number(e.target.value));
                  if (n >= MIN_LENGTH && n <= MAX_LENGTH) change({ length: n });
                }}
              />
            </div>
          </div>
          {toggle('upper', 'Maiuscole (A-Z)')}
          {toggle('lower', 'Minuscole (a-z)')}
          {toggle('digits', 'Numeri (0-9)')}
          {toggle('symbols', 'Simboli (!@#$…)')}
          <label className="check compact">
            <input
              type="checkbox"
              checked={options.excludeAmbiguous}
              onChange={(e) => change({ excludeAmbiguous: e.target.checked })}
            />
            Escludi caratteri ambigui (I l 1 | O 0 o)
          </label>
        </>
      )}
    </aside>
  );
}
