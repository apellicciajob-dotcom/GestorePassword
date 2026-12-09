import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';

// La versione mostrata nell'app viene sempre da package.json: niente da aggiornare a mano.
const { version } = JSON.parse(
  readFileSync(new URL('./package.json', import.meta.url), 'utf8'),
) as {
  version: string;
};

// CSP rigorosa per la build di produzione (vedi index.html).
// In sviluppo Vite inietta script/stili inline e usa un WebSocket per l'HMR,
// quindi la sostituiamo con una versione più permissiva SOLO con `vite serve`.
const DEV_CSP =
  "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; " +
  "connect-src 'self' ws://localhost:*; img-src 'self' data:; object-src 'none'; base-uri 'none'";

function devCsp(): Plugin {
  return {
    name: 'dev-csp',
    apply: 'serve',
    transformIndexHtml: (html) =>
      html.replace(
        /(<meta\s+http-equiv="Content-Security-Policy"\s+content=")[^"]*(")/,
        `$1${DEV_CSP}$2`,
      ),
  };
}

export default defineConfig({
  plugins: [react(), devCsp()],
  define: { __APP_VERSION__: JSON.stringify(version) },
  base: './', // percorsi relativi: l'app in produzione è caricata via file://
  build: { outDir: 'dist', emptyOutDir: true },
  server: { port: 5173, strictPort: true },
  test: { include: ['tests/**/*.test.ts'], environment: 'node' },
});
