import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  EntryFull,
  EntryInput,
  EntrySummary,
  EntryType,
  EntryView,
  ShortcutStatus,
  TrashSummary,
  VaultStatus,
} from '../../core/api';
import { expiryState, localIsoDate } from '../../core/vault/expiry';
import { TYPES, typeDef } from '../../core/vault/types';
import { searchEntries } from '../../core/vault/model';
import EntryDetail from '../components/EntryDetail';
import EntryForm from '../components/EntryForm';
import EntryList from '../components/EntryList';
import GeneratorPanel from '../components/GeneratorPanel';
import AuditDialog from '../components/AuditDialog';
import BackupExportDialog from '../components/BackupExportDialog';
import DataDialog, { type DataAction } from '../components/DataDialog';
import CsvExportDialog from '../components/CsvExportDialog';
import ImportDialog from '../components/ImportDialog';
import RestoreDialog from '../components/RestoreDialog';
import MissingUrlDialog from '../components/MissingUrlDialog';
import TrashList from '../components/TrashList';
import Brand from '../components/Brand';
import Icon from '../components/Icon';
import { TYPE_HINTS } from '../../core/vault/hints';
import SecondFactorBadge from '../components/SecondFactorBadge';
import SettingsDialog from '../components/SettingsDialog';
import Toast from '../components/Toast';
import { api, run } from '../lib/api';
import { useActivityReporter } from '../lib/useActivity';

