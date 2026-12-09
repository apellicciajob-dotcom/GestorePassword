import { estimateStrength } from '../../core/strength';

/** Barra di robustezza con stima dell'entropia (bit). */
export default function StrengthMeter({ password }: { password: string }) {
  const s = estimateStrength(password);
  return (
    <div className="strength" aria-live="polite">
      <div className={`strength-bar level-${password ? s.level : 'none'}`}>
        <span />
      </div>
      <small>{password ? `Robustezza: ${s.label} (~${s.bits} bit)` : 'Robustezza: —'}</small>
    </div>
  );
}
