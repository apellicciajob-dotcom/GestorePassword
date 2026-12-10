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
import Info from './Info';
import PassphraseGenerator from './PassphraseGenerator';
import StrengthMeter from './StrengthMeter';
import { useTranslation } from 'react-i18next';
import { msg } from '../../core/i18n';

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
  const { t } = useTranslation();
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
        : t('Password copiata. Verrà cancellata dagli appunti tra {{clearsInSeconds}} secondi.', {
            clearsInSeconds: r.data.clearsInSeconds,
          }),
    );
  }

  const activeCount = [options.lower, options.upper, options.digits, options.symbols].filter(
    Boolean,
  ).length;
  const toggle = (key: 'lower' | 'upper' | 'digits' | 'symbols', label: string, tip: string) => (
    <label className="check compact" data-tip={tip}>
      <input
        type="checkbox"
        checked={options[key]}
        disabled={options[key] && activeCount === 1} // almeno una classe deve restare attiva
        onChange={(e) => change({ [key]: e.target.checked })}
      />
      {t(label)}
    </label>
  );

  return (
    <aside className="generator" aria-label={t('Generatore di password')}>
      <div className="row between">
        <h2>{t('Generatore')}</h2>
        <button
          className="btn ghost small"
          onClick={onClose}
          aria-label={t('Chiudi il generatore')}
          data-tip={t('Nasconde il pannello del generatore')}
        >
          {t('Chiudi')}
        </button>
      </div>

      <div className="type-filter tabs" role="tablist" aria-label={t('Tipo di generatore')}>
        {(['password', 'passphrase'] as const).map((m) => (
          <button
            key={m}
            role="tab"
            aria-selected={mode === m}
            className={`chip ${mode === m ? 'on' : ''}`}
            data-tip={
              m === 'password'
                ? t(
                    'Sequenza casuale di lettere, numeri e simboli: la più sicura, ma difficile da ricordare',
                  )
                : t(
                    'Più parole italiane casuali: facile da ricordare e da digitare, ottima come master password',
                  )
            }
            onClick={() => setMode(m)}
          >
            {m === 'password' ? t('Password casuale') : t('Passphrase')}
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
            <button
              className="btn primary"
              onClick={() => setPassword(generatePassword(options))}
              data-tip={t('Crea una nuova password casuale con le opzioni scelte sotto')}
            >
              {t('Genera')}
            </button>
            <button
              className="btn"
              onClick={copy}
              data-tip={t('Copia la password negli appunti (verrà cancellata in automatico)')}
            >
              {t('Copia')}
            </button>
            <button
              className="btn"
              onClick={() => onUse(password)}
              disabled={!canUse}
              data-tip={
                canUse
                  ? t('Inserisce questa password nel modulo aperto (poi ricordati di salvare)')
                  : t(
                      'Prima apri una voce in modifica o creane una nuova: poi potrai inserire qui la password',
                    )
              }
            >
              {t('Usa questa')}
            </button>
          </div>

          <div className="field">
            <label htmlFor="g-len">
              {t('Lunghezza:')} <strong>{options.length}</strong>
              <Info
                text={t(
                  'Più è lunga, più è sicura. Per un account importante usa almeno 16 caratteri.',
                )}
              />
            </label>
            <div className="input-group">
              <input
                id="g-len"
                type="range"
                data-tip={t('Trascina per scegliere la lunghezza')}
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
                aria-label={t('Lunghezza (numero)')}
                onChange={(e) => {
                  const n = Math.round(Number(e.target.value));
                  if (n >= MIN_LENGTH && n <= MAX_LENGTH) change({ length: n });
                }}
              />
            </div>
          </div>
          {toggle('upper', msg('Maiuscole (A-Z)'), t('Include lettere maiuscole'))}
          {toggle('lower', msg('Minuscole (a-z)'), t('Include lettere minuscole'))}
          {toggle('digits', msg('Numeri (0-9)'), t('Include cifre da 0 a 9'))}
          {toggle(
            'symbols',
            msg('Simboli (!@#$…)'),
            t('Include simboli: rendono la password più robusta, ma alcuni siti non li accettano'),
          )}
          <label
            className="check compact"
            data-tip={t(
              'Toglie i caratteri che si confondono a occhio (I, l, 1, |, O, 0, o): utile se devi ricopiare la password a mano',
            )}
          >
            <input
              type="checkbox"
              checked={options.excludeAmbiguous}
              onChange={(e) => change({ excludeAmbiguous: e.target.checked })}
            />
            {t('Escludi caratteri ambigui (I l 1 | O 0 o)')}
          </label>
        </>
      )}
    </aside>
  );
}
