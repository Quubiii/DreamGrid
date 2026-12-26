<p align="center">
  <img src="dreamgrid-client/src/assets/branding/dreamgrid-mark.svg" alt="DREAM//GRID brand mark" width="84" />
</p>

<h1 align="center">DREAM//GRID</h1>

<p align="center">
  <strong>Digital atmosphere. Physical tabletop.</strong><br />
  An offline-first tabletop presentation and session support system for TTRPGs.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/RELEASE-XMAS-FF00A8?style=flat-square&labelColor=16091C" alt="XMAS Release" />
  <img src="https://img.shields.io/badge/.NET-10-00F6FF?style=flat-square&labelColor=16091C" alt=".NET 10" />
  <img src="https://img.shields.io/badge/React-19-00F6FF?style=flat-square&labelColor=16091C" alt="React 19" />
  <img src="https://img.shields.io/badge/ARCHITECTURE-OFFLINE--FIRST-9D00FF?style=flat-square&labelColor=16091C" alt="Offline-first architecture" />
</p>

<p align="center">
  <a href="#xmas-release">Release</a> ·
  <a href="#features">Features</a> ·
  <a href="#getting-started">Getting started</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#roadmap">Roadmap</a>
</p>

---

## Overview

**DREAM//GRID** brings digital maps, illustrations and live visual storytelling to a physical tabletop without replacing the things that make tabletop role-playing games special: dice, miniatures, imagination and the people around the table.

Designed as a self-contained tabletop device, it combines a dedicated player-facing display with a browser-based Game Master (GM) interface. The GM prepares scenes, organizes game sessions and controls what appears on the table, while players interact with the physical game as usual.

Inspired by **Wrocław Dream 2137**, a custom cyberpunk TTRPG setting, DREAM//GRID is system-agnostic and can be used with other tabletop RPGs. It is not a full virtual tabletop (VTT), a rules engine or an online multiplayer platform.

## XMAS Release

The **XMAS Release** establishes the core preparation-to-play workflow of DREAM//GRID: from importing visual assets and preparing scenes to running a game session on a dedicated tabletop display.

This release brings together the asset library, visual scene editor, Command Center, game session management, interactive fog of war, physical miniature calibration, device authentication and persistent display preferences. All essential application data is stored locally, and the production frontend can be served directly by the backend.

The focus of this release is the Game Master's experience and the physical tabletop itself. Player accounts, digital character sheets and post-session reporting remain outside the current release scope.

## Features

| Module | Capabilities |
| --- | --- |
| **Asset Library** | Import, preview, categorize, rename, reuse and delete static image assets. Automatic thumbnails, image validation and asset usage tracking. |
| **Scene Editor** | Create, edit and duplicate scenes; configure image position, scaling, rotation, fit, background, frame and private GM notes. |
| **Command Center** | Publish scenes in real time, inspect a private GM map, preview the tabletop display, navigate the session's scene queue and activate blackout. |
| **Fog of War** | Define named rectangular or polygonal visibility zones on battle and world maps. Reveal or conceal zones during gameplay while keeping the GM view separate from the tabletop view. |
| **Tactical Grid & Calibration** | Customize grid size, offset, color and opacity. Match an on-screen calibration circle to a physical miniature base, set additional spacing and save the calibration profile. |
| **Game Sessions** | Create sessions, arrange reusable scenes, start, pause, resume and end gameplay. Preserve scene-specific fog-of-war progress. |
| **Storage Management** | Monitor disk usage, identify unused assets, check references before deletion and protect the device against low storage capacity. |
| **Device Access** | Display-generated GM credentials, authenticated administration, a dedicated local display endpoint and physical-device access recovery. |
| **System & Appearance** | System health diagnostics, independent admin and display appearance, adjustable neon intensity and animations, and English/Polish localization. |

### Presentation modes

Scenes can be organized into five presentation modes:

- **Battlemap** - tactical maps for miniature-based encounters.
- **World Map** - regional, city and exploration maps.
- **Scene Illustration** - locations, characters and narrative artwork.
- **Handout** - visual clues, documents and other player-facing images.
- **Ambient** - atmospheric backgrounds and visual interludes.

### Visual identity

DREAM//GRID ships with three built-in themes sharing the same application functionality:

| Theme | Style | Palette |
| --- | --- | --- |
| **OVERDRIVE** (default) | Neon cyberpunk | Magenta `#FF00A8` / cyan `#00F6FF` |
| **BLACKOUT** | Industrial cyberpunk | Yellow / cyan |
| **CLOUD** | Light, system-agnostic | Neutral light interface |

