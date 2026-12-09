import { useCallback, useEffect, useMemo, useState } from 'react';
import type { EntryFull, EntryInput, EntrySummary, VaultStatus } from '../../core/api';
import { searchEntries } from '../../core/vault/model';
import EntryDetail from '../components/EntryDetail';
import EntryForm from '../components/EntryForm';
import EntryList from '../components/EntryList';
import GeneratorPanel from '../components/GeneratorPanel';
import SecondFactorBadge from '../components/SecondFactorBadge';
import SettingsDialog from '../components/SettingsDialog';
import Toast from '../components/Toast';
import { api, run } from '../lib/api';
import { useActivityReporter } from '../lib/useActivity';

type Mode =
  | { kind: 'empty' }
  | { kind: 'view'; entry: EntryFull }
  | { kind: 'new' }
  | { kind: 'edit'; entry: EntryFull };

/** Schermata principale: elenco con ricerca live a sinistra, dettaglio/modifica a destra. */
export default function VaultScreen({
  status,
  onLocked,
}: {
  status: VaultStatus;
  /** `automatic` = bloccato dal sistema (inattività, blocco schermo), non dall'utente. */
  onLocked: (s: VaultStatus, automatic: boolean) => void;
}) {
  useActivityReporter();
  const [entries, setEntries] = useState<EntrySummary[]>([]);
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<Mode>({ kind: 'empty' });
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const [toast, setToast] = useState('');
  const [genOpen, setGenOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [suggested, setSuggested] = useState<{ value: string; id: number }>({ value: '', id: 0 });

  const refresh = useCallback(async () => {
    const r = await run(api.listEntries());
    if (r.error !== undefined) return setToast(r.error);
    setEntries(r.data);
  }, []);

  // Caricamento iniziale (lo stato si aggiorna nella callback, non nel corpo dell'effetto).
  useEffect(() => {
    let cancelled = false;
    void run(api.listEntries()).then((r) => {
      if (cancelled) return;
      if (r.error !== undefined) setToast(r.error);
      else setEntries(r.data);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Blocco avviato dal main (blocco automatico, ecc.).
  useEffect(
    () =>
      api.onLocked(() => {
        void run(api.getStatus()).then((r) => r.data && onLocked(r.data, true));
      }),
    [onLocked],
  );

  // Filtro live mentre si digita (nome sito o username).
  const visible = useMemo(() => searchEntries(entries, query), [entries, query]);
  const selectedId = mode.kind === 'view' || mode.kind === 'edit' ? mode.entry.id : null;

  async function select(id: string) {
    const r = await run(api.getEntry(id));
    if (r.error !== undefined) return setToast(r.error);
    setFormError('');
    setMode({ kind: 'view', entry: r.data });
  }

  async function save(input: EntryInput) {
    setBusy(true);
    setFormError('');
    const r = await run(
      mode.kind === 'edit' ? api.updateEntry(mode.entry.id, input) : api.addEntry(input),
    );
    setBusy(false);
    if (r.error !== undefined) return setFormError(r.error);
    await refresh();
    setMode({ kind: 'view', entry: r.data });
    setToast('Voce salvata.');
  }

  async function remove() {
    if (mode.kind !== 'view') return;
    const r = await run(api.deleteEntry(mode.entry.id));
    if (r.error !== undefined) return setToast(r.error);
    setMode({ kind: 'empty' });
    await refresh();
    setToast('Voce eliminata.');
  }

  async function copy(field: 'username' | 'password') {
    if (mode.kind !== 'view') return;
    const r = await run(api.copyField(mode.entry.id, field));
    if (r.error !== undefined) return setToast(r.error);
    setToast(
      `${field === 'password' ? 'Password' : 'Username'} copiato. Verrà cancellato dagli appunti tra ${r.data.clearsInSeconds} secondi.`,
    );
  }

  async function lock() {
    const r = await run(api.lock());
    if (r.data) onLocked(r.data, false);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <strong className="brand">VaultPersonale</strong>
        <SecondFactorBadge status={status.secondFactor} />
        <span className="spacer" />
        <button className="btn" onClick={() => setGenOpen((o) => !o)} aria-pressed={genOpen}>
          Generatore
        </button>
        <button className="btn" onClick={() => setSettingsOpen(true)}>
          Impostazioni
        </button>
        <button className="btn" onClick={lock}>
          Blocca ora
        </button>
      </header>
      <div className={`panes ${genOpen ? 'with-gen' : ''}`}>
        <aside className="list-pane">
          <div className="list-tools">
            <input
              type="search"
              placeholder="Cerca per sito o username…"
              aria-label="Cerca"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
            />
            <button
              className="btn primary"
              onClick={() => {
                setFormError('');
                setMode({ kind: 'new' });
              }}
            >
              + Nuova
            </button>
          </div>
          <EntryList
            entries={visible}
            total={entries.length}
            selectedId={selectedId}
            onSelect={select}
          />
        </aside>
        <section className="detail-pane">
          {mode.kind === 'empty' && (
            <p className="muted pad">Seleziona una voce a sinistra o creane una nuova.</p>
          )}
          {mode.kind === 'view' && (
            <EntryDetail
              key={mode.entry.id}
              entry={mode.entry}
              onCopy={copy}
              onEdit={() => {
                setFormError('');
                setMode({ kind: 'edit', entry: mode.entry });
              }}
              onDelete={remove}
            />
          )}
          {(mode.kind === 'new' || mode.kind === 'edit') && (
            <EntryForm
              key={mode.kind === 'edit' ? mode.entry.id : 'new'}
              initial={mode.kind === 'edit' ? mode.entry : undefined}
              busy={busy}
              error={formError}
              onSubmit={save}
              suggested={suggested}
              onCancel={() =>
                setMode(
                  mode.kind === 'edit' ? { kind: 'view', entry: mode.entry } : { kind: 'empty' },
                )
              }
            />
          )}
        </section>
        {genOpen && (
          <GeneratorPanel
            canUse={mode.kind === 'new' || mode.kind === 'edit'}
            onUse={(value) => {
              setSuggested((s) => ({ value, id: s.id + 1 }));
              setToast('Password inserita nel modulo (non ancora salvata).');
            }}
            onNotify={setToast}
            onClose={() => setGenOpen(false)}
          />
        )}
      </div>
      {settingsOpen && <SettingsDialog onClose={() => setSettingsOpen(false)} onSaved={setToast} />}
      {toast && <Toast message={toast} onDone={() => setToast('')} />}
    </div>
  );
}
