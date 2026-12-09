/** Categorie/icone predefinite per le voci. Solo identificatori: i disegni stanno nell'interfaccia. */
export const ICONS = [
  { key: 'generico', label: 'Generico' },
  { key: 'banca', label: 'Banca' },
  { key: 'social', label: 'Social' },
  { key: 'lavoro', label: 'Lavoro' },
  { key: 'shopping', label: 'Shopping' },
  { key: 'email', label: 'Email' },
  { key: 'cloud', label: 'Cloud' },
  { key: 'svago', label: 'Svago' },
  { key: 'salute', label: 'Salute' },
  { key: 'casa', label: 'Casa e utenze' },
  { key: 'viaggi', label: 'Viaggi' },
  { key: 'pa', label: 'Pubblica amm.' },
  { key: 'telefono', label: 'Telefono' },
  { key: 'sviluppo', label: 'Sviluppo' },
] as const;

export type IconKey = (typeof ICONS)[number]['key'];

export function isIconKey(v: unknown): v is IconKey {
  return typeof v === 'string' && ICONS.some((i) => i.key === v);
}
