import { useEffect, useMemo, useState } from 'react';
import type { EntrySummary } from '../../core/api';
import { matchSite } from '../../core/sites';
import { api, run } from '../lib/api';
import DialogHead from './DialogHead';
import { useTranslation } from 'react-i18next';

/**
 * Voci senza URL: propone l'URL dall'elenco locale (solo corrispondenze sicure, da controllare e
 * spuntare) oppure permette di aprire la voce o cercare il sito sul web.
 */
export default function MissingUrlDialog({
  entries,
  onOpen,
  onClose,
  onApplied,
  onError,
}: {
  entries: EntrySummary[];
  onOpen: (id: string) => void;
  onClose: () => void;
  onApplied: (n: number) => void;
  onError: (m: string) => void;
}) {
  const { t } = useTranslation();
  const rows = useMemo(() => entries.map((e) => ({ e, match: matchSite(e.name) })), [entries]);
  const proposals = rows.filter((r) => r.match);
  const [checked, setChecked] = useState<Set<string>>(() => new Set(proposals.map((r) => r.e.id)));
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  async function apply() {
    const items = proposals
      .filter((r) => checked.has(r.e.id))
      .map((r) => ({ id: r.e.id, url: r.match!.url }));
    if (items.length === 0) return;
    setBusy(true);
    const r = await run(api.applyUrls(items));
    setBusy(false);
    if (r.error !== undefined) return onError(r.error);
    onApplied(r.data.applied);
  }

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
        aria-labelledby="murl-title"
      >
        <DialogHead
          id="murl-title"
          title={t('Voci senza URL ({{length}})', { length: entries.length })}
          onClose={onClose}
        />
        <p className="muted small-text">
          {proposals.length > 0
            ? t(
                "Per {{length}} voci l'elenco locale propone un sito: controlla e spunta quelle giuste. ",
                { length: proposals.length },
              )
            : t('Nessuna voce coincide con l’elenco locale. ')}
          {t("Per le altre apri la voce per scrivere l'URL, oppure cerca il sito sul web.")}
        </p>
        <ul className="murl-list">
          {rows.map(({ e, match }) => (
            <li key={e.id}>
              {match ? (
                <input
                  type="checkbox"
                  aria-label={`Applica ${match.url} a ${e.name}`}
                  checked={checked.has(e.id)}
                  onChange={(ev) =>
                    setChecked((c) => {
                      const n = new Set(c);
                      if (ev.target.checked) n.add(e.id);
                      else n.delete(e.id);
                      return n;
                    })
                  }
                />
              ) : (
                <span className="murl-nobox" />
              )}
              <span className="entry-text">
                <strong>{e.name}</strong>
                <small>{match ? match.url : t('nessuna proposta')}</small>
              </span>
              <button
                className="btn small ghost"
                onClick={() => onOpen(e.id)}
                data-tip={t('Apre la voce per scrivere l’indirizzo a mano')}
              >
                {t('Apri')}
              </button>
              {!match && (
                <button
                  className="btn small ghost"
                  data-tip={t('Apre il browser con una ricerca del nome, per trovare l’indirizzo')}
                  onClick={async () => {
                    const r = await run(api.searchWeb(e.name));
                    if (r.error !== undefined) onError(r.error);
                  }}
                >
                  {t('Cerca sul Web')}
                </button>
              )}
            </li>
          ))}
        </ul>
        <div className="row end">
          <button className="btn ghost" onClick={onClose}>
            {t('Chiudi')}
          </button>
          <button
            className="btn primary"
            onClick={apply}
            disabled={busy || checked.size === 0 || proposals.length === 0}
            data-tip={t('Scrive nelle voci spuntate l’indirizzo proposto')}
          >
            {checked.size === 1
              ? t('Applica 1 proposta')
              : t('Applica {{n}} proposte', { n: checked.size })}
          </button>
        </div>
      </div>
    </div>
  );
}
