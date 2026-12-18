# DAQS

DAQS is a desktop application for collecting and analysing measurements from a laboratory data acquisition system. It reads data from a Keithley DAQ6510 and a thermocouple module connected to the computer. It shows live charts, stores and filters measurement history, and fits models to the collected data.

This repository contains the user interface (React + Vite) and the desktop application built on it ([Tauri 2](https://tauri.app)).

## Download

**[Latest release](https://github.com/bogunoz-services/platform/releases/latest)**: macOS on Apple Silicon (M1 or newer), macOS 13 or later.

1. Download `DAQS_<version>_aarch64.dmg`, open it and drag **DAQS** to **Applications**.
2. The application is not notarized by Apple, so macOS blocks the first start. Click **Done**, open **System Settings → Privacy & Security** and click **Open Anyway** next to the message about DAQS. Alternatively run `xattr -dr com.apple.quarantine /Applications/DAQS.app` in Terminal.
3. On first start choose where data is stored (see below) and sign in with e-mail or Google.

New versions are announced in **Notifications** (the user menu, bottom left). Click the notification to see the changelog, then install the update and restart.

## Two parts, installed separately

| Part | For whom | What it contains |
|---|---|---|
| **Desktop application** (`.dmg`) | every user, on the computer connected to the instrument | user interface, instrument communication, data fitting, and optionally a local database |
| **Server** (`daqs-server-<version>.tar.gz`) | optional, an administrator on a Linux server with Docker | shared database for measurements and fittings, HTTPS gateway |

On first start the application asks for a mode. You can change it later in **Application settings** in the user menu.

- **On this computer**: everything runs locally and the data stays on the user's computer (SQLite in `~/Library/Application Support/io.github.bogunoz-services.daqs`). No server or network is needed, except for signing in.
- **Connect to a server**: measurements and fittings are stored on a shared server, whose address the administrator provides. The instrument is still connected to the user's computer.

Server installation is described in the [server guide](https://github.com/bogunoz-services/platform/blob/main/server/README.md).

## Architecture

```
DAQS.app (Tauri)
├── user interface (this repository, src/)
└── Python services started by the application on 127.0.0.1, random ports
    ├── daqs-service            instrument communication (PyVISA)          ─┐
    ├── ptr-service             data fitting                                │ always on this computer
    ├── data-platform-service   measurements database                      ─┤ on this computer (SQLite)
    └── ptr-platform-service    fittings database                          ─┘ or on the server (MySQL)
```

The services live in separate repositories: [daqs](https://github.com/bogunoz-services/daqs) (`daqs-service`, `data-platform-service`) and [ptr-analysis](https://github.com/bogunoz-services/ptr-analysis) (`ptr-service`, `ptr-platform-service`). The application bundles them together with a standalone Python 3.13 runtime, so users do not need to install Python.

Users sign in with Firebase Authentication. Every request to the data services carries a Firebase ID token, which the services verify. A server can additionally restrict access to selected e-mail domains or addresses.

## Development

Requirements: Node.js 24, and for the desktop application also Rust (`rustup`) and Xcode Command Line Tools.

Copy `.env.example` to `.env` and fill in the Firebase configuration. The services are expected next to this repository (`../daqs`, `../ptr-analysis`).

```bash
npm ci
npm run dev                 # user interface at http://localhost:5173, services from VITE_* URLs in .env
```

Desktop application:

```bash
src-tauri/scripts/build-python-bundle.sh    # Python runtime + services into src-tauri/resources/runtime (~500 MB)
npx tauri dev                               # or: npx tauri build --bundles app
```

The application finds service addresses at runtime (`src/lib/runtime-config.ts`):

1. `window.__APP_CONFIG__` in the desktop application, injected by Tauri
2. `/config.json` in the Docker image (nginx), generated from environment variables
3. `VITE_*` variables when using `npm run dev`

### Releases

Releases are built manually on an Apple Silicon Mac and published in [bogunoz-services/platform](https://github.com/bogunoz-services/platform/releases):

1. Write the changelog in `src-tauri/release-notes/<version>.md`.
2. Tag the same version in the `daqs` and `ptr-analysis` repositories, because the server builds its images from these tags.
3. Run `src-tauri/scripts/release-macos.sh <version>`. It builds the DMG, a signed update package, `latest.json` and the server package, and publishes the release with `gh`.

Update packages are signed with a key kept outside the repository (`~/.tauri/daqs-updater.key`). Installed applications accept only updates signed with this key.

Google sign-in in the desktop application uses the system browser (OAuth 2.0 with PKCE and a loopback redirect). It needs a Google OAuth client of type *Desktop app* in the Firebase project, configured in `.env` as `GOOGLE_DESKTOP_CLIENT_ID` / `GOOGLE_DESKTOP_CLIENT_SECRET`.
