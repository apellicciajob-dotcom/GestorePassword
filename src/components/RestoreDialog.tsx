import { useEffect, useState, type FormEvent } from 'react';
import type { RestorePreview } from '../../core/api';
import { api, run } from '../lib/api';
import DialogHead from './DialogHead';
import PasswordField from './PasswordField';
import { useTranslation, Trans } from 'react-i18next';

/** Ripristino in 3 passi: file, password del backup (anteprima, nulla viene toccato), conferma. */
export default function RestoreDialog({
  onClose,
  onDone,
}: {
  onClose: () => void;
  onDone: (m: string) => void;
}) {
  const { t, i18n } = useTranslation();
  const [fileName, setFileName] = useState<string | null>(null);
  const [pw, setPw] = useState('');
  const [preview, setPreview] = useState<RestorePreview | null>(null);
  const [mode, setMode] = useState<'merge' | 'replace'>('merge');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const close = () => {
    void api.restoreCancel();
    onClose();
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !busy && close();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busy]);

  async function pick() {
    setError('');
    const r = await run(api.restorePick());
    if (r.error !== undefined) return setError(r.error);
    if (r.data) {
      setFileName(r.data.fileName);
      setPreview(null);
      setPw('');
    }
  }

  async function check(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const r = await run(api.restorePreview(pw));
    setBusy(false);
    if (r.error !== undefined) return setError(r.error); // password errata: il vault attuale non è stato toccato
    setPreview(r.data);
    setPw('');
  }

  async function confirm() {
    setBusy(true);
    const r = await run(api.restoreConfirm(mode));
    setBusy(false);
    if (r.error !== undefined) return setError(r.error);
    onDone(
      mode === 'merge'
        ? t('Ripristino completato: {{added}} voci aggiunte, {{updated}} aggiornate.', {
            added: r.data.added,
            updated: r.data.updated,
          })
        : t(
            'Vault sostituito con il backup ({{total}} voci). Copia del vault precedente conservata accanto a vault.enc.',
            { total: r.data.total },
          ),
    );
    onClose();
  }

  return (
    <div
      className="overlay"
      role="presentation"
      onMouseDown={(e) => e.target === e.currentTarget && !busy && close()}
    >
      <div className="card dialog wide" role="dialog" aria-modal="true" aria-labelledby="rs-title">
        <DialogHead
          id="rs-title"
          title={t('Ripristina da backup')}
          onClose={close}
          disabled={busy}
        />
        {!fileName && (
          <>
            <p>
              {t(
                'Scegli un file .vpbackup. Fino alla tua conferma finale il vault attuale non viene modificato.',
              )}
            </p>
            {error && <p className="error">{error}</p>}
            <div className="row end">
              <button className="btn ghost" onClick={close}>
                {t('Annulla')}
              </button>
              <button className="btn primary" onClick={pick}>
                {t('Scegli file…')}
              </button>
            </div>
          </>
        )}
        {fileName && !preview && (
          <form onSubmit={check}>
            <p>
              {t('File:')} <strong>{fileName}</strong>
            </p>
            <PasswordField
              id="rs-pw"
              label={t('Password del backup')}
              tip={t(
                'La master password che avevi quando hai creato il backup (può essere diversa da quella di adesso).',
              )}
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              autoFocus
            />
            <p className="muted small-text">
              {t(
                'È la master password in uso quando è stato creato il backup (può essere diversa da quella attuale).',
              )}
            </p>
            {error && <p className="error">{error}</p>}
            <div className="row end">
              <button type="button" className="btn ghost" onClick={pick} disabled={busy}>
                {t('Altro file…')}
              </button>
              <button type="button" className="btn ghost" onClick={close} disabled={busy}>
                {t('Annulla')}
              </button>
              <button className="btn primary" disabled={busy || pw === ''}>
                {busy ? t('Verifica in corso…') : t('Apri backup')}
              </button>
            </div>
          </form>
        )}
        {preview && (
          <>
            <p>
              {t('Backup del')}{' '}
              <strong>{new Date(preview.createdAt).toLocaleString(i18n.language)}</strong>:{' '}
              {preview.entries} {t('voci')}
              {preview.trashed > 0
                ? t(' (+ {{trashed}} nel cestino)', { trashed: preview.trashed })
                : ''}
              .
            </p>
            <fieldset className="radio-row column">
              <legend className="label-like">{t('Come ripristinare')}</legend>
              <label
                data-tip={t(
                  'Sicuro: aggiunge le voci mancanti e tiene la copia più recente. Non toglie niente.',
                )}
              >
                <input
                  type="radio"
                  name="rs-mode"
                  checked={mode === 'merge'}
                  onChange={() => setMode('merge')}
                />
                <span>
                  <Trans
                    i18nKey={
                      '<strong>Unisci</strong> (consigliato): aggiunge {{added}} voci mancanti e aggiorna {{updated}} con la copia più recente; non elimina nulla.'
                    }
                    defaults={
                      '<strong>Unisci</strong> (consigliato): aggiunge {{added}} voci mancanti e aggiorna {{updated}} con la copia più recente; non elimina nulla.'
                    }
                    values={{ added: preview.added, updated: preview.updated }}
                    components={{ strong: <strong /> }}
                  />
                </span>
              </label>
              <label
                data-tip={t(
                  'Attenzione: il vault diventa identico al backup. Le voci create dopo il backup andrebbero perse (resta una copia del file attuale).',
                )}
              >
                <input
                  type="radio"
                  name="rs-mode"
                  checked={mode === 'replace'}
                  onChange={() => setMode('replace')}
                />
                <span>
                  <Trans
                    i18nKey={
                      '<strong>Sostituisci tutto</strong>: il vault diventa identico al backup. Le voci attuali non presenti nel backup vanno perse (una copia del file attuale viene conservata).'
                    }
                    defaults={
                      '<strong>Sostituisci tutto</strong>: il vault diventa identico al backup. Le voci attuali non presenti nel backup vanno perse (una copia del file attuale viene conservata).'
                    }
                    components={{ strong: <strong /> }}
                  />
                </span>
              </label>
            </fieldset>
            {error && <p className="error">{error}</p>}
            <div className="row end">
              <button className="btn ghost" onClick={close} disabled={busy}>
                {t('Annulla')}
              </button>
              <button
                className={`btn ${mode === 'replace' ? 'danger' : 'primary'}`}
                onClick={confirm}
                disabled={busy}
              >
                {mode === 'replace' ? t('Sostituisci il vault') : t('Unisci al vault')}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
