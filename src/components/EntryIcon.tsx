import type { EntryView } from '../../core/api';
import type { IconKey } from '../../core/icons';

// Disegni semplici a tratto (24x24), tutti locali: nessuna risorsa da internet.
const PATHS: Record<IconKey, string> = {
  generico: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',
  banca: 'M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18',
  social:
    'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M17 10a2.5 2.5 0 1 0 0-5M17.5 14c2.2.4 3.5 2.4 3.5 5',
  lavoro: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16',
  shopping: 'M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0',
  email: 'M3 6h18v12H3zM3 7l9 7 9-7',
  cloud: 'M7 18a4 4 0 0 1-.5-7.97A6 6 0 0 1 18 9.5 4 4 0 0 1 17 18z',
  svago: 'M5 4l14 8-14 8z',
  salute: 'M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z',
  casa: 'M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6',
  viaggi: 'M3 12l18-8-5 16-4-6-4 3zM12 14l9-10',
  pa: 'M4 20h16M6 20V10h12v10M12 4l7 4H5zM9 14h2M13 14h2',
  telefono: 'M8 3h8v18H8zM11 18h2',
  sviluppo: 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 5l-4 14',
};

export function IconGlyph({ icon, size = 20 }: { icon: IconKey; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[icon]} />
    </svg>
  );
}

/** Avatar della voce: l'icona scelta dall'utente, altrimenti l'iniziale del nome. */
export default function EntryIcon({
  entry,
  big = false,
}: {
  entry: Pick<EntryView, 'name' | 'icon'>;
  big?: boolean;
}) {
  const icon = entry.icon && entry.icon in PATHS ? (entry.icon as IconKey) : null;
  return (
    <span className={`avatar ${big ? 'big' : ''}`} aria-hidden="true">
      {icon ? (
        <IconGlyph icon={icon} size={big ? 26 : 20} />
      ) : (
        entry.name.trim().charAt(0).toUpperCase()
      )}
    </span>
  );
}
