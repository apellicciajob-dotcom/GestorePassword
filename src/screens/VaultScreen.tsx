import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { searchEntries, type SearchScope } from '../../core/vault/model';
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
import { typeHint } from '../../core/vault/hints';
import SecondFactorBadge from '../components/SecondFactorBadge';
import SettingsDialog from '../components/SettingsDialog';
import Toast from '../components/Toast';
import { api, run } from '../lib/api';
import { useActivityReporter } from '../lib/useActivity';
import { Trans, useTranslation } from 'react-i18next';

type Mode =
  | { kind: 'empty' }
  | { kind: 'view'; entry: EntryView }
  | { kind: 'pick' }
  | { kind: 'new'; type: EntryType }
  | { kind: 'edit'; entry: EntryFull };

/** Schermata principale: elenco con ricerca live a sinistra, dettaglio/modifica a destra. */
/** Larghezza (px) della colonna della lista: minimo, massimo; il valore scelto si ricorda. */
const MIN_LIST_W = 240;
const MAX_LIST_W = 700;
const clampW = (w: number) => Math.round(Math.min(MAX_LIST_W, Math.max(MIN_LIST_W, w)));

export default function VaultScreen({
  status,
  onLocked,
}: {
  status: VaultStatus;
  /** `automatic` = bloccato dal sistema (inattività, blocco schermo), non dall'utente. */
  onLocked: (s: VaultStatus, automatic: boolean) => void;
}) {
  const { t } = useTranslation();
  useActivityReporter();
  const [entries, setEntries] = useState<EntrySummary[]>([]);
  const [query, setQuery] = useState('');
  const [listW, setListW] = useState(() => {
    const v = Number(localStorage.getItem('listWidth'));
    return Number.isFinite(v) && v >= MIN_LIST_W ? Math.min(v, MAX_LIST_W) : 340;
  });
  const [resizing, setResizing] = useState(false);
  const dragStart = useRef({ x: 0, w: 0 });
  // Durante il trascinamento si ascolta la finestra intera: il puntatore può uscire dalla maniglia.
  useEffect(() => {
    if (!resizing) return;
    const width = (e: PointerEvent) =>
      clampW(dragStart.current.w + e.clientX - dragStart.current.x);
    const move = (e: PointerEvent) => setListW(width(e));
    const up = (e: PointerEvent) => {
      setResizing(false);
      localStorage.setItem('listWidth', String(width(e)));
    };
    document.body.classList.add('resizing-cols');
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      document.body.classList.remove('resizing-cols');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [resizing]);
  const saveListW = (w: number) => localStorage.setItem('listWidth', String(w));
  const [scope, setScope] = useState<SearchScope>('all');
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

  // Filtro live mentre si digita, nel campo scelto (tutti, nome, username o URL).
  const visible = useMemo(
    () =>
      searchEntries(
        typeFilter === 'all' ? entries : entries.filter((e) => e.type === typeFilter),
        query,
        scope,
      ),
    [entries, query, scope, typeFilter],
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
    setToast(t('Voce salvata.'));
  }

  const setSelectedReset = () => setMode({ kind: 'empty' });

  async function remove() {
    if (mode.kind !== 'view') return;
    const r = await run(api.deleteEntry(mode.entry.id));
    if (r.error !== undefined) return setToast(r.error);
    setMode({ kind: 'empty' });
    await refresh();
    setToast(t('Voce spostata nel cestino (recuperabile per 30 giorni).'));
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
        ? t('Voce ripristinata.')
        : action === 'purge'
          ? t('Voce eliminata definitivamente.')
          : t('Cestino svuotato.'),
    );
  }

  const missingUrl = useMemo(() => entries.filter((e) => e.missingUrl), [entries]);

  async function convert() {
    if (mode.kind !== 'view') return;
    const r = await run(api.convertToMultiple(mode.entry.id));
    if (r.error !== undefined) return setToast(r.error);
    await refresh();
    setToast(t('Convertita in Credenziali multiple: ora puoi aggiungere PIN e codici.'));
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
      t('{{label}} copiato. Verrà cancellato dagli appunti tra {{clearsInSeconds}} secondi.', {
        label,
        clearsInSeconds: r.data.clearsInSeconds,
      }),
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
      !window.confirm(t('Tornare alla lista? Le modifiche non salvate andranno perse.'))
    )
      return;
    setShowTrash(false);
    setQuery('');
    setScope('all');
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
          data-tip={t('Torna alla lista principale delle voci, da qualsiasi schermata')}
        >
          <Icon name="home" /> {t('Home')}
        </button>
        <SecondFactorBadge status={status.secondFactor} />
        <span className="spacer" />
        <button
          className="btn top"
          onClick={() => setGenOpen((o) => !o)}
          aria-pressed={genOpen}
          data-tip={t(
            'Apre o chiude il pannello per creare password casuali o frasi di accesso sicure',
          )}
        >
          <Icon name="key" /> {t('Generatore')}
        </button>
        <button
          className="btn top"
          onClick={() => setDataOpen(true)}
          data-tip={t('Esporta e importa i dati, backup e ripristino, controllo delle password')}
        >
          <Icon name="data" /> {t('Dati')}
        </button>
        <button
          className="btn top"
          onClick={() => setShowTrash((v) => !v)}
          aria-pressed={showTrash}
          data-tip={t(
            'Le voci eliminate restano nel Cestino per 30 giorni: da qui puoi ripristinarle',
          )}
        >
          <Icon name="trash" /> {t('Cestino')}
          {trash.length > 0 ? ` (${trash.length})` : ''}
        </button>
        <button
          className="btn top"
          onClick={() => setSettingsOpen(true)}
          data-tip={t('Blocco automatico, scorciatoia di blocco e avvisi di scadenza')}
        >
          <Icon name="settings" /> {t('Impostazioni')}
        </button>
        <button
          className="btn top lock"
          onClick={lock}
          data-tip={t('Chiude subito il vault: per rientrare serve la master password')}
        >
          <Icon name="lock" /> {t('Blocca ora')}
        </button>
      </header>
      {shortcutProblem && (
        <div className="banner" role="alert">
          <div className="grow">
            <strong>{t('Scorciatoia di blocco non attiva.')}</strong> {shortcutProblem.message}{' '}
            <button className="link" onClick={() => setSettingsOpen(true)}>
              {t('Cambia scorciatoia…')}
            </button>
          </div>
          <button className="link btn small ghost" onClick={() => setShortcutProblem(null)}>
            {t('Nascondi')}
          </button>
        </div>
      )}
      {missingUrl.length > 0 && !urlBannerHidden && (
        <div className="banner" role="status">
          <div className="grow">
            <Trans
              i18nKey={
                missingUrl.length === 1
                  ? 'C’è <strong>1</strong> sito senza URL.'
                  : 'Ci sono <strong>{{n}}</strong> siti senza URL.'
              }
              values={{ n: missingUrl.length }}
              components={{ strong: <strong /> }}
            />{' '}
            <button className="link" onClick={() => setUrlDialogOpen(true)}>
              {t('Risolvi…')}
            </button>
          </div>
          <button className="link btn small ghost" onClick={() => setUrlBannerHidden(true)}>
            {t('Nascondi')}
          </button>
        </div>
      )}
      {reminders.length > 0 && !bannerHidden && (
        <div className="banner" role="status">
          <div className="grow">
            <strong>
              {reminders.some((r) => r.s.state === 'expired')
                ? t('Scadenze da controllare')
                : t('Scadenze in arrivo')}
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
                    ? -s.daysLeft === 1
                      ? t('scaduta da 1 giorno')
                      : t('scaduta da {{n}} giorni', { n: -s.daysLeft })
                    : s.daysLeft === 0
                      ? t('scade oggi')
                      : s.daysLeft === 1
                        ? t('scade tra 1 giorno')
                        : t('scade tra {{n}} giorni', { n: s.daysLeft })}
                </li>
              ))}
            </ul>
          </div>
          <button className="link btn small ghost" onClick={() => setBannerHidden(true)}>
            {t('Nascondi')}
          </button>
        </div>
      )}
      <div
        className={`panes ${genOpen ? 'with-gen' : ''}`}
        style={{ '--list-w': `${listW}px` } as React.CSSProperties}
      >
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
                  placeholder={t('Cerca…')}
                  aria-label={t('Cerca')}
                  data-tip={t(
                    'Scrivi per filtrare subito l’elenco. Le password non vengono mai cercate.',
                  )}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  autoFocus
                />
                <select
                  className="search-scope"
                  value={scope}
                  onChange={(e) => setScope(e.target.value as SearchScope)}
                  aria-label={t('Cerca in')}
                  data-tip={t(
                    'Scegli in quale campo cercare: per esempio “Solo Nome” ignora gli indirizzi e-mail negli username.',
                  )}
                >
                  <option value="all">{t('Tutti i campi')}</option>
                  <option value="name">{t('Solo Nome')}</option>
                  <option value="username">{t('Solo Username')}</option>
                  <option value="url">{t('Solo URL')}</option>
                </select>
                <button
                  className="btn primary"
                  onClick={() => {
                    setFormError('');
                    setMode({ kind: 'pick' });
                  }}
                  data-tip={t(
                    'Crea una nuova voce: scegli prima di che tipo (sito, PIN, nota sicura…)',
                  )}
                >
                  <Icon name="plus" size={16} /> {t('Nuova')}
                </button>
              </div>
              <div
                className="type-filter"
                role="group"
                aria-label={t('Filtra per tipo')}
                onWheel={(e) => {
                  // la rotella scorre la barra in orizzontale quando i filtri non stanno tutti
                  if (e.deltaY !== 0) e.currentTarget.scrollLeft += e.deltaY;
                }}
              >
                {(['all', ...TYPES.map((x) => x.type)] as const).map((ty) => (
                  <button
                    key={ty}
                    className={`chip ${typeFilter === ty ? 'on' : ''}`}
                    onClick={() => setTypeFilter(ty)}
                    aria-pressed={typeFilter === ty}
                    data-tip={
                      ty === 'all'
                        ? t('Mostra voci di ogni tipo')
                        : t('Solo: {{label}}. {{hint}}', {
                            label: t(typeDef(ty).label),
                            hint: typeHint(ty),
                          })
                    }
                  >
                    {ty === 'all' ? t('Tutti') : t(typeDef(ty).label)}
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
          <div
            className={`pane-resizer ${resizing ? 'dragging' : ''}`}
            role="separator"
            aria-orientation="vertical"
            aria-label={t('Trascina per cambiare la larghezza della lista')}
            aria-valuenow={listW}
            aria-valuemin={MIN_LIST_W}
            aria-valuemax={MAX_LIST_W}
            tabIndex={0}
            data-tip={t(
              'Trascina per allargare o restringere la lista (doppio clic: larghezza standard)',
            )}
            onPointerDown={(e) => {
              e.preventDefault();
              dragStart.current = { x: e.clientX, w: listW };
              setResizing(true);
            }}
            onDoubleClick={() => {
              setListW(340);
              saveListW(340);
            }}
            onKeyDown={(e) => {
              if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
              e.preventDefault();
              const w = clampW(listW + (e.key === 'ArrowRight' ? 20 : -20));
              setListW(w);
              saveListW(w);
            }}
          />
        </aside>
        <section className="detail-pane">
          {mode.kind === 'empty' && (
            <div className="empty-state">
              <Brand large />
              <h2>{t('Il tuo vault è al sicuro')}</h2>
              <p className="muted">
                {entries.length === 0
                  ? t('Non hai ancora salvato nulla: crea la tua prima voce.')
                  : entries.length === 1
                    ? t('1 voce salvata. Seleziona una voce a sinistra oppure creane una nuova.')
                    : t(
                        '{{n}} voci salvate. Seleziona una voce a sinistra oppure creane una nuova.',
                        {
                          n: entries.length,
                        },
                      )}
              </p>
              <button
                className="btn primary"
                onClick={() => {
                  setFormError('');
                  setMode({ kind: 'pick' });
                }}
                data-tip={t(
                  'Crea una nuova voce: scegli prima di che tipo (sito, PIN, nota sicura…)',
                )}
              >
                <Icon name="plus" size={16} /> {t('Nuova voce')}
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
              <h2>{t('Che cosa vuoi salvare?')}</h2>
              <p className="muted small-text">
                {t('Scegli il tipo di voce: cambia i campi che ti vengono chiesti.')}
              </p>
              <div className="type-grid">
                {TYPES.map((ty) => (
                  <button
                    key={ty.type}
                    className="type-card"
                    onClick={() => {
                      setFormError('');
                      setMode({ kind: 'new', type: ty.type });
                    }}
                    data-tip={typeHint(ty.type)}
                  >
                    <strong>{t(ty.label)}</strong>
                    <small>{t(ty.description)}</small>
                  </button>
                ))}
              </div>
              <div className="row end">
                <button
                  className="btn ghost"
                  onClick={() => setMode({ kind: 'empty' })}
                  data-tip={t('Torna indietro senza creare nulla')}
                >
                  {t('Annulla')}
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
              setToast(t('Password inserita nel modulo (non ancora salvata).'));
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
            setToast(
              n === 1 ? t('URL aggiunto a 1 voce.') : t('URL aggiunto a {{n}} voci.', { n }),
            );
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
