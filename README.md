# Lume Vehicle Identity — South African VIN & Licence Disc Decoder

A free, 100% client-side South African Vehicle Identification Number (VIN) decoder and eNaTIS PDF417 licence disc scanner built for **Lume Systems (Pty) Ltd** (CIPC Reg No: `2026/150953/07`, Cape Town, South Africa).

## Key Features

- **Privacy by Design (POPIA Minimality)**: Executes 100% in the browser with zero server transmission, zero analytics, strict CSP (`connect-src 'self'`), **Session-Only Mode**, and one-click **Clear Local History** (IndexedDB).
- **Live PDF417 Licence Disc Scanner**: Rear-camera live scanner (hardware-accelerated `BarcodeDetector` with automatic `@zxing/browser` fallback, torch toggle, camera flip), drag-and-drop photo scanning, and raw `%MVL...` delimited string parsing.
- **Manual 17-Character VIN Decoder**: Real-time ISO 3779 validation (rejects `I`, `O`, `Q`), segmented `WMI` / `VDS` / `VIS` highlighting, South African (`AA`–`AH`) and import WMI mapping, extensible SA chassis/platform lookup (`src/data/saChassisLookup.json`), and explicit European WMI model-year confidence notices.
- **VIN Cross-Check Alert**: Prominent high-contrast mismatch warning with character-by-character diff whenever a scanned disc VIN and manual VIN disagree.
- **South African Legal Safeguards**: First-use CPA Section 49 & POPIA clickwrap gate, persistent disclaimer banner above every decoded result card, and separate footer modals for Terms of Use, POPIA Privacy Notice, and ECTA Section 43 Operator Info.

## Quick Start

```bash
npm install
npm run dev
```

Open http://127.0.0.1:5173/ in your browser.

## Build & Test

```bash
npm run build   # TypeScript typecheck + Vite production build
npm test        # Unit tests for VIN validation, WMI/platform lookup, and %MVL parsing
```

## Continuing with an AI Agent

See [AGENTS.md](./AGENTS.md) for architecture notes, South African legal/privacy invariants, extension guides, and recommended next steps.
