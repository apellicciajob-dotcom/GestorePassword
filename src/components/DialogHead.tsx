import Icon from './Icon';
import { useTranslation } from 'react-i18next';

/** Intestazione comune delle finestre: titolo e un "Torna al Vault" sempre visibile (Esc fa lo stesso). */
export default function DialogHead({
  id,
  title,
  subtitle,
  onClose,
  disabled = false,
}: {
  id: string;
  title: string;
  subtitle?: string;
  onClose: () => void;
  disabled?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <header className="dialog-head">
      <button
        type="button"
        className="btn ghost small dialog-close"
        onClick={onClose}
        disabled={disabled}
        aria-label={t('Chiudi')}
        data-tip={t('Chiudi')}
      >
        <Icon name="close" size={18} />
      </button>
      <button
        type="button"
        className="btn ghost small back"
        onClick={onClose}
        disabled={disabled}
        data-tip={t('Chiude questa finestra e torna all’elenco delle voci (scorciatoia: Esc)')}
      >
        <Icon name="back" size={15} /> {t('Torna al Vault')}
      </button>
      <h2 id={id}>{title}</h2>
      {subtitle && <p className="muted small-text">{subtitle}</p>}
    </header>
  );
}
