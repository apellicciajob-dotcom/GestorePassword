import { entropyToStrength, estimateStrength } from '../../core/strength';
import { useTranslation } from 'react-i18next';

/** Barra di robustezza. Con `bits` usa l'entropia teorica (password generate); altrimenti stima da `password`. */
export default function StrengthMeter({ password, bits }: { password: string; bits?: number }) {
  const { t } = useTranslation();
  const s = bits !== undefined ? entropyToStrength(bits) : estimateStrength(password);
  const empty = bits === undefined && !password;
  return (
    <div
      className="strength"
      aria-live="polite"
      data-tip={t(
        'Stima di quanto è difficile indovinare la password. Più bit = più sicura. Puntare almeno a “Buona”.',
      )}
    >
      <div className={`strength-bar level-${empty ? 'none' : s.level}`}>
        <span />
      </div>
      <small>
        {empty
          ? t('Robustezza: —')
          : t('Robustezza: {{label}} (~{{bits}} bit di entropia)', {
              label: t(s.label),
              bits: s.bits,
            })}
      </small>
    </div>
  );
}
