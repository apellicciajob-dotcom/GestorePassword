import { useEffect } from 'react';
import { api } from './api';

const EVENTS = [
  'mousemove',
  'mousedown',
  'pointerdown',
  'click',
  'keydown',
  'wheel',
  'touchstart',
  'focusin',
  'contextmenu',
] as const;
const THROTTLE_MS = 1000; // ben sotto il minimo del blocco automatico (30 secondi)

/**
 * Segnala al processo principale che l'utente è attivo, così il timer di inattività riparte.
 * Il timer e la decisione di bloccare restano nel main: qui si invia solo il segnale (al massimo ogni secondo).
 */
export function useActivityReporter(): void {
  useEffect(() => {
    let last = 0;
    const report = () => {
      const now = Date.now();
      if (now - last < THROTTLE_MS) return;
      last = now;
      api.reportActivity();
    };
    for (const e of EVENTS) window.addEventListener(e, report, { passive: true, capture: true });
    report();
    return () => {
      for (const e of EVENTS) window.removeEventListener(e, report, true);
    };
  }, []);
}
