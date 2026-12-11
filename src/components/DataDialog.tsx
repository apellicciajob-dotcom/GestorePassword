import { useEffect, type ReactNode } from 'react';
import DialogHead from './DialogHead';
import Icon, { type IconName } from './Icon';
import { useTranslation } from 'react-i18next';
import { msg } from '../../core/i18n';

export type DataAction = 'import' | 'export' | 'exportCsv' | 'restore' | 'audit';

interface Choice {
  action: DataAction;
  icon: IconName;
  title: string;
  text: string;
  tip: string;
  warn?: boolean;
}

const SECTIONS: { title: string; help: string; items: Choice[] }[] = [
  {
    title: msg('Esporta'),
    help: msg('Porta i tuoi dati fuori da ApexCore.'),
    items: [
      {
        action: 'export',
        icon: 'data',
        title: msg('Esporta backup cifrato'),
        text: msg(
          'Copia di sicurezza (.vpbackup) protetta dalla master password: per ripristinare il vault.',
        ),
        tip: msg(
          'Crea un file di backup protetto dalla master password: conservalo in un posto sicuro (NAS, chiavetta)',
        ),
      },
      {
        action: 'exportCsv',
        icon: 'eye',
        title: msg('Esporta in CSV (in chiaro)'),
        text: msg(
          'Elenco leggibile con le password in chiaro, per stamparlo o passare a un altro gestore.',
        ),
        tip: msg(
          'Attenzione: il file non è cifrato. Chiede la master password e va cancellato appena non serve più.',
        ),
        warn: true,
      },
    ],
  },
  {
    title: msg('Importa e ripristina'),
    help: msg('Porta dentro ApexCore dati che hai già.'),
    items: [
      {
        action: 'import',
        icon: 'plus',
        title: msg('Importa da CSV o Excel'),
        text: msg('Da Chrome, Edge, Firefox, oppure dal nostro modello compilato.'),
        tip: msg(
          'Porta nel vault le password salvate in Chrome, Edge o Firefox (file CSV), oppure un elenco compilato col nostro modello (CSV o Excel)',
        ),
      },
      {
        action: 'restore',
        icon: 'back',
        title: msg('Ripristina da backup'),
        text: msg(
          'Unisci o sostituisci con un file .vpbackup. Il vault attuale resta intatto finché non confermi.',
        ),
        tip: msg(
          'Recupera le voci da un file .vpbackup: puoi unirle a quelle attuali o sostituire tutto',
        ),
      },
    ],
  },
  {
    title: msg('Sicurezza'),
    help: msg('Controlla la qualità delle tue password.'),
    items: [
      {
        action: 'audit',
        icon: 'shield',
        title: msg('Audit delle password'),
        text: msg('Segnala password deboli, riutilizzate o vecchie. Solo segnalazione.'),
        tip: msg(
          'Controlla il vault e ti dice quali password sono deboli, riutilizzate o vecchie. Non cambia nulla da solo.',
        ),
      },
    ],
  },
];

function Section({ title, help, children }: { title: string; help: string; children: ReactNode }) {
  return (
    <section className="data-section" aria-label={title}>
      <h3>{title}</h3>
      <p className="muted small-text">{help}</p>
      <div className="type-grid">{children}</div>
    </section>
  );
}

/** Menu "Dati": tre sezioni (Esporta, Importa e ripristina, Sicurezza). */
export default function DataDialog({
  onChoose,
  onClose,
}: {
  onChoose: (a: DataAction) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div
      className="overlay"
      role="presentation"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="card dialog wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="data-title"
      >
        <DialogHead id="data-title" title={t('Dati')} onClose={onClose} />
        {SECTIONS.map((s) => (
          <Section key={s.title} title={t(s.title)} help={t(s.help)}>
            {s.items.map((c) => (
              <button
                key={c.action}
                className={`type-card ${c.warn ? 'warn' : ''}`}
                onClick={() => onChoose(c.action)}
                data-tip={t(c.tip)}
              >
                <strong>
                  <Icon name={c.icon} /> {t(c.title)}
                </strong>
                <small>{t(c.text)}</small>
              </button>
            ))}
          </Section>
        ))}
        <p className="muted small" data-testid="version-note">
          {t('Versione {{version}} · test aggiornamento', { version: __APP_VERSION__ })}
        </p>
        <div className="row end">
          <button className="btn ghost" onClick={onClose}>
            {t('Chiudi')}
          </button>
        </div>
      </div>
    </div>
  );
}
