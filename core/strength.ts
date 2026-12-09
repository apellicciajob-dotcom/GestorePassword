/**
 * Stima della robustezza di una password (entropia in bit). È una STIMA basata sull'insieme di
 * caratteri usati e sulla lunghezza: per password generate casualmente è accurata, per password
 * scelte da una persona è un limite superiore ottimistico.
 */
export type StrengthLabel = 'molto debole' | 'debole' | 'discreta' | 'forte' | 'molto forte';

export interface Strength {
  bits: number;
  label: StrengthLabel;
  /** 0..4, per colorare la barra. */
  level: 0 | 1 | 2 | 3 | 4;
}

export function estimateStrength(password: string): Strength {
  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/[0-9]/.test(password)) pool += 10;
  if (/[^A-Za-z0-9]/.test(password)) pool += 33;
  const chars = [...password];
  // Caratteri ripetuti aggiungono poca informazione: contiamo solo quelli distinti con peso pieno.
  const distinct = new Set(chars).size;
  const effective = distinct + (chars.length - distinct) * 0.25;
  const bits = pool === 0 ? 0 : Math.round(effective * Math.log2(pool));
  return entropyToStrength(bits);
}

/** Mappa un valore di entropia (bit) su etichetta e livello della barra. */
export function entropyToStrength(bits: number): Strength {
  const level = bits < 40 ? 0 : bits < 60 ? 1 : bits < 80 ? 2 : bits < 110 ? 3 : 4;
  const labels: StrengthLabel[] = ['molto debole', 'debole', 'discreta', 'forte', 'molto forte'];
  return { bits, label: labels[level], level: level as Strength['level'] };
}
