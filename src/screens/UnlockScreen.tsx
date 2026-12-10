import { useState, type FormEvent } from 'react';
import type { VaultStatus } from '../../core/api';
import PasswordField from '../components/PasswordField';
import Brand from '../components/Brand';
import Info from '../components/Info';
import SecondFactorBadge from '../components/SecondFactorBadge';
import { api, run } from '../lib/api';
import { useTranslation } from 'react-i18next';

/**
 * Sblocco con master password. Se il secondo fattore è attivo mostra i due passaggi;
 * in modalità degradata nasconde il passaggio e mostra l'avviso "Secondo fattore non attivo".
 */
export default function UnlockScreen({
  status,
  notice = '',
  onDone,
}: {
  status: VaultStatus;
  notice?: string;
  onDone: (s: VaultStatus) => void;
}) {
  const { t } = useTranslation();
  const [pw, setPw] = useState('');
  const [recoveryKey, setRecoveryKey] = useState('');
  const [useRecovery, setUseRecovery] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [needRecovery, setNeedRecovery] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const r = await run(useRecovery ? api.unlockWithRecovery(pw, recoveryKey) : api.unlock(pw));
    setBusy(false);
    if (r.error !== undefined) {
      if (r.code === 'SECOND_FACTOR_UNAVAILABLE') setNeedRecovery(true);
      setPw('');
      return setError(r.error);
    }
    setPw('');
    setRecoveryKey('');
    onDone(r.data);
  }

  return (
    <main className="center">
      <form className="card auth" onSubmit={submit}>
        <Brand large full />
        <h1>{t('Bentornato')}</h1>
        <p className="muted">{t('Inserisci la master password per aprire il tuo vault.')}</p>
        <SecondFactorBadge status={status.secondFactor} />
        {notice && (
          <p className="notice" role="status">
            {notice}
          </p>
        )}
        {status.secondFactor.active && (
          <ol className="steps" aria-label={t('Passaggi di sblocco')}>
            <li className="current">{t('1 · Master password')}</li>
            <li>{t('2 · Verifica del dispositivo')}</li>
          </ol>
        )}
        <PasswordField
          id="pw"
          label={t('Master password')}
          tip={t(
            'L’unica password da ricordare: apre tutto il vault. Se la dimentichi non si può recuperare.',
          )}
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          autoFocus
        />
        {useRecovery && (
          <div className="field">
            <label htmlFor="rk">
              {t('Recovery key')}
              <Info
                text={t(
                  'Il codice di emergenza che ti è stato mostrato alla creazione del vault: serve se il secondo fattore (Windows Hello) non è più disponibile.',
                )}
              />
            </label>
            <input
              id="rk"
              value={recoveryKey}
              onChange={(e) => setRecoveryKey(e.target.value)}
              spellCheck={false}
              autoComplete="off"
              placeholder={t('XXXX-XXXX-…')}
            />
          </div>
        )}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button
          className="btn primary block"
          disabled={!pw || busy || (useRecovery && !recoveryKey)}
          data-tip={t('Apre il vault dopo aver verificato la master password')}
        >
          {busy ? t('Verifica in corso…') : t('Sblocca')}
        </button>
        {(needRecovery || useRecovery) && (
          <button
            type="button"
            className="btn link"
            onClick={() => setUseRecovery((v) => !v)}
            data-tip={t('Sblocca con il codice di emergenza, se il secondo fattore non funziona')}
          >
            {useRecovery ? t('Torna allo sblocco normale') : t('Usa la recovery key')}
          </button>
        )}
      </form>
    </main>
  );
}
