import { useEffect, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { api, run } from '../lib/api';
import DialogHead from './DialogHead';
import PasswordField from './PasswordField';
import StrengthMeter from './StrengthMeter';

const MIN_LENGTH = 12;

/** Cambio della master password: vecchia password e nuova (due volte). Dati e recovery key restano validi. */
export default function ChangePasswordDialog({
  onClose,
  onDone,
}: {
  onClose: () => void;
  onDone: (m: string) => void;
}) {
  const { t } = useTranslation();
  const [oldPw, setOldPw] = useState('');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const valid = oldPw !== '' && [...pw].length >= MIN_LENGTH && pw === pw2;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      if (!busy) onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose, busy]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const r = await run(api.changeMasterPassword(oldPw, pw));
    setBusy(false);
    if (r.error !== undefined) return setError(r.error);
    setDone(true);
  }

  return (
    <div
      className="overlay"
      role="presentation"
      onMouseDown={(e) => e.target === e.currentTarget && !busy && onClose()}
    >
      <form
        className="card dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cp-title"
        onSubmit={submit}
      >
        <DialogHead
          id="cp-title"
          title={t('Cambia la master password')}
          subtitle={t(
            'Serve la password attuale. I dati e la recovery key restano validi; i vecchi backup richiedono comunque la password con cui sono stati creati.',
          )}
          onClose={onClose}
          disabled={busy}
        />
        {done ? (
          <>
            <p className="notice" role="status">
              ✓ {t('Master password cambiata. I tuoi dati e la recovery key restano validi.')}
            </p>
            <div className="row end">
              <button
                type="button"
                className="btn primary"
                autoFocus
                onClick={() => {
                  onDone(
                    t('Master password cambiata. I tuoi dati e la recovery key restano validi.'),
                  );
                  onClose();
                }}
              >
                {t('Chiudi')}
              </button>
            </div>
          </>
        ) : (
          <>
            <PasswordField
              id="cp-old"
              label={t('Master password attuale')}
              tip={t('La password con cui apri il vault adesso.')}
              value={oldPw}
              onChange={(e) => setOldPw(e.target.value)}
              autoFocus
            />
            <PasswordField
              id="cp-new"
              label={t('Nuova master password')}
              tip={t(
                'Una frase lunga è meglio di una parola complicata: almeno 12 caratteri. Non può essere recuperata se la dimentichi.',
              )}
              value={pw}
              onChange={(e) => setPw(e.target.value)}
            />
            <StrengthMeter password={pw} />
            <PasswordField
              id="cp-new2"
              label={t('Ripeti la nuova master password')}
              tip={t('Riscrivila per essere sicuro di non aver sbagliato a digitare.')}
              value={pw2}
              onChange={(e) => setPw2(e.target.value)}
            />
            {pw !== '' && [...pw].length < MIN_LENGTH && (
              <p className="error">
                {t('La nuova master password deve avere almeno 12 caratteri.')}
              </p>
            )}
            {pw2 && pw !== pw2 && <p className="error">{t('Le due password non coincidono.')}</p>}
            {error && <p className="error">{error}</p>}
            <div className="row end">
              <button type="button" className="btn ghost" onClick={onClose} disabled={busy}>
                {t('Annulla')}
              </button>
              <button
                className="btn primary"
                disabled={busy || !valid}
                data-tip={t('Servono almeno 12 caratteri e le due password devono coincidere')}
              >
                {busy ? t('Cifratura in corso…') : t('Cambia password')}
              </button>
            </div>
          </>
        )}
      </form>
    </div>
  );
}