The GM interface and tabletop system screens can use independent themes and language preferences. BLACKOUT is also the name of the visual theme; the live blackout control is a separate presentation feature.

## A typical game session

1. **Prepare** - upload maps and artwork, create scenes, add private GM notes and configure visibility zones.
2. **Calibrate** - place a miniature on the tabletop reference circle, adjust its diameter and save the physical grid profile.
3. **Organize** - create a game session and arrange its scene queue.
4. **Play** - start the session and open the Command Center. Publish scenes, reveal areas of the map and control what players see.
5. **Resume or finish** - pause and resume gameplay when needed, or end the session and return the display to its welcome screen.

## Hardware concept

The intended deployment is a dedicated tabletop unit built around a **Dell Wyse 5070 thin client**, a monitor integrated into a protective tabletop enclosure and a wireless network adapter. The target device has 32 GB of local storage and limited computational resources.

The thin client acts as the application server, local storage and display controller. The GM uses a separate browser-capable device over a suitably configured local network. No external server or cloud service is required for the core application at runtime.

The hardware concept is not a strict requirement for running the software locally on a development machine.

## Getting started

### Prerequisites

- .NET 10 SDK
- Node.js 22.12+ (or a compatible newer Node.js version) and npm
- Web browser
- Available local disk space

Clone the repository:

```bash
git clone https://github.com/Quubiii/DreamGrid.git
cd DreamGrid
```

### Run the application locally

Build the frontend into the backend's static web root:

```bash
cd dreamgrid-client
npm ci
npm run build -- --outDir ../DreamGrid.Api/wwwroot --emptyOutDir
cd ..
```

Start the backend from the repository root:

```bash
dotnet run --project DreamGrid.Api
```

Open the following two pages in separate browser windows:

| Interface | Local URL |
| --- | --- |
| Tabletop display | http://127.0.0.1:5081/display |
| GM administration | http://localhost:5080/admin |

The tabletop display shows generated login credentials. Enter those credentials in the GM administration panel. The display then becomes available for live presentation.

> The display endpoint is restricted to the local device and requires the exact `127.0.0.1:5081` host. A missing network configuration warning on a local setup does not prevent the generated credentials from being displayed.

### Frontend development

Keep the backend running and start Vite in another terminal:

```bash
cd dreamgrid-client
npm run dev
```

