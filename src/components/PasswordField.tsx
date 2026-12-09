import { useState, type InputHTMLAttributes } from 'react';

/** Campo password con pulsante mostra/nascondi. Il copia-incolla funziona normalmente. */
export default function PasswordField(
  props: InputHTMLAttributes<HTMLInputElement> & { label: string },
) {
  const { label, id, ...rest } = props;
  const [visible, setVisible] = useState(false);
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="input-group">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          autoComplete="off"
          spellCheck={false}
          {...rest}
        />
        <button type="button" className="btn ghost small" onClick={() => setVisible((v) => !v)}>
          {visible ? 'Nascondi' : 'Mostra'}
        </button>
      </div>
    </div>
  );
}
