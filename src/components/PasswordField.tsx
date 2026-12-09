import { useState, type InputHTMLAttributes } from 'react';
import Info from './Info';

/** Campo password con pulsante mostra/nascondi. Il copia-incolla funziona normalmente. */
export default function PasswordField(
  props: InputHTMLAttributes<HTMLInputElement> & { label: string; tip?: string },
) {
  const { label, id, tip, ...rest } = props;
  const [visible, setVisible] = useState(false);
  return (
    <div className="field">
      <label htmlFor={id}>
        {label}
        {tip && <Info text={tip} />}
      </label>
      <div className="input-group">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          autoComplete="off"
          spellCheck={false}
          {...rest}
        />
        <button
          type="button"
          className="btn ghost small"
          onClick={() => setVisible((v) => !v)}
          data-tip={
            visible
              ? 'Nasconde di nuovo il testo'
              : 'Mostra il testo digitato (attenzione a chi guarda lo schermo)'
          }
        >
          {visible ? 'Nascondi' : 'Mostra'}
        </button>
      </div>
    </div>
  );
}