Use [http://localhost:5173/admin](http://localhost:5173/admin) for the development GM interface. Vite proxies `/api` and `/hubs` to the backend on port `5080`. Keep the tabletop display open at its backend-served URL; rebuild the static frontend when testing changes to that display.

Run the frontend formatting, lint and build checks:

```bash
npm run check
```

### Device deployment

After building the frontend into `DreamGrid.Api/wwwroot` as shown above, a Linux x64 self-contained publish can be produced from the repository root:

```bash
dotnet publish DreamGrid.Api/DreamGrid.Api.csproj -c Release -r linux-x64 --self-contained true
```

The backend serves the compiled SPA together with the REST API and SignalR hub. By default, the GM and display listeners are bound to loopback. Remote GM access requires explicit device-side network and endpoint configuration; the connection screen reads `Device:NetworkName` and `Kestrel:Endpoints:Hotspot:Url` from configuration.

Hotspot provisioning, kiosk startup and operating-system service configuration are not included as automated setup scripts in this repository. Use a trusted local network; this release is not intended for direct exposure to the public internet.

## Architecture

```mermaid
flowchart LR
    GM[GM browser] -->|REST / SignalR| API[ASP.NET Core]
    API <-->|Real-time updates| DISPLAY[Local tabletop display]
    API --> DB[(SQLite)]
    API --> FILES[Local asset storage]
```

The backend is responsible for data persistence, asset processing, authentication and presentation state. The React frontend provides separate GM and tabletop experiences, with SignalR used for live synchronization.

| Layer | Technologies |
| --- | --- |
| Backend | C#, .NET 10, ASP.NET Core Minimal APIs |
| Frontend | React 19, TypeScript, Vite |
| Live communication | ASP.NET Core SignalR |
| Persistence | SQLite, local filesystem |
| Rendering & imaging | SVG, SkiaSharp |
| Client state & data | Zustand, TanStack Query |
| Localization | i18next, react-i18next |
| Code quality | Oxlint, Prettier, TypeScript build checks |

### Repository structure

```text
DreamGrid/
├── DreamGrid.Api/                  # ASP.NET Core backend
│   ├── Contracts/                  # API request and response contracts
│   │   ├── Assets/
│   │   ├── Presentation/
│   │   ├── Scenes/
│   │   ├── Sessions/
│   │   ├── Storage/
│   │   └── System/
│   ├── Domain/                     # Core domain model
│   │   ├── Entities/
│   │   ├── Enums/
│   │   └── ValueObjects/
│   ├── Endpoints/                  # Minimal API endpoints
│   ├── Hubs/                       # SignalR communication
│   ├── Infrastructure/             # Infrastructure implementations
│   │   ├── Imaging/
│   │   ├── Persistence/
│   │   ├── Repositories/
│   │   └── Storage/
│   ├── Properties/                 # Launch configuration
│   ├── Security/                   # Device access and authorization
│   ├── Services/                   # Application services
│   ├── TestAssets/                 # Development and testing assets
│   ├── appsettings.json
│   ├── appsettings.Development.json
│   ├── DreamGrid.Api.csproj
│   ├── DreamGrid.Api.http
│   └── Program.cs
│
├── dreamgrid-client/               # React + TypeScript frontend
│   ├── public/                     # Public resources and font licenses
│   ├── src/
│   │   ├── admin/                  # GM administration interface
│   │   ├── api/                    # Backend API integration
│   │   ├── app/                    # Application setup
│   │   ├── assets/                 # Branding and typography
│   │   ├── components/             # Shared UI components
│   │   ├── display/                # Player-facing tabletop display
│   │   ├── features/               # Feature-oriented modules
│   │   │   ├── assets/
│   │   │   ├── auth/
│   │   │   ├── calibration/
│   │   │   ├── dashboard/
│   │   │   ├── presentation/
│   │   │   ├── scenes/
│   │   │   ├── sessions/
│   │   │   ├── settings/
│   │   │   ├── storage/
│   │   │   └── system/
│   │   ├── i18n/                   # English and Polish localization
│   │   ├── stores/                 # Client-side state management
│   │   ├── styles/                 # Shared styles
│   │   ├── themes/                 # Visual themes
│   │   │   ├── cyberpunk/
│   │   │   └── neutral/
│   │   ├── types/                  # Shared TypeScript types
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── README.md
│
├── docs/                           # Product and design documentation
│   ├── brand-guidelines.md
│   ├── description.md
│   └── functional-requirements.md
│
├── .editorconfig
├── .gitattributes
├── .gitignore
├── DreamGrid.slnx                  # .NET solution
└── README.md                       # Project documentation
```

The repository is organized into two main application layers:
an ASP.NET Core backend and a feature-oriented React frontend.
Product requirements, design guidelines and the broader project
vision are maintained separately in the `docs/` directory.

Generated build artifacts, local runtime data, installed dependencies
and IDE-specific files are intentionally omitted from this overview.

### Local data and release limits

- Supported image formats: static PNG, JPEG and WebP.
- Maximum image file size: **32 MiB**.
- Maximum image dimensions: **4096 × 4096 pixels**.
- Runtime data is stored in the configured `Storage:RootPath` directory (defaults to `DreamGrid.Api/Data` when running from the project). This includes `dreamgrid.db`, uploaded assets and generated thumbnails.

Back up the runtime data directory separately from the source code, preferably while the application is stopped. Runtime data and generated frontend builds are excluded from Git.

## Roadmap

The broader DREAM//GRID concept extends beyond the XMAS Release. Planned capabilities include:

- Additional asset and presentation formats: PDF, plain text, Markdown and compatible Universal VTT imports.
- Narrative text scenes and configurable text overlays.
- Optional player access and digital character management.
- Session journaling, editable session reports and PDF export.
- Further network and standalone device integration, including automated hotspot recovery.

These are planned directions described in the project documentation, not features claimed as available in this release. Automated rules enforcement, dice rolling, combat automation, online multiplayer and physical miniature tracking are outside the project's intended scope.

## Documentation

- [Project description](docs/description.md) — product vision, goals, hardware concept and intended scope.
- [Functional requirements](docs/functional-requirements.md) — detailed system requirements and planned capabilities.
- [Brand guidelines](docs/brand-guidelines.md) — visual identity, themes and design principles.
- [API request examples](DreamGrid.Api/DreamGrid.Api.http) — HTTP requests for backend development and manual verification.

The product documents describe the wider project vision and may include functionality beyond the current implementation.

---

<p align="center">
  <strong>DREAM//GRID</strong><br />
  <sub>XMAS Release · 2026</sub>
</p>