import { useEffect, useState } from 'react';
import type { AuditReport } from '../../core/audit';
import { OLD_YEARS, WEAK_BITS } from '../../core/audit';
import { api, run } from '../lib/api';
import DialogHead from './DialogHead';
import Info from './Info';

/** Pannello di audit: solo segnalazioni, nessuna azione automatica. Ogni voce si apre per correggerla a mano. */
export default function AuditDialog({
  onOpen,
  onClose,
}: {
  onOpen: (id: string) => void;
  onClose: () => void;
}) {
  const [report, setReport] = useState<AuditReport | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    void run(api.runAudit()).then((r) => {
      if (cancelled) return;
      if (r.error !== undefined) setError(r.error);
      else setReport(r.data);
    });
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      cancelled = true;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const link = (id: string, name: string) => (
    <button
      className="link"
      onClick={() => onOpen(id)}
      data-tip="Apre la voce, così puoi correggerla"
    >
      {name}
    </button>
  );
  const clean = report && report.duplicates.length + report.weak.length + report.old.length === 0;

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
        aria-labelledby="audit-title"
      >
        <DialogHead id="audit-title" title="Audit delle password" onClose={onClose} />
        {error && <p className="error">{error}</p>}
        {!report && !error && <p className="muted">Controllo in corso…</p>}
        {report && (
          <div className="audit">
            <p className="muted small-text">
              Controllate {report.checked} voci con password. È solo una segnalazione: non viene
              cambiato nulla.
            </p>
            {clean && <p>✓ Nessun problema trovato.</p>}
            {report.duplicates.length > 0 && (
              <section>
                <h3>
                  Password riutilizzate ({report.duplicates.length})
                  <Info text="La stessa password usata su più siti: se ne scoprono una, possono entrare in tutti. Meglio una password diversa per ogni sito." />
                </h3>
                <p className="muted small-text">
                  Se una viene scoperta, tutti questi account sono a rischio.
                </p>
                <ul>
                  {report.duplicates.map((g, i) => (
                    <li key={i}>
                      {g.entries.map((e, j) => (
                        <span key={e.id}>
                          {j > 0 && ' · '}
                          {link(e.id, e.name)}
                        </span>
                      ))}
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {report.weak.length > 0 && (
              <section>
                <h3>
                  Password deboli ({report.weak.length})
                  <Info text="Password corte o prevedibili, facili da indovinare. Sostituiscile con una generata dal Generatore." />
                </h3>
                <p className="muted small-text">
                  Entropia stimata sotto {WEAK_BITS} bit, oppure password molto comune.
                </p>
                <ul>
                  {report.weak.map((e) => (
                    <li key={e.id}>
                      {link(e.id, e.name)} —{' '}
                      {e.reason === 'comune' ? 'password molto comune' : `~${e.bits} bit`}
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {report.old.length > 0 && (
              <section>
                <h3>
                  Password vecchie ({report.old.length})
                  <Info text="Password che non cambi da molto tempo: conviene rinnovarle, soprattutto per banca ed email." />
                </h3>
                <p className="muted small-text">
                  Non cambiate da oltre {OLD_YEARS} anni (per le voci senza data si usa quella di
                  creazione).
                </p>
                <ul>
                  {report.old.map((e) => (
                    <li key={e.id}>
                      {link(e.id, e.name)} — {e.years.toLocaleString('it-IT')} anni
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
        <div className="row end">
          <button className="btn ghost" onClick={onClose}>
            Chiudi
          </button>
        </div>
      </div>
    </div>
  );
}
