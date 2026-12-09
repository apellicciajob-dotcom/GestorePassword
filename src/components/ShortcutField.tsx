import { useState } from 'react';
import { DEFAULT_LOCK_SHORTCUT } from '../../core/settings';
import { acceleratorFromEvent } from '../lib/shortcut';
import Info from './Info';

/** Campo per scegliere la scorciatoia: si preme la combinazione sulla tastiera. */
export default function ShortcutField({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const [recording, setRecording] = useState(false);
  const [hint, setHint] = useState('');
  return (
    <div className="field">
      <label htmlFor="shortcut">
        Scorciatoia per bloccare subito (valida in tutto Windows)
        <Info text="Clicca il campo e premi la combinazione di tasti che vuoi (es. Ctrl+Alt+L). Con Canc o Backspace la disattivi. Funziona anche se la finestra non è in primo piano." />
      </label>
      <div className="input-group">
        <input
          id="shortcut"
          readOnly
          value={recording ? 'Premi la combinazione…' : value || 'Disattivata'}
          onFocus={() => {
            setRecording(true);
            setHint('');
          }}
          onBlur={() => setRecording(false)}
          onKeyDown={(e) => {
            if (e.key === 'Tab') return;
            e.preventDefault();
            if (e.key === 'Escape') return void (e.currentTarget as HTMLInputElement).blur();
            if (e.key === 'Backspace' || e.key === 'Delete') {
              onChange('');
              return setHint('Scorciatoia disattivata.');
            }
            const acc = acceleratorFromEvent(e.nativeEvent);
            if (acc) {
              onChange(acc);
              setHint('');
              (e.currentTarget as HTMLInputElement).blur();
            } else setHint('Serve almeno Ctrl, Alt o Win più una lettera, una cifra o un tasto F.');
          }}
        />
        <button
          type="button"
          className="btn ghost small"
          data-tip="Ripristina la scorciatoia consigliata"
          onClick={() => onChange(DEFAULT_LOCK_SHORTCUT)}
        >
          Predefinita
        </button>
        <button
          type="button"
          className="btn ghost small"
          data-tip="Nessuna scorciatoia: il blocco resta possibile con il pulsante “Blocca ora”"
          onClick={() => onChange('')}
        >
          Disattiva
        </button>
      </div>
      {hint && <small className="muted">{hint}</small>}
    </div>
  );
}
