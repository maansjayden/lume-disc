# Lume Vehicle Identity — South African VIN & Licence Disc Decoder

> **100% client-side South African Vehicle Identification Number (VIN) decoder and eNaTIS PDF417 licence disc scanner**, engineered with privacy-by-design (POPIA minimality) and built-in South African statutory disclosures (CPA Section 49 & ECTA Section 43).

**Operated by:** Lume Systems (Pty) Ltd · **CIPC Reg No:** `2026/150953/07` · **Cape Town, South Africa**

![TypeScript](https://img.shields.io/badge/TypeScript-Strict-18181b?style=flat-square)
![React](https://img.shields.io/badge/React-18-18181b?style=flat-square)
![Vite](https://img.shields.io/badge/Vite-SPA-18181b?style=flat-square)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-Monochrome_Dark-18181b?style=flat-square)
![Privacy](https://img.shields.io/badge/Network_Telemetry-0_Bytes-059669?style=flat-square)

---

## Table of Contents

- [Overview](#overview)
- [Privacy-by-Design Architecture (POPIA Minimality)](#privacy-by-design-architecture-popia-minimality)
- [Core Features](#core-features)
  - [1. Dual Input Modes & VIN Cross-Check](#1-dual-input-modes--vin-cross-check)
  - [2. South African Licence Disc Scanner & `%MVL` Parser](#2-south-african-licence-disc-scanner--mvl-parser)
  - [3. South African VIN Decoding Engine](#3-south-african-vin-decoding-engine)
  - [4. Extensible SA Chassis / Platform Lookup](#4-extensible-sa-chassis--platform-lookup)
- [South African Legal Safeguards](#south-african-legal-safeguards)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Testing & Verification](#testing--verification)
- [Deployment (Static Hosting & Mobile Camera HTTPS)](#deployment-static-hosting--mobile-camera-https)
- [Continuing with an AI Coding Agent](#continuing-with-an-ai-coding-agent)
- [Disclaimer](#disclaimer)

---

## Overview

**Lume Vehicle Identity** is a free, public-facing browser utility for inspecting South African vehicle identification numbers and physical windscreen licence discs without uploading sensitive vehicle data to third-party servers.

It is designed for private buyers, technicians, and fleet inspectors who want instant structural VIN decoding, raw eNaTIS PDF417 barcode extraction, and side-by-side VIN discrepancy detection before proceeding to official NaTIS and SAPS verification.

---

## Privacy-by-Design Architecture (POPIA Minimality)

Built around **Section 10 (Minimality)** of South Africa's **Protection of Personal Information Act 4 of 2013 (POPIA)**:

| Control | Implementation |
| --- | --- |
| **100% Browser Execution** | All ISO 3779 VIN decoding, camera frame processing, PDF417 barcode decoding, and VIN cross-checking execute locally in browser RAM. |
| **Zero Server Transmission** | No backend API, no third-party analytics, no error trackers, and no external web font CDNs. Vehicle details never leave the device. |
| **Strict Browser CSP** | `index.html` enforces `Content-Security-Policy` (`connect-src 'self'`) and `<meta name="referrer" content="no-referrer" />`. |
| **Optional Local History** | Decoded summaries and private inspection notes are stored locally in **IndexedDB** (`lume_za_vehicle_decoder_v1`) with graceful `localStorage` fallback. |
| **Session-Only Mode** | Top-bar toggle keeps all scans and notes strictly in volatile RAM with zero IndexedDB/localStorage history writes. |
| **One-Click Local Erasure** | **Clear Local History** permanently wipes all saved vehicle scans and local notes from browser storage immediately. |

---

## Core Features

### 1. Dual Input Modes & VIN Cross-Check

- **Dual Cross-Check / Scan Disc / Manual VIN Views**: Switch cleanly between side-by-side cross-checking or focused single-input views.
- **Real-Time 17-Character VIN Validator**:
  - Enforces exact 17-character ISO 3779 length.
  - Immediately rejects prohibited letters **`I`**, **`O`**, and **`Q`** with per-position error highlighting.
  - Visually segments all 17 characters into **`WMI [1–3]`**, **`VDS [4–9]`**, and **`VIS [10–17]`** (with position 10 highlighted as **`YR`**).
- **VIN Cross-Check Alert**:
  - Automatically compares a scanned/pasted licence disc VIN against a manually entered VIN.
  - On mismatch, displays a high-contrast red **`CRITICAL MISMATCH`** banner with a **character-by-character aligned diff** pinpointing exact discrepant positions.
  - On match, displays an understated `17/17 characters identical` confirmation strip.

### 2. South African Licence Disc Scanner & `%MVL` Parser

Three local capture methods inside `src/components/DiscScannerPanel.tsx`:

1. **Live Camera PDF417 Scanner**:
   - Uses a **dual-engine local pipeline**: hardware-accelerated native browser `BarcodeDetector({ formats: ['pdf417'] })` when available, with seamless automatic fallback to `@zxing/browser` (`BrowserPDF417Reader` with `TRY_HARDER`).
   - Prefers rear camera (`facingMode: 'environment'`), with live **flashlight/torch toggle** (on supported mobile hardware), **camera flip**, and an animated laser targeting reticle.
2. **Photo Upload & Drag-and-Drop**:
   - Drop or select an existing photo of a windscreen licence disc to decode its PDF417 barcode 100% locally.
3. **Raw `%MVL...` Delimited String Input**:
   - Paste raw eNaTIS PDF417 payloads directly (both standard 14-field and extended 15-field payloads with tare weight).

#### Extracted eNaTIS `%MVL` Fields (`src/lib/mvl/parser.ts`)

| Field | Description |
| --- | --- |
| **Registration Number** | Rendered in a monochrome `ZA` plate badge with 1-click copy |
| **VIN** | 17-character Vehicle Identification Number with 1-click copy & auto-decode |
| **Engine Number** | Extracted engine serial with 1-click copy |
| **Make & Model / Series** | Manufacturer and vehicle series description |
| **Colour** | Bilingual/printed disc colour string |
| **Tare Weight** | Extracted in `kg` when encoded in extended payloads (explicitly noted when absent on 14-field discs) |
| **Licence Expiry Date** | Parsed `YYYY-MM-DD` with local status badge (`Valid`, `Expiring Soon`, or `Expired`) |
| **Extra Metadata** | NaTIS Register Number, Body Description, Header format, and expandable raw payload inspector |

### 3. South African VIN Decoding Engine

#### Supported WMI Prefixes (`src/lib/vin/wmiTable.ts`)

- **South African Manufacturers (`AA`–`AH` ISO 3780 range)**:
  - `AAV` — Volkswagen of South Africa (VWSA, Kariega / Uitenhage)
  - `AHT` — Toyota South Africa Motors (TSAM, Prospecton, Durban)
  - `AFA` — Ford Motor Company of Southern Africa (Silverton, Pretoria)
  - `ABM` — BMW Group South Africa (Rosslyn, Pretoria)
  - `ADB`, `AFV`, `AHM` — Mercedes-Benz South Africa (East London)
  - `ADM` — Isuzu Motors South Africa / GM SA (Struandale, Gqeberha)
  - `ADN` — Nissan South Africa (Rosslyn, Pretoria)
  - `ACV` — Hyundai / Kia South Africa
  - Plus `AAK` (FAW SA), `AAM` (MAN SA), `AHH` (Hino SA), and automatic South African geographic fallback for any unmapped `AA`–`AH` WMI.
- **Common Imported WMIs in South Africa**:
  - Europe (`isEuropeanWmi: true`): `WVW`, `WV1`, `WBA`, `WBS`, `WDD`, `W1K`, `WAU`, `VF1`, `VF3`, `SAL`, `ZFA` (plus automatic ISO 3780 `S`–`Z` European detection)
  - Asia: `JTD`, `JTE`, `JHM`, `JS2`, `KMH`, `KNA`, `MA3`, `MAL`, `MHR`, `MR0`, `MNB`, `MNT`, `LGW`, `LVV`

#### ISO 3779 Model Year Decoding & European WMI Caution

- Decodes position 10 across the ISO 3779 30-year cycle (`1`–`9` → `2001–2009`, `A`–`T` → `2010–2026`, omitting `I`, `O`, `Q`, `U`, `Z`, `0`).
- **European WMI Confidence Notice**: Whenever a European WMI is detected, the decoder automatically lowers model-year confidence and displays an explicit amber caution notice explaining that European manufacturers are not legally bound to encode model year at position 10.

### 4. Extensible SA Chassis / Platform Lookup

Chassis and platform identification is driven by a clean JSON lookup table at [`src/data/saChassisLookup.json`](./src/data/saChassisLookup.json), including:

- **Volkswagen**: `6R`, `6C`, `AW`, `9N` (Polo / Polo Vivo), `1K`, `5G`, `CD` (Golf), `2H` (Amarok), `5N`, `AD` (Tiguan)
- **Toyota**: `KUN`, `GUN`, `TGN` (Hilux / Fortuner), `NZE`, `ZRE` (Corolla / Corolla Quest), `KSP`, `NSP` (Yaris / Vitz)
- **Ford**: `2AB`, `TKE`, `PXXMJ` (Ranger / Everest)
- **BMW, Mercedes-Benz, Isuzu, Nissan, Suzuki, Hyundai, Kia**: `G01`, `F30`, `G20`, `205`, `206`, `TFS`, `TFR`, `D23`, `ZC`, `WB`, `BC`, `JA`

Adding a new platform requires only appending an entry to `src/data/saChassisLookup.json`:

```json
{
  "id": "toyota-corolla-cross-zsg",
  "make": "Toyota",
  "wmis": ["AHT"],
  "code": "ZSG",
  "matchMode": "vdsContains",
  "model": "Corolla Cross",
  "platform": "TNGA-C",
  "segment": "Compact Crossover SUV",
  "saNotes": "Locally manufactured at TSAM Prospecton (Durban)."
}
```

---

## South African Legal Safeguards

1. **First-Use Clickwrap Gate (`src/components/ClickwrapGate.tsx`)**
   - Unchecked-by-default `"I Understand & Agree"` checkbox required before unlocking the VIN input or camera scanner.
   - Plain-language **CPA Section 49** clauses covering:
     - **(a)** Informational structural decodes & raw disc barcode reads only — NOT official NaTIS, SAPS, or TransUnion/Lightstone verification.
     - **(b)** Free `"as is"` utility with no warranties and no liability for vehicle purchasing, valuation, repair, or parts-ordering decisions.
     - **(c)** POPIA confirmation of lawful authority or owner consent to scan/decode the vehicle's information.
2. **Persistent Result Notice (`src/components/ResultsCards.tsx`)**
   - Rendered directly above every decoded result card (**Verified Disc Payload**, **Decoded VIN Breakdown**, and **Local Notes**):
     > *"Informational decode only — verify against official NaTIS registration documents & SAPS clearance before transacting."*
3. **Separate Footer Legal Modals (`src/components/LegalModals.tsx`)**
   - **Terms of Use**: Acceptable use, anti-scraping, IP ownership, CPA Section 49 limitation of liability & indemnity, governed by South African law.
   - **POPIA Privacy Notice**: Explains 100% browser-based processing, zero server retention, local storage controls, and Information Officer contact details.
   - **Operator Info (ECTA Section 43)**: Displays **Lume Systems (Pty) Ltd**, CIPC Reg No `2026/150953/07`, Cape Town, South Africa, with editable Contact Email, Physical Street Address, and Information Officer fields saved locally.

---

## Project Structure

```text
lume-disc/
├── AGENTS.md                         # Handoff & guardrail instructions for AI coding agents
├── README.md                         # Project documentation
├── index.html                        # Strict CSP, no-referrer, dark mode entry
├── package.json                      # Dependencies & scripts
├── tailwind.config.js                # Monochrome obsidian palette & scanline animations
├── scripts/
│   └── run-tests.cjs                 # Zero-dependency TypeScript unit test suite
└── src/
    ├── App.tsx                       # Root application state, hero header, layout & modals
    ├── index.css                     # Glassmorphic dark surfaces & architectural canvas
    ├── main.tsx                      # React DOM entry
    ├── data/
    │   └── saChassisLookup.json      # Extensible South African chassis/platform table
    ├── lib/
    │   ├── samples.ts                # Synthetic SA demo payloads (VW, Hilux, Ranger, BMW EU, Mismatch)
    │   ├── storage.ts                # IndexedDB history store + localStorage prefs & ECTA config
    │   ├── mvl/
    │   │   └── parser.ts             # South African %MVL PDF417 licence disc parser
    │   └── vin/
    │       ├── wmiTable.ts           # SA (AA–AH) & imported WMI lookup table
    │       └── decoder.ts            # ISO 3779 validator, model-year decoder & chassis matcher
    └── components/
        ├── ClickwrapGate.tsx         # CPA s49 / POPIA first-use clickwrap gate
        ├── CopyButton.tsx            # 1-click copy utility button
        ├── CrossCheckBanner.tsx      # High-contrast VIN mismatch banner with char diff
        ├── DiscScannerPanel.tsx      # Live camera PDF417 scanner, photo upload & %MVL input
        ├── HistoryDrawer.tsx         # Local IndexedDB scan history drawer
        ├── LegalModals.tsx           # Terms of Use, POPIA Privacy Notice, Operator Info (ECTA)
        ├── ResultsCards.tsx          # Verified Disc Payload, Decoded VIN Breakdown, Local Notes
        └── VinInputPanel.tsx         # Real-time 17-char VIN input & WMI/VDS/VIS visualizer
```

---

## Getting Started

### Prerequisites

- **Node.js** `>= 12.22` (tested on Node 12 LTS; compatible with Node 18 / 20 / 22 LTS)
- **npm** `>= 8`

### Installation & Local Development

```bash
git clone https://github.com/maansjayden/lume-disc.git
cd lume-disc
npm install
npm run dev
```

Open **http://127.0.0.1:5173/** in your browser.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the local Vite development server |
| `npm run typecheck` | Runs strict TypeScript typechecking (`tsc --noEmit`) |
| `npm run build` | Typechecks and builds the production static bundle in `dist/` |
| `npm run preview` | Serves the production `dist/` build locally |
| `npm test` | Runs unit tests for VIN validation, WMI/platform lookup, and `%MVL` parsing |

### Built-In Synthetic Test Samples

Once unlocked, the workspace includes 5 synthetic South African demo payloads (fictional registration, VIN, and engine numbers) for instant offline testing:

- **VW Polo (SA)** — `AAV` (Kariega), platform `AW`, matching cross-check
- **Toyota Hilux (SA)** — `AHT` (Durban), platform `GUN`, 2024 model year
- **Ford Ranger (SA)** — `AFA` (Silverton), platform `TKE`/`2AB`
- **BMW 3 Series (EU)** — `WBA` (Germany), triggers the European WMI model-year caution
- **Test VIN Mismatch** — intentionally alters position 17 to demonstrate the high-contrast mismatch alert and character diff

---

## Testing & Verification

```bash
npm run build && npm test
```

The test suite (`scripts/run-tests.cjs`) verifies:
1. ISO 3779 VIN validation rejecting `I`, `O`, `Q` and enforcing 17 characters.
2. South African WMI (`AA`–`AH`) and common import WMI mappings.
3. ISO 3779 model-year decoding (`2001–2026`) and European WMI low-confidence flagging.
4. South African chassis/platform matching from `src/data/saChassisLookup.json`.
5. South African `%MVL` licence disc payload parsing (both with and without tare weight).

---

## Deployment (Static Hosting & Mobile Camera HTTPS)

Because the application is **100% static and client-side**, you can deploy the `dist/` output to any static host with zero server configuration:

- **Cloudflare Pages** / **Netlify** / **Vercel** / **GitHub Pages**
  - Build command: `npm run build`
  - Output directory: `dist`

> **Mobile Camera Note:** Mobile browsers (iOS Safari & Android Chrome) require **HTTPS** (or `localhost`) to grant camera permissions (`navigator.mediaDevices.getUserMedia`). Deploy to an HTTPS static host to test live PDF417 scanning on physical windscreen licence discs from a phone.

---

## Continuing with an AI Coding Agent

This repository includes [`AGENTS.md`](./AGENTS.md) containing non-negotiable POPIA/CPA/ECTA invariants, architectural conventions, extension recipes, and recommended next milestones so any AI coding agent on another device can continue seamlessly.

---

## Disclaimer

This software provides **informational structural decodes and raw licence disc barcode reads only**. It is **not** affiliated with eNaTIS, RTMC, SAPS, TransUnion, or Lightstone, and does not verify vehicle ownership, roadworthiness, finance encumbrances, or stolen/cloned status. Always verify against official NaTIS registration documents and SAPS clearance before transacting.

© Lume Systems (Pty) Ltd · CIPC Reg No: `2026/150953/07` · Cape Town, South Africa
