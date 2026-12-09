import { useEffect, type ReactNode } from 'react';
import DialogHead from './DialogHead';
import Icon, { type IconName } from './Icon';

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
    title: 'Esporta',
    help: 'Porta i tuoi dati fuori da ApexVault.',
    items: [
      {
        action: 'export',
        icon: 'data',
        title: 'Esporta backup cifrato',
        text: 'Copia di sicurezza (.vpbackup) protetta dalla master password: per ripristinare il vault.',
        tip: 'Crea un file di backup protetto dalla master password: conservalo in un posto sicuro (NAS, chiavetta)',
      },
      {
        action: 'exportCsv',
        icon: 'eye',
        title: 'Esporta in CSV (in chiaro)',
        text: 'Elenco leggibile con le password in chiaro, per stamparlo o passare a un altro gestore.',
        tip: 'Attenzione: il file non è cifrato. Chiede la master password e va cancellato appena non serve più.',
        warn: true,
      },
    ],
  },
  {
    title: 'Importa e ripristina',
    help: 'Porta dentro ApexVault dati che hai già.',
    items: [
      {
        action: 'import',
        icon: 'plus',
        title: 'Importa da CSV o Excel',
        text: 'Da Chrome, Edge, Firefox, oppure dal nostro modello compilato.',
        tip: 'Porta nel vault le password salvate in Chrome, Edge o Firefox (file CSV), oppure un elenco compilato col nostro modello (CSV o Excel)',
      },
      {
        action: 'restore',
        icon: 'back',
        title: 'Ripristina da backup',
        text: 'Unisci o sostituisci con un file .vpbackup. Il vault attuale resta intatto finché non confermi.',
        tip: 'Recupera le voci da un file .vpbackup: puoi unirle a quelle attuali o sostituire tutto',
      },
    ],
  },
  {
    title: 'Sicurezza',
    help: 'Controlla la qualità delle tue password.',
    items: [
      {
        action: 'audit',
        icon: 'shield',
        title: 'Audit delle password',
        text: 'Segnala password deboli, riutilizzate o vecchie. Solo segnalazione.',
        tip: 'Controlla il vault e ti dice quali password sono deboli, riutilizzate o vecchie. Non cambia nulla da solo.',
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
        <DialogHead id="data-title" title="Dati" onClose={onClose} />
        {SECTIONS.map((s) => (
          <Section key={s.title} title={s.title} help={s.help}>
            {s.items.map((c) => (
              <button
                key={c.action}
                className={`type-card ${c.warn ? 'warn' : ''}`}
                onClick={() => onChoose(c.action)}
                data-tip={c.tip}
              >
                <strong>
                  <Icon name={c.icon} /> {c.title}
                </strong>
                <small>{c.text}</small>
              </button>
            ))}
          </Section>
        ))}
        <div className="row end">
          <button className="btn ghost" onClick={onClose}>
            Chiudi
          </button>
        </div>
      </div>
    </div>
  );
}
