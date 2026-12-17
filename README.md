**🇬🇧 English** · **[🇮🇹 Leggi in Italiano](README.it.md)**

# 🔐 ApexCore Password Manager

**A password manager that keeps your passwords on your own disk, and nowhere else.**

ApexCore Password Manager is a desktop password manager for Windows. There is no account, no server, no sync service and no telemetry: your encrypted vault is a single file on your own PC. The app's only network request is the automatic update check on GitHub (see [Updates](#-updates)).

[**⬇ Download the latest release**](https://github.com/apellicciajob-dotcom/GestorePassword/releases/latest) · Windows 10/11 · available in 🇬🇧 English, 🇮🇹 Italiano, 🇪🇸 Español, 🇫🇷 Français and 🇩🇪 Deutsch

## 🛡 Why ApexCore Password Manager?

> **If you want a password manager that never uploads your data and keeps everything on your own disk, this is it.**

Cloud managers such as Bitwarden or 1Password are excellent products, but they all rely on someone else's servers: your (encrypted) vault is uploaded, synced and stored in the cloud, and you have to trust the account, the service and its uptime.

ApexCore Password Manager takes the opposite approach:

- **100% local.** The app has no backend and no cloud. Your vault is one encrypted file, `vault.enc`, in your user data folder.
- **Zero cloud, zero account.** Nothing to sign up for, nothing to log in to, no subscription.
- **Zero telemetry.** The app sends no data about you or your vault. Its only network request is the update check, which just downloads public release files from GitHub. Your data never leaves your PC unless _you_ copy a file somewhere.
- **You own the backups.** Export an encrypted backup to a USB stick or a NAS whenever you want, and restore it just as easily.
- **Open and auditable.** The whole source code is in this repository.

The trade-off is deliberate: no cloud means no automatic sync between devices. In exchange you get a vault that no server breach can ever expose.

## ✨ Features

- **Strong encryption at rest**: AES-256-GCM with a random vault key; the unlock key is derived from your master password with scrypt (N=2^17).
- **Recovery key** shown once at creation, so you are never locked out by hardware changes.
- **Many entry types**: website logins, PINs, API keys, secure notes, multiple credentials, cards and more, with custom icons and expiry reminders.
- **Change master password** from Settings (old password once, new one twice, with a strength meter).
- **Password generator** (random passwords and Italian-word passphrases) with a live strength meter.
- **Automatic locking**: on inactivity, on minimise, when Windows locks or sleeps, plus a global lock shortcut. Keys are wiped and the clipboard is cleared on lock.
- **Clipboard protection**: copied secrets are cleared automatically after a few seconds.
- **Bin with 30-day recovery** for deleted entries.
- **Search by field**: search everywhere, or only in Name, Username or URL (so "gmail" can match a name without matching every @gmail.com username). Quick type filters wrap onto several rows, and the list column can be resized by dragging the divider.
- **Settings in sections** (General, Security, Backups and expiries) that save automatically.
- **Automatic updates** (see below).
- **Password audit**: flags weak, reused and old passwords (report only, nothing is changed).
- **Import** from Chrome, Edge, Firefox (CSV) or from our CSV/Excel template, with a downloadable report explaining every rejected row.
- **Export**: encrypted backup (`.vpbackup`) with merge or full restore, and an optional plain-text CSV export (with clear warnings).
- **5 languages** with a language selector in Settings, applied instantly.

## 📸 Screenshots

| English                                               | Italiano                                                  |
| ----------------------------------------------------- | --------------------------------------------------------- |
| ![Vault, English](docs/screenshots/vault-en.png)      | ![Vault, Italiano](docs/screenshots/vault-it.png)         |
| ![Data screen, English](docs/screenshots/data-en.png) | ![Schermata Dati, Italiano](docs/screenshots/data-it.png) |

## 📦 Install

1. Open the [**latest release**](https://github.com/apellicciajob-dotcom/GestorePassword/releases/latest) and download `ApexCore-Password-Manager-Setup-<version>.exe`.
2. Run the installer.

> **Windows SmartScreen:** the installer is not code-signed, so Windows may show "Windows protected your PC". Click **More info**, then **Run anyway**.

On first start you choose a master password (at least 12 characters; a long phrase is best) and save your recovery key. **The master password cannot be recovered if you forget it.**

> ℹ️ The optional second factor (Windows Hello) is currently **disabled**: the vault opens with the master password alone. The code is in place and will be enabled in a future release.

## 🔄 Updates

The app checks the GitHub releases at startup and then every 6 hours. If a newer version exists it downloads it in the background and asks, in a native dialog, whether to restart and install it ("Later" postpones it). The file is verified with the SHA-512 hash published in `latest.yml`; no personal data is sent. Events and errors are written to `aggiornamenti.log` in the app data folder. There is currently no setting to turn the check off.

## 🛠 Build from source

```powershell
npm install
npm run dev          # development (Vite + Electron)
npm run check        # typecheck + lint + tests
npm run dist:win     # Windows installer in release/ (local build, nothing is published)
```

**Publishing a release:** bump the version (`npm version X.Y.Z --no-git-tag-version`), run `npm run check` and `npm run dist:win`, then create the GitHub Release with **three** files: the installer, its `.blockmap` and `latest.yml` (without `latest.yml` installed apps cannot see the update). The `publish` block of `electron-builder.yml` points to this repository.

The Italian documentation ([README.it.md](README.it.md)) contains the full technical and security notes.

## 🌍 Translations

Translations (English, Spanish, French, German) live in [`core/locales`](core/locales); the Italian text in the code is the source. Improvements are welcome.
