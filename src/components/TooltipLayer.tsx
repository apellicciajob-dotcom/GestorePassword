import { useEffect, useRef, useState } from 'react';

/**
 * Tooltip globale: qualunque elemento con l'attributo `data-tip="testo"` mostra un fumetto al passaggio
 * del mouse o alla selezione da tastiera. Il fumetto è posizionato in `fixed`, quindi non viene mai
 * tagliato dai pannelli con scorrimento. Esc lo chiude.
 */
const DELAY_MS = 350;

interface Shown {
  text: string;
  x: number;
  y: number;
  below: boolean;
}

export default function TooltipLayer() {
  const [shown, setShown] = useState<Shown | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const current = useRef<Element | null>(null);
  const bubble = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hide = () => {
      window.clearTimeout(timer.current);
      current.current = null;
      setShown(null);
    };
    const target = (e: Event) =>
      e.target instanceof Element ? e.target.closest('[data-tip]') : null;
    const show = (el: Element, delay: number) => {
      if (current.current === el) return;
      hide();
      current.current = el;
      timer.current = window.setTimeout(() => {
        const text = el.getAttribute('data-tip');
        if (!text || !el.isConnected) return;
        const r = el.getBoundingClientRect();
        const below = r.bottom + 90 < window.innerHeight;
        setShown({ text, x: r.left + r.width / 2, y: below ? r.bottom + 8 : r.top - 8, below });
      }, delay);
    };
    const over = (e: Event) => {
      const el = target(e);
      if (el) show(el, DELAY_MS);
      else hide();
    };
    const focus = (e: Event) => {
      const el = target(e);
      if (el) show(el, 0);
    };
    const key = (e: KeyboardEvent) => e.key === 'Escape' && hide();
    document.addEventListener('mouseover', over);
    document.addEventListener('focusin', focus);
    document.addEventListener('focusout', hide);
    document.addEventListener('mousedown', hide);
    document.addEventListener('keydown', key);
    window.addEventListener('blur', hide);
    return () => {
      hide();
      document.removeEventListener('mouseover', over);
      document.removeEventListener('focusin', focus);
      document.removeEventListener('focusout', hide);
      document.removeEventListener('mousedown', hide);
      document.removeEventListener('keydown', key);
      window.removeEventListener('blur', hide);
    };
  }, []);

  // Dopo il primo disegno si centra sul bersaglio ma restando dentro la finestra.
  useEffect(() => {
    const b = bubble.current;
    if (!shown || !b) return;
    const w = b.offsetWidth;
    const left = Math.min(Math.max(8, shown.x - w / 2), window.innerWidth - w - 8);
    b.style.left = `${left}px`;
    b.style.top = `${shown.y}px`;
    b.style.transform = shown.below ? 'none' : 'translateY(-100%)';
    b.style.visibility = 'visible';
  }, [shown]);

  if (!shown) return null;
  return (
    <div ref={bubble} className="tooltip" role="tooltip" style={{ visibility: 'hidden' }}>
      {shown.text}
    </div>
  );
}
