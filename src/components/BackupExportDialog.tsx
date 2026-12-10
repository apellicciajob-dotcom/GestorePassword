import { useEffect, useState, type FormEvent } from 'react';
import { api, run } from '../lib/api';
import DialogHead from './DialogHead';
import PasswordField from './PasswordField';
import { useTranslation } from 'react-i18next';

/** Esportazione: richiede di nuovo la master password (anche a vault sbloccato) e fa scegliere la cartella. */
export default function BackupExportDialog({
  onClose,
  onDone,
}: {
  onClose: () => void;
  onDone: (m: string) => void;
}) {
  const { t } = useTranslation();
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [folder, setFolder] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void run(api.getSettings()).then((r) => {
      if (!cancelled && r.error === undefined) setFolder(r.data.backupDir);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !busy && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, busy]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const r = await run(api.exportBackup(pw));
    setBusy(false);
    if (r.error !== undefined) return setError(r.error);
    if (!r.data.saved) return; // annullato nella finestra di salvataggio: si può riprovare
    onDone(
      t('Backup salvato ({{entries}} voci): {{v1}}', {
        entries: r.data.entries,
        v1: r.data.location ?? '',
      }),
    );
    onClose();
  }

  return (
    <div
      className="overlay"
      role="presentation"
      onMouseDown={(e) => e.target === e.currentTarget && !busy && onClose()}
    >
      <form
        className="card dialog wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bk-title"
        onSubmit={submit}
      >
        <DialogHead
          id="bk-title"
          title={t('Esporta backup cifrato')}
          onClose={onClose}
          disabled={busy}
        />
        <p>
          {t(
            'Il file è cifrato con la tua master password e contiene tutte le voci (cestino compreso). Dopo aver confermato scegli tu la cartella: anche un disco di rete o il NAS.',
          )}
        </p>
        {folder !== null && (
          <p className="notice">
            {t('La finestra di salvataggio si aprirà in:')}{' '}
            <strong>{folder === '' ? t('Download di Windows') : folder}</strong>
            {folder === '' && (
              <span className="muted small-text">
                {' '}
                {t('(puoi scegliere una cartella predefinita da Impostazioni)')}
              </span>
            )}
          </p>
        )}
        <PasswordField
          id="bk-pw"
          label={t('Reinserisci la master password')}
          tip={t(
            'Per sicurezza la chiediamo di nuovo anche se il vault è già aperto. Il backup viene cifrato con questa password.',
          )}
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          autoFocus
        />
        <p className="muted small-text">
          {t(
            'Per ripristinare servirà questa stessa password. Se in futuro cambi la master password, i vecchi backup richiedono comunque quella con cui sono stati creati.',
          )}
        </p>
        {error && <p className="error">{error}</p>}
        <div className="row end">
          <button type="button" className="btn ghost" onClick={onClose} disabled={busy}>
            {t('Annulla')}
          </button>
          <button className="btn primary" disabled={busy || pw === ''}>
            {busy ? t('Cifratura in corso…') : t('Scegli dove salvare…')}
          </button>
        </div>
      </form>
    </div>
  );
}
