import { useState, type FormEvent } from 'react';
import type { VaultStatus } from '../../core/api';
import PasswordField from '../components/PasswordField';
import Brand from '../components/Brand';
import SecondFactorBadge from '../components/SecondFactorBadge';
import StrengthMeter from '../components/StrengthMeter';
import { api, run } from '../lib/api';
import { useTranslation, Trans } from 'react-i18next';

const MIN_LENGTH = 12;

/** Primo avvio: scelta della master password, poi mostra la recovery key (obbligatoria). */
export default function SetupScreen({
  status,
  onDone,
}: {
  status: VaultStatus;
  onDone: (s: VaultStatus) => void;
}) {
  const { t } = useTranslation();
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [recovery, setRecovery] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const valid = [...pw].length >= MIN_LENGTH && pw === pw2;

  async function create(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const r = await run(api.beginSetup(pw));
    setBusy(false);
    if (r.error !== undefined) return setError(r.error);
    setRecovery(r.data.recoveryKey);
  }

  async function confirm() {
    setBusy(true);
    const r = await run(api.confirmSetup());
    setBusy(false);
    if (r.error !== undefined) return setError(r.error);
    setRecovery(null);
    setPw('');
    setPw2('');
    onDone(r.data);
  }

  async function back() {
    await run(api.cancelSetup());
    setRecovery(null);
    setSaved(false);
  }

  async function copyKey() {
    // La copia passa dal processo principale, che svuota gli appunti dopo 30 secondi.
    const r = await run(api.copyText(recovery ?? ''));
    if (r.error !== undefined)
      return setError(t('Copia non riuscita: seleziona la chiave con il mouse e usa Ctrl+C.'));
    setCopied(true);
  }

  if (recovery) {
    return (
      <main className="center">
        <section className="card wide">
          <h1>{t('Salva la tua recovery key')}</h1>
          <p>
            <Trans
              i18nKey={
                'Serve se il secondo fattore (volto, impronta o PIN del PC) non sarà più disponibile, ad esempio dopo un cambio di PC. <strong>Non verrà mostrata di nuovo.</strong> Conservala fuori dal PC (carta, NAS, altro backup sicuro). Chi ha la recovery key <em>e</em> la master password può aprire il vault.'
              }
              defaults={
                'Serve se il secondo fattore (volto, impronta o PIN del PC) non sarà più disponibile, ad esempio dopo un cambio di PC. <strong>Non verrà mostrata di nuovo.</strong> Conservala fuori dal PC (carta, NAS, altro backup sicuro). Chi ha la recovery key <em>e</em> la master password può aprire il vault.'
              }
              components={{ strong: <strong />, em: <em /> }}
            />
          </p>
          <code className="recovery" data-testid="recovery-key">
            {recovery}
          </code>
          <div className="row">
            <button
              className="btn"
              onClick={copyKey}
              data-tip={t(
                'Copia la chiave negli appunti (si cancellano dopo 30 secondi): incollala subito dove la conservi',
              )}
            >
              {copied ? t('Copiata ✓') : t('Copia')}
            </button>
          </div>
          <label className="check">
            <input type="checkbox" checked={saved} onChange={(e) => setSaved(e.target.checked)} />
            {t('Ho salvato la recovery key in un posto sicuro')}
          </label>
          {error && <p className="error">{error}</p>}
          <div className="row end">
            <button
              className="btn ghost"
              onClick={back}
              disabled={busy}
              data-tip={t('Torna alla scelta della master password')}
            >
              {t('Indietro')}
            </button>
            <button
              className="btn primary"
              onClick={confirm}
              disabled={!saved || busy}
              data-tip={
                saved
                  ? t('Completa la creazione del vault')
                  : t('Spunta prima la casella: hai salvato la recovery key?')
              }
            >
              {busy ? t('Salvataggio…') : t('Continua')}
            </button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="center">
      <form className="card" onSubmit={create}>
        <Brand large full />
        <h1>{t('Benvenuto in ApexCore Password Manager')}</h1>
        <SecondFactorBadge status={status.secondFactor} />
        <p>
          <Trans
            i18nKey={
              "Scegli la <strong>master password</strong>: è l'unica che dovrai ricordare e <strong>non può essere recuperata</strong> se la dimentichi. Meglio una frase lunga (almeno {{MIN_LENGTH}} caratteri)."
            }
            defaults={
              "Scegli la <strong>master password</strong>: è l'unica che dovrai ricordare e <strong>non può essere recuperata</strong> se la dimentichi. Meglio una frase lunga (almeno {{MIN_LENGTH}} caratteri)."
            }
            values={{ MIN_LENGTH }}
            components={{ strong: <strong /> }}
          />
        </p>
        <PasswordField
          id="pw"
          label={t('Master password')}
          tip={t(
            'Una frase lunga è meglio di una parola complicata: almeno 12 caratteri. Non può essere recuperata se la dimentichi.',
          )}
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          autoFocus
        />
        <StrengthMeter password={pw} />
        <PasswordField
          id="pw2"
          label={t('Ripeti la master password')}
          tip={t('Riscrivila per essere sicuro di non aver sbagliato a digitare.')}
          value={pw2}
          onChange={(e) => setPw2(e.target.value)}
        />
        {pw2 && pw !== pw2 && <p className="error">{t('Le due password non coincidono.')}</p>}
        {error && <p className="error">{error}</p>}
        <button
          className="btn primary block"
          disabled={!valid || busy}
          data-tip={
            valid
              ? t('Crea il vault cifrato con questa master password')
              : t('Servono almeno 12 caratteri e le due password devono coincidere')
          }
        >
          {busy ? t('Creazione in corso…') : t('Crea il vault')}
        </button>
      </form>
    </main>
  );
}
