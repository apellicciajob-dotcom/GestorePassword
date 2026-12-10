import { useState } from 'react';
import type { TrashSummary } from '../../core/api';
import { typeDef } from '../../core/vault/types';
import EntryIcon from './EntryIcon';
import Icon from './Icon';
import { useTranslation } from 'react-i18next';

const DAY = 86_400_000;

/** Voci eliminate: recuperabili per 30 giorni, poi cancellate definitivamente. */
export default function TrashList({
  items,
  onRestore,
  onPurge,
  onEmpty,
  onBack,
}: {
  items: TrashSummary[];
  onRestore: (id: string) => void;
  onPurge: (id: string) => void;
  onEmpty: () => void;
  onBack: () => void;
}) {
  const { t } = useTranslation();
  const [now] = useState(() => Date.now());
  const [confirmEmpty, setConfirmEmpty] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  return (
    <>
      <div className="trash-tools">
        <button
          className="btn small"
          onClick={onBack}
          data-tip={t('Esce dal Cestino e torna all’elenco delle voci')}
        >
          <Icon name="back" size={14} /> {t('Torna al Vault')}
        </button>
        <strong
          data-tip={t(
            'Le voci eliminate restano qui 30 giorni: puoi ripristinarle, poi spariscono per sempre',
          )}
        >
          {t('Cestino')}
        </strong>
        <span className="spacer" />
        {confirmEmpty ? (
          <>
            <button
              className="btn small ghost"
              onClick={() => setConfirmEmpty(false)}
              data-tip={t('Annulla: il Cestino resta com’è')}
            >
              {t('No')}
            </button>
            <button
              className="btn small danger"
              onClick={onEmpty}
              data-tip={t('Elimina per sempre tutte le voci del Cestino. Non si può annullare.')}
            >
              {t('Elimina tutto')}
            </button>
          </>
        ) : (
          <button
            className="btn small ghost danger-text"
            onClick={() => setConfirmEmpty(true)}
            disabled={items.length === 0}
            data-tip={t('Elimina definitivamente tutte le voci del Cestino (ti chiederà conferma)')}
          >
            {t('Svuota')}
          </button>
        )}
      </div>
      {items.length === 0 ? (
        <p className="muted pad">
          {t('Il cestino è vuoto. Le voci eliminate restano qui 30 giorni.')}
        </p>
      ) : (
        <ul className="entry-list" aria-label={t('Cestino')}>
          {items.map((item) => {
            const days = Math.max(0, Math.ceil((item.purgeAt - now) / DAY));
            return (
              <li key={item.id} className="trash-item">
                <EntryIcon entry={item} />
                <span className="entry-text">
                  <strong>{item.name}</strong>
                  <small>
                    {t(typeDef(item.type).label)} ·{' '}
                    {days === 1
                      ? t('eliminata definitivamente tra 1 giorno')
                      : t('eliminata definitivamente tra {{n}} giorni', { n: days })}
                  </small>
                </span>
                {confirmId === item.id ? (
                  <>
                    <button className="btn small ghost" onClick={() => setConfirmId(null)}>
                      {t('No')}
                    </button>
                    <button
                      className="btn small danger"
                      onClick={() => onPurge(item.id)}
                      data-tip={t('Conferma: elimina per sempre questa voce')}
                    >
                      {t('Elimina')}
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      className="btn small"
                      onClick={() => onRestore(item.id)}
                      data-tip={t('Rimette la voce nell’elenco, com’era prima')}
                    >
                      {t('Ripristina')}
                    </button>
                    <button
                      className="btn small ghost danger-text"
                      onClick={() => setConfirmId(item.id)}
                      data-tip={t(
                        'Elimina questa voce per sempre, senza aspettare i 30 giorni (ti chiederà conferma)',
                      )}
                      aria-label={t('Elimina definitivamente {{name}}', { name: t.name })}
                    >
                      {t('Elimina')}
                    </button>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
