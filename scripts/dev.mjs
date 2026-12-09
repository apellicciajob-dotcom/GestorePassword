// Avvio sviluppo senza dipendenze extra: Vite dev server + compilazione main + Electron.
import { spawn, spawnSync } from 'node:child_process';
import { createServer } from 'vite';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const electronPath = require('electron'); // percorso dell'eseguibile Electron

const server = await createServer();
await server.listen();
const url = server.resolvedUrls?.local[0] ?? 'http://localhost:5173/';

const tsc = spawnSync('npx', ['tsc', '-p', 'tsconfig.electron.json'], {
  stdio: 'inherit',
  shell: true,
});
if (tsc.status !== 0) {
  await server.close();
  process.exit(tsc.status ?? 1);
}

const electron = spawn(electronPath, ['.'], {
  stdio: 'inherit',
  env: { ...process.env, VITE_DEV_SERVER_URL: url },
});
electron.on('exit', async (code) => {
  await server.close();
  process.exit(code ?? 0);
});
