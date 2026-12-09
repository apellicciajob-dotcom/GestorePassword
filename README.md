# VaultPersonale

Gestore di password personale (MVP): locale, cifrato a riposo, doppio fattore all'apertura.
Electron + React + TypeScript. Nessun backend, nessun cloud.

> Stato: **Fase 0** (scheletro). Piattaforma attuale: solo Windows. Il supporto macOS è rimandato.

## Comandi

| Comando            | Effetto                                              |
| ------------------ | ---------------------------------------------------- |
| `npm install`      | Installa le dipendenze                               |
| `npm run dev`      | Sviluppo (Vite + Electron)                           |
| `npm run build`    | Compila renderer (`dist/`) e main (`dist-electron/`) |
| `npm start`        | Build e avvio dell'app compilata                     |
| `npm run check`    | Typecheck + lint + test                              |
| `npm run dist:win` | Installer Windows (`release/`), build locale         |

## Struttura

- `core/` logica indipendente dalla piattaforma (crittografia, vault, porte/interfacce): niente Node/Electron/DOM
- `electron/` processo main e preload (unico ponte verso il renderer)
- `src/` frontend React (`components/`, `screens/`, `lib/`, `styles/`)
- `native/` addon nativi (Windows Hello, dalla Fase 1)
- `tests/` test automatici
- `assets/` icone e risorse

## Sicurezza (hardening attivo)

`contextIsolation`, `sandbox`, `nodeIntegration: false`, CSP rigorosa (senza script/stili inline),
permessi negati, nessuna navigazione o nuova finestra, DevTools solo in sviluppo, istanza singola,
IPC con verifica dell'origine. `Math.random()` è vietato dal lint: solo CSPRNG di `crypto`.

## Dati sensibili

`vault.enc` e le recovery key non vanno MAI nel repository (vedi `.gitignore`).
GitHub è usato solo come repository del codice; il NAS solo per backup manuali.

## Architettura multipiattaforma (predisposizione Android)

Android (Capacitor, frontend React riusato) � **futuro** e non implementato. Per prepararlo:
`core/` contiene la logica portabile e dichiara in `core/ports.ts` le interfacce `VaultStorage`
e `SecondFactorProvider`. Ogni piattaforma fornisce un adapter: Windows = file system + Windows Hello
(`electron/`), Android = plugin Capacitor + BiometricPrompt/Keystore. Il lint impedisce al core di
importare API di piattaforma.
