# Amethyst: A Local-First Journal for Plural Systems

![Amethyst Logo](https://raw.githubusercontent.com/epugl/amethyst/main/assets/logo.png)

## Overview

**Amethyst** is a local-first desktop journaling and system-management application designed for plural systems. It provides a private, portable space where system members can record their thoughts, manage member profiles, and maintain awareness of their inner system — all without external calls, tracking, or cloud sync.

> **Core philosophy**: Everything stays on your machine. No telemetry. No cloud sync. Your data is yours.

## What It Does

Amethyst helps plural systems:

- **Manage member profiles** — store names, pronouns, nicknames, emoji, colors, descriptions, roles, tags, birthdays, and formation dates
- **Journal entries** — write and organize entries with tags, member attribution, and markdown editing via CodeMirror 6
- **System metadata** — track member count, total entries, and last-modified timestamps
- **Onboarding flow** — guided setup including vault folder selection and feature overview
- **Pluralkit integration** — optional import of existing Pluralkit data
- **Appearance customization** — dark mode, theme colors, and visual polish

### Key Features

| Feature | Description |
|---------|-------------|
| **Local-first storage** | All data stored as plain markdown and JSON files in a folder you own |
| **Member profiles** | Complete profiles with names, pronouns, visual identifiers, and system roles |
| **Markdown journaling** | CodeMirror 6-based editor with live preview, tagging, and member attribution |
| **Search & filtering** | Search entries by title or body text |
| **Vault management** | Open, close, and switch between vault folders |
| **Recent vaults** | Quick re-entry to previously used vaults |
| **Pluralkit import** | Import members and settings from an existing Pluralkit token |
| **No tracking** | Zero external calls, no analytics, no telemetry |

## Tech Stack

- **Electron 31+** — desktop application framework
- **Vite 5.2+** — build tool and dev server
- **React 18.3+** — UI library
- **TypeScript 5.5+** — type-safe development
- **Tailwind CSS 3.x** — utility-first styling with design tokens
- **shadcn/ui** + **Radix primitives** — accessible UI components
- **CodeMirror 6** — markdown editing component
- **Lucide React** — icon set
- **Vitest + Playwright** — testing stack
- **electron-builder** — Windows packaging

## Getting Started

### Prerequisites

- Node.js 20+ (or your system's supported Node version)
- Git (optional, for cloning)

### Installation

```bash
# Clone the repository
git clone https://github.com/mantislegion/amethyst.git

# Change into the project directory
cd amethyst

# Install dependencies
npm install
```

### First-Time Setup

1. **Start the application**:

   ```bash
   npm run dev
   ```

   This launches the Electron app in development mode.

2. **Open the vault picker**:
   - On first launch, you'll see an onboarding screen
   - Click "Get started with a vault folder"
   - Select a directory where Amethyst will store your vault data
   - The `.amethyst` subfolder will be created automatically containing:
     - `system.json` — system profile
     - `members/` — member profile JSON files
     - `entries/` — journal entry markdown files
     - `settings.json` — application settings
     - `attachments/` — uploaded files

3. **Complete onboarding**:
   - Review the feature overview (members, journal, settings)
   - Let the app load your vault data
   - Begin journaling or add members

### Usage

#### Creating a Journal Entry

1. Navigate to the **Journal** page
2. Click **"New entry"**
3. Fill in:
   - **Title** — optional, appears as the entry heading
   - **Written by** — select a member ID or leave as "System"
   - **Tags** — comma-separated tags for filtering
   - **Entry** — write your journal text in the markdown editor
4. Click **"Save entry"**

#### Managing Members

1. Navigate to the **Members** page
2. Use the interface to:
   - View existing member profiles
   - Add new members (assign name, pronouns, emoji, color, etc.)
   - Edit member details
   - Set a current "viewing as" member
   - Remove members

#### Adjusting Settings

1. Navigate to the **Settings** page
2. Configure:
   - **Vault path** — change or reset the data folder
   - **Viewing-as default** — set which member is shown by default
   - **Pluralkit token** — optional import token
   - **Appearance** — theme colors and display preferences

## Project Structure

```
amethyst/
├─ .vite/build/main.cjs        # Build configuration
├─ .oxlintrc.json             # Oxlint configuration
├─ .oxfmtrc.json              # Code formatter configuration
├─ forge.config.mjs           # Vite/rollup configuration for Electron
├─ src/
│  ├─ App.tsx                # Root component with page routing
│  ├─ main.js                # Electron main process + IPC handlers
│  ├─ context/
│  │   └─ VaultContext.tsx   # Vault state management context
│  ├─ pages/
│  │   ├─ JournalPage.tsx    # Journal viewing/editing
│  │   ├─ MembersPage.tsx    # Member management (referenced)
│  │   ├─ OnboardingPage.tsx # Onboarding flow
│  │   ├─ HomePage.tsx       # Home/dashboard page (referenced)
│  │   └─ SettingsPage.tsx   # Settings panel (referenced)
│  ├─ stores/
│  │   └─ MemberStore.tsx    # Member state management
│  └─ types.ts               # TypeScript type definitions
├─ .amethyst/                 # Vault data folder (created at runtime)
│  ├─ system.json            # System profile
│  ├─ members/               # Member JSON profiles
│  ├─ entries/               # Journal entry JSON files
│  ├─ settings.json          # Application settings
│  └─ attachments/           # Uploaded files
└─ prompt.txt                 # Original build specification (~180 pages)
```

### Configuration Files

- **vault-config.json** — stored in Electron's `userData` directory; tracks vault path, recent vaults, and current member
- **settings.json** — stored inside `.amethyst/`; appearance overrides and Pluralkit token
- **system.json** — stored inside `.amethyst/`; system name, tagline, default pronouns, custom field definitions

## Build & Packaging

### Development

```bash
npm run dev    # Vite dev server + Electron
```

### Production Build

```bash
npm run build  # Vite build
npm run dist   # electron-builder: creates OS-specific installers
```

The `electron-builder` config is in `forge.config.mjs` and produces Windows `.exe` installers by default.

### Testing

```bash
npm test       # Vitest unit tests
npm run test:e2e  # Playwright end-to-end tests
```

## Design Direction

- **Color palette** (design tokens in `src/main.css` or Tailwind config):
  - Base background: `#0D0B16` (near-black, indigo-leaning)
  - Accent: `#9565E8` (violet/purple)
  - Accent deep: `#7c3aed`
  - Accent bright: `#a78bfa`
  - Text: `#E4E6F0` (light on dark)
  - Muted: `#9898a8`
  - Raised/secondary: `#241f3d` / `#151228`

- **Typography**: System font stack with serif for entry bodies, display for headings
- **Spacing**: 4px / 8px scale
- **Rounded corners**: Consistent radius across surfaces
- **Dark-mode first**: Light mode available but dark is the default

## Data Format

### Member JSON

```json
{
  "id": "m-1",
  "name": "Alex",
  "pronouns": "they/them",
  "nicknames": ["Alex", "Lex"],
  "emoji": "🧡",
  "color": "#FF6B6B",
  "description": "A core member who loves hiking and obscure poetry.",
  "roles": ["core", "speaker"],
  "tags": ["anxious", "creative"],
  "birthday": "1995-03-15",
  "formationDate": "2018-06-01",
  "fieldValues": {"coreField": "value"},
  "theme": {"accent": "#9565E8", "layout": "compact"},
  "source": "manual",
  "status": "active"
}
```

### System JSON

```json
{
  "name": "Our System",
  "tagline": "Sharing our headspace, one entry at a time",
  "defaultPronouns": "they/them",
  "customFields": [
    {"key": "coreField", "label": "Core Field", "type": "text"}
  ]
}
```

### Entry Frontmatter

```markdown
---
authors: [m-1]
tags: [reflection, work]
visibility: private
date: 2025-01-15T10:30:00Z
---
```

## Security & Privacy

- **No external calls**: All data operations occur against the local vault folder
- **Path traversal protection**: Safe ID regex validation (`/^[A-Za-z0-9_-]{1,80}$/`)
- **No telemetry**: Zero analytics, no crash reporting to external services
- **User-owned data**: Everything stored in a folder you choose and control
- **IPC hardening**: Typed API via `window.amethyst` contextBridge; no direct `ipcRenderer` usage in renderers

## Frequently Asked Questions

### What's a "vault"?

A vault is simply a folder on your computer that Amethyst uses to store all your data. Think of it like a project folder — you choose where it goes, and Amethyst creates the `.amethyst` subfolder with the expected structure. You can have multiple vaults for different systems or contexts, and switch between them using the vault picker.

### Can I use Amethyst without Pluralkit?

Yes! Amethyst is designed to work perfectly without Pluralkit. The Pluralkit import is an optional feature for systems that already use Pluralkit and want to migrate their data. All core features — member management, journaling, settings — work independently.

### Is my data safe if I uninstall Amethyst?

Your data lives in the vault folder you chose. Uninstalling the app doesn't touch that folder. If you delete Amethyst and reinstall later, point it at the same vault folder and your data will be exactly where you left it.

### Can I have multiple vaults?

Yes. Use the vault picker to open different folders. Recent vaults are saved in the app config for quick switching. Each vault maintains its own independent data set.

## Roadmap / Build Plan

The project follows a 6-phase plan (P1–P6):

| Phase | Focus |
|-------|-------|
| **P1** | Scaffold — Electron + Vite + React + TypeScript + Tailwind |
| **P2** | Members — member management UI and vault storage |
| **P3** | Journal — markdown editing with CodeMirror 6, tagging, attribution |
| **P4** | Home — dashboard/home page |
| **P5** | Pluralkit import — token-based member/sync import |
| **P6** | Polish — accessibility, refinements, testing, packaging |

## License
WIP