type Mode =
  | { kind: 'empty' }
  | { kind: 'view'; entry: EntryView }
  | { kind: 'pick' }
  | { kind: 'new'; type: EntryType }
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
  const [typeFilter, setTypeFilter] = useState<EntryType | 'all'>('all');
  const [mode, setMode] = useState<Mode>({ kind: 'empty' });
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const [toast, setToast] = useState('');
  const [genOpen, setGenOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [dataOpen, setDataOpen] = useState(false);
  const [dataAction, setDataAction] = useState<DataAction | null>(null);
  const [trash, setTrash] = useState<TrashSummary[]>([]);
  const [showTrash, setShowTrash] = useState(false);
  const [warnDays, setWarnDays] = useState(30);
  const [bannerHidden, setBannerHidden] = useState(false);
  const [urlBannerHidden, setUrlBannerHidden] = useState(false);
  const [urlDialogOpen, setUrlDialogOpen] = useState(false);
  const [shortcutProblem, setShortcutProblem] = useState<ShortcutStatus | null>(null);
  const [suggested, setSuggested] = useState<{ value: string; id: number }>({ value: '', id: 0 });

  const refresh = useCallback(async () => {
    const r = await run(api.listEntries());
    if (r.error !== undefined) return setToast(r.error);
    setEntries(r.data);
    const t = await run(api.listTrash());
    if (t.error === undefined) setTrash(t.data);
  }, []);

  // Caricamento iniziale (lo stato si aggiorna nella callback, non nel corpo dell'effetto).
  useEffect(() => {
    let cancelled = false;
    void run(api.listEntries()).then((r) => {
      if (cancelled) return;
      if (r.error !== undefined) setToast(r.error);
      else setEntries(r.data);
    });
    void run(api.listTrash()).then((r) => !cancelled && r.error === undefined && setTrash(r.data));
    void run(api.getSettings()).then(
      (r) => !cancelled && r.error === undefined && setWarnDays(r.data.expiryWarningDays),
    );
    // La scorciatoia di blocco può non essere registrabile (già usata da un'altra app): va detto, non taciuto.
    void run(api.getShortcutStatus()).then((r) => {
      if (!cancelled && r.error === undefined && r.data.shortcut !== '' && !r.data.registered)
        setShortcutProblem(r.data);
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
  const visible = useMemo(
    () =>
      searchEntries(
        typeFilter === 'all' ? entries : entries.filter((e) => e.type === typeFilter),
        query,
      ),
    [entries, query, typeFilter],
  );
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

  const setSelectedReset = () => setMode({ kind: 'empty' });

  async function remove() {
    if (mode.kind !== 'view') return;
    const r = await run(api.deleteEntry(mode.entry.id));
    if (r.error !== undefined) return setToast(r.error);
    setMode({ kind: 'empty' });
    await refresh();
    setToast('Voce spostata nel cestino (recuperabile per 30 giorni).');
  }

  async function trashAction(action: 'restore' | 'purge' | 'empty', id = '') {
    const r = await run(
      action === 'restore'
        ? api.restoreEntry(id)
        : action === 'purge'
          ? api.purgeEntry(id)
          : api.emptyTrash(),
    );
    if (r.error !== undefined) return setToast(r.error);
    await refresh();
    setToast(
      action === 'restore'
        ? 'Voce ripristinata.'
        : action === 'purge'
          ? 'Voce eliminata definitivamente.'
          : 'Cestino svuotato.',
    );
  }

  const missingUrl = useMemo(() => entries.filter((e) => e.missingUrl), [entries]);

  async function convert() {
    if (mode.kind !== 'view') return;
    const r = await run(api.convertToMultiple(mode.entry.id));
    if (r.error !== undefined) return setToast(r.error);
    await refresh();
    setToast('Convertita in Credenziali multiple: ora puoi aggiungere PIN e codici.');
    const full = await run(api.getEntryForEdit(r.data.id));
    if (full.error === undefined) {
      setFormError('');
      setMode({ kind: 'edit', entry: full.data });
    }
  }

  // Promemoria: voci scadute o in scadenza entro N giorni (calcolo sulla data locale).
  const reminders = useMemo(() => {
    const today = localIsoDate(new Date());
    return entries
      .map((e) => ({ e, s: expiryState(e.expiresAt, today, warnDays) }))
      .filter((x): x is { e: EntrySummary; s: NonNullable<typeof x.s> } => x.s !== null)
      .sort((a, b) => a.s.daysLeft - b.s.daysLeft);
  }, [entries, warnDays]);

  async function copy(key: string, label: string) {
    if (mode.kind !== 'view') return;
    const r = await run(api.copyField(mode.entry.id, key));
    if (r.error !== undefined) return setToast(r.error);
    setToast(
      `${label} copiato. Verrà cancellato dagli appunti tra ${r.data.clearsInSeconds} secondi.`,
    );
  }

  async function startEdit() {
    if (mode.kind !== 'view') return;
    const r = await run(api.getEntryForEdit(mode.entry.id));
    if (r.error !== undefined) return setToast(r.error);
    setFormError('');
    setMode({ kind: 'edit', entry: r.data });
  }

  /** Torna alla lista principale da qualunque punto: chiude il Cestino, i filtri e il pannello di destra. */
  function goHome() {
    if (
      (mode.kind === 'new' || mode.kind === 'edit') &&
      !window.confirm('Tornare alla lista? Le modifiche non salvate andranno perse.')
    )
      return;
    setShowTrash(false);
    setQuery('');
    setTypeFilter('all');
    setFormError('');
    setMode({ kind: 'empty' });
  }

  async function lock() {
    const r = await run(api.lock());
    if (r.data) onLocked(r.data, false);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <Brand />
        <button
          className="btn top home"
          onClick={goHome}
          aria-current={!showTrash ? 'page' : undefined}
          data-tip="Torna alla lista principale delle voci, da qualsiasi schermata"
        >
          <Icon name="home" /> Home
        </button>
        <SecondFactorBadge status={status.secondFactor} />
        <span className="spacer" />
        <button
          className="btn top"
          onClick={() => setGenOpen((o) => !o)}
          aria-pressed={genOpen}
          data-tip="Apre o chiude il pannello per creare password casuali o frasi di accesso sicure"
        >
          <Icon name="key" /> Generatore
        </button>
        <button
          className="btn top"
          onClick={() => setDataOpen(true)}
          data-tip="Backup, ripristino, controllo delle password e importazione da CSV"
        >
          <Icon name="data" /> Dati
        </button>
        <button
          className="btn top"
          onClick={() => setShowTrash((v) => !v)}
          aria-pressed={showTrash}
          data-tip="Le voci eliminate restano nel Cestino per 30 giorni: da qui puoi ripristinarle"
        >
          <Icon name="trash" /> Cestino{trash.length > 0 ? ` (${trash.length})` : ''}
        </button>
        <button
          className="btn top"
          onClick={() => setSettingsOpen(true)}
          data-tip="Blocco automatico, scorciatoia di blocco e avvisi di scadenza"
        >
          <Icon name="settings" /> Impostazioni
        </button>
        <button
          className="btn top lock"
          onClick={lock}
          data-tip="Chiude subito il vault: per rientrare serve la master password"
        >
          <Icon name="lock" /> Blocca ora
        </button>
      </header>
      {shortcutProblem && (
        <div className="banner" role="alert">
          <div className="grow">
            <strong>Scorciatoia di blocco non attiva.</strong> {shortcutProblem.message}{' '}
            <button className="link" onClick={() => setSettingsOpen(true)}>
              Cambia scorciatoia…
            </button>
          </div>
          <button className="link btn small ghost" onClick={() => setShortcutProblem(null)}>
            Nascondi
          </button>
        </div>
      )}
      {missingUrl.length > 0 && !urlBannerHidden && (
        <div className="banner" role="status">
          <div className="grow">
            Ci sono <strong>{missingUrl.length}</strong> {missingUrl.length === 1 ? 'sito' : 'siti'}{' '}
            senza URL.{' '}
            <button className="link" onClick={() => setUrlDialogOpen(true)}>
              Risolvi…
            </button>
          </div>
          <button className="link btn small ghost" onClick={() => setUrlBannerHidden(true)}>
            Nascondi
          </button>
        </div>
      )}
      {reminders.length > 0 && !bannerHidden && (
        <div className="banner" role="status">
          <div className="grow">
            <strong>
              {reminders.some((r) => r.s.state === 'expired')
                ? 'Scadenze da controllare'
                : 'Scadenze in arrivo'}
            </strong>
            <ul>
              {reminders.map(({ e, s }) => (
                <li key={e.id}>
                  <button
                    className="link"
                    onClick={() => {
                      setShowTrash(false);
                      void select(e.id);
                    }}
                  >
                    {e.name}
                  </button>{' '}
                  {s.state === 'expired'
                    ? `scaduta da ${-s.daysLeft} ${-s.daysLeft === 1 ? 'giorno' : 'giorni'}`
                    : s.daysLeft === 0
                      ? 'scade oggi'
                      : `scade tra ${s.daysLeft} ${s.daysLeft === 1 ? 'giorno' : 'giorni'}`}
                </li>
              ))}
            </ul>
          </div>
          <button className="link btn small ghost" onClick={() => setBannerHidden(true)}>
            Nascondi
          </button>
        </div>
      )}
      <div className={`panes ${genOpen ? 'with-gen' : ''}`}>
        <aside className="list-pane">
          {showTrash ? (
            <TrashList
              items={trash}
              onRestore={(id) => void trashAction('restore', id)}
              onPurge={(id) => void trashAction('purge', id)}
              onEmpty={() => void trashAction('empty')}
              onBack={() => setShowTrash(false)}
            />
          ) : (
            <>
              <div className="list-tools">
                <input
                  type="search"
                  placeholder="Cerca per nome, username, URL…"
                  aria-label="Cerca"
                  data-tip="Scrivi per filtrare subito l’elenco. Le password non vengono mai cercate."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  autoFocus
                />
                <button
                  className="btn primary"
                  onClick={() => {
                    setFormError('');
                    setMode({ kind: 'pick' });
                  }}
                  data-tip="Crea una nuova voce: scegli prima di che tipo (sito, PIN, nota sicura…)"
                >
                  <Icon name="plus" size={16} /> Nuova
                </button>
              </div>
              <div className="type-filter" role="group" aria-label="Filtra per tipo">
                {(['all', ...TYPES.map((t) => t.type)] as const).map((t) => (
                  <button
                    key={t}
                    className={`chip ${typeFilter === t ? 'on' : ''}`}
                    onClick={() => setTypeFilter(t)}
                    aria-pressed={typeFilter === t}
                    data-tip={
                      t === 'all'
                        ? 'Mostra voci di ogni tipo'
                        : `Solo: ${typeDef(t).label}. ${TYPE_HINTS[t]}`
                    }
                  >
                    {t === 'all' ? 'Tutti' : typeDef(t).label}
                  </button>
                ))}
              </div>
              <EntryList
                entries={visible}
                total={entries.length}
                selectedId={selectedId}
                onSelect={select}
              />
            </>
          )}
        </aside>
        <section className="detail-pane">
          {mode.kind === 'empty' && (
            <div className="empty-state">
              <Brand large />
              <h2>Il tuo vault è al sicuro</h2>
              <p className="muted">
                {entries.length === 0
                  ? 'Non hai ancora salvato nulla: crea la tua prima voce.'
                  : `${entries.length} ${entries.length === 1 ? 'voce salvata' : 'voci salvate'}. Seleziona una voce a sinistra oppure creane una nuova.`}
              </p>
              <button
                className="btn primary"
                onClick={() => {
                  setFormError('');
                  setMode({ kind: 'pick' });
                }}
                data-tip="Crea una nuova voce: scegli prima di che tipo (sito, PIN, nota sicura…)"
              >
                <Icon name="plus" size={16} /> Nuova voce
              </button>
            </div>
          )}
          {mode.kind === 'view' && (
            <EntryDetail
              key={mode.entry.id}
              entry={mode.entry}
              onCopy={copy}
              onEdit={startEdit}
              onDelete={remove}
              onError={setToast}
              onConvert={convert}
            />
          )}
          {mode.kind === 'pick' && (
            <div className="detail">
              <h2>Che cosa vuoi salvare?</h2>
              <p className="muted small-text">
                Scegli il tipo di voce: cambia i campi che ti vengono chiesti.
              </p>
              <div className="type-grid">
                {TYPES.map((t) => (
                  <button
                    key={t.type}
                    className="type-card"
                    onClick={() => {
                      setFormError('');
                      setMode({ kind: 'new', type: t.type });
                    }}
                    data-tip={TYPE_HINTS[t.type]}
                  >
                    <strong>{t.label}</strong>
                    <small>{t.description}</small>
                  </button>
                ))}
              </div>
              <div className="row end">
                <button
                  className="btn ghost"
                  onClick={() => setMode({ kind: 'empty' })}
                  data-tip="Torna indietro senza creare nulla"
                >
                  Annulla
                </button>
              </div>
            </div>
          )}
          {(mode.kind === 'new' || mode.kind === 'edit') && (
            <EntryForm
              type={mode.kind === 'edit' ? mode.entry.type : mode.type}
              key={mode.kind === 'edit' ? mode.entry.id : `new-${mode.type}`}
              initial={mode.kind === 'edit' ? mode.entry : undefined}
              busy={busy}
              error={formError}
              onSubmit={save}
              onNotify={setToast}
              suggested={suggested}
              onCancel={() =>
                mode.kind === 'edit' ? void select(mode.entry.id) : setMode({ kind: 'empty' })
              }
            />
          )}
        </section>
        {genOpen && (
          <GeneratorPanel
            canUse={
              (mode.kind === 'new' && !!typeDef(mode.type).fields.some((f) => f.generatable)) ||
              (mode.kind === 'edit' && typeDef(mode.entry.type).fields.some((f) => f.generatable))
            }
            onUse={(value) => {
              setSuggested((s) => ({ value, id: s.id + 1 }));
              setToast('Password inserita nel modulo (non ancora salvata).');
            }}
            onNotify={setToast}
            onClose={() => setGenOpen(false)}
          />
        )}
      </div>
      {settingsOpen && (
        <SettingsDialog
          onClose={() => {
            setSettingsOpen(false);
            void run(api.getShortcutStatus()).then((r) => {
              if (r.error === undefined)
                setShortcutProblem(r.data.shortcut !== '' && !r.data.registered ? r.data : null);
            });
            void run(api.getSettings()).then(
              (r) => r.error === undefined && setWarnDays(r.data.expiryWarningDays),
            );
          }}
          onSaved={setToast}
        />
      )}
      {urlDialogOpen && (
        <MissingUrlDialog
          entries={missingUrl}
          onClose={() => setUrlDialogOpen(false)}
          onError={setToast}
          onOpen={(id) => {
            setUrlDialogOpen(false);
            setShowTrash(false);
            void select(id);
          }}
          onApplied={(n) => {
            setUrlDialogOpen(false);
            setToast(`URL aggiunto a ${n} ${n === 1 ? 'voce' : 'voci'}.`);
            void refresh();
          }}
        />
      )}
      {dataOpen && (
        <DataDialog
          onClose={() => setDataOpen(false)}
          onChoose={(a) => {
            setDataOpen(false);
            setDataAction(a);
          }}
        />
      )}
      {dataAction === 'audit' && (
        <AuditDialog
          onClose={() => setDataAction(null)}
          onOpen={(id) => {
            setDataAction(null);
            setShowTrash(false);
            void select(id);
          }}
        />
      )}
      {dataAction === 'export' && (
        <BackupExportDialog onClose={() => setDataAction(null)} onDone={setToast} />
      )}
      {dataAction === 'exportCsv' && (
        <CsvExportDialog onClose={() => setDataAction(null)} onDone={setToast} />
      )}
      {dataAction === 'restore' && (
        <RestoreDialog
          onClose={() => setDataAction(null)}
          onDone={(m) => {
            setToast(m);
            setSelectedReset();
            void refresh();
          }}
        />
      )}
      {dataAction === 'import' && (
        <ImportDialog
          onClose={() => setDataAction(null)}
          onDone={(m) => {
            setToast(m);
            setUrlBannerHidden(false);
            void refresh();
          }}
        />
      )}
      {toast && <Toast message={toast} onDone={() => setToast('')} />}
    </div>
  );
}
