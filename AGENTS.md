# AGENTS.md — Lume Vehicle Identity (South African VIN & Licence Disc Decoder)

This file provides authoritative instructions for AI coding agents continuing work on this repository on any machine.

## 1. Project Overview

- **Product**: Lume Vehicle Identity — Free, public-facing South African Vehicle Identity & Licence Disc Decoder
- **Operator**: **Lume Systems (Pty) Ltd** (CIPC Reg No: `2026/150953/07`, Cape Town, South Africa)
- **Stack**: TypeScript, React 18, Vite, Tailwind CSS, `@zxing/browser` + `@zxing/library`, native `BarcodeDetector` (with ZXing fallback), `lucide-react`
- **Architecture**: 100% client-side SPA. Zero backend, zero analytics, zero third-party network calls.

---

## 2. Non-Negotiable Privacy & South African Legal Invariants

**Do NOT weaken, bypass, or remove any of the following safeguards when modifying this codebase:**

1. **POPIA Minimality & 100% Client-Side Execution**
   - All VIN decoding, camera frame capture, PDF417 barcode scanning, VIN cross-checking, and local notes MUST execute strictly inside the user's browser.
   - NEVER transmit VINs, registration numbers, engine numbers, raw `%MVL...` disc payloads, camera frames, or local notes to any server, API, error tracker, or analytics provider.
   - Preserve the strict `Content-Security-Policy` (`connect-src 'self' ...`) and `<meta name="referrer" content="no-referrer" />` in `index.html`. Do not add external Google Fonts or CDN scripts.
   - Preserve **Session-Only Mode** (no IndexedDB/localStorage history writes while enabled) and one-click **Clear Local History**.

2. **First-Use Clickwrap Gate (CPA Section 49 & POPIA)** — `src/components/ClickwrapGate.tsx`
   - Must block access to the VIN input and scanner until the user actively ticks an **unchecked-by-default** `"I Understand & Agree"` checkbox acknowledging:
     - **(a)** Informational structural decodes & raw disc reads only — NOT an official NaTIS, SAPS, or TransUnion/Lightstone verification; does not verify ownership, roadworthiness, finance status, or stolen/cloned status.
     - **(b)** Free service provided `"as is"` without warranties; Lume Systems (Pty) Ltd accepts no liability for purchasing, valuation, repair, or parts-ordering decisions.
     - **(c)** Under POPIA, the user confirms lawful authority or consent to scan/decode the vehicle's information.

3. **Persistent Result Notice** — `src/components/ResultsCards.tsx`
   - Keep this exact disclaimer banner directly above every decoded result card:
     `"Informational decode only — verify against official NaTIS registration documents & SAPS clearance before transacting."`

4. **Footer Legal Modals** — `src/components/LegalModals.tsx`
   - Maintain three separate footer modals:
     - **Terms of Use** (acceptable use, anti-scraping, IP ownership, CPA s49 limitation of liability & indemnity, South African governing law).
     - **POPIA Privacy Notice** (100% browser processing, zero server retention, IndexedDB/Session-Only/Clear controls, Information Officer contact details).
     - **Operator Info (ECTA Section 43)** displaying `Lume Systems (Pty) Ltd`, CIPC Reg No `2026/150953/07`, `Cape Town, South Africa`, plus editable contact email, physical street address, and Information Officer fields.

5. **European WMI Model-Year Caution** — `src/lib/vin/decoder.ts` & `src/lib/vin/wmiTable.ts`
   - Always flag European WMIs (`isEuropeanWmi: true`, including `WVW`, `WBA`, `WDD`, `VF1`, `VF3`, and ISO 3780 `S`–`Z` prefixes) with an explicit low-confidence notice explaining that position 10 is not a reliable model-year indicator for EU manufacturers.

---

## 3. Repository Structure

```text
├── index.html                        # Strict CSP, no-referrer, dark mode root
├── scripts/
│   └── run-tests.cjs                 # Zero-dependency TypeScript unit test runner
├── src/
│   ├── App.tsx                       # Main state, dual cross-check layout, privacy header & footer
│   ├── index.css                     # Monochrome obsidian theme, dot grid, glass utilities
│   ├── data/
│   │   └── saChassisLookup.json      # Extensible SA chassis/platform VDS lookup table
│   ├── lib/
│   │   ├── samples.ts                # Synthetic SA demo payloads (VW, Hilux, Ranger, BMW EU, Mismatch)
│   │   ├── storage.ts                # IndexedDB scan history + localStorage prefs & ECTA config
│   │   ├── mvl/
│   │   │   └── parser.ts             # SA eNaTIS %MVL PDF417 barcode parser (14 & 15+ field support)
│   │   └── vin/
│   │       ├── wmiTable.ts           # SA (AA–AH) & imported WMI database + ISO 3780 fallback
│   │       └── decoder.ts            # ISO 3779 validator, model-year decoder & chassis matcher
│   └── components/
│       ├── ClickwrapGate.tsx         # CPA s49 / POPIA first-use clickwrap gate
│       ├── CrossCheckBanner.tsx      # High-contrast VIN mismatch alert with char-by-char diff
│       ├── CopyButton.tsx            # One-click clipboard copy button
│       ├── DiscScannerPanel.tsx      # Live camera PDF417 scanner (Native + ZXing), torch, photo upload & %MVL paste
│       ├── HistoryDrawer.tsx         # Slide-over local IndexedDB scan history & one-click clear
│       ├── LegalModals.tsx           # Terms of Use, POPIA Privacy Notice, Operator Info (ECTA)
│       ├── ResultsCards.tsx          # Verified Disc Payload, Decoded VIN Breakdown, Local Notes
│       └── VinInputPanel.tsx         # Real-time 17-char VIN input & WMI/VDS/VIS visualizer
```

---

## 4. Development & Verification Commands

```bash
npm install          # Install dependencies
npm run dev          # Start local dev server (http://127.0.0.1:5173)
npm run typecheck    # Strict TypeScript check (tsc --noEmit)
npm run build        # Production build (tsc --noEmit && vite build)
npm test             # Run VIN engine & %MVL parser unit test suite
```

> **Node Compatibility Note**: Dependencies are currently pinned (`vite@2.9.18`, `tailwindcss@3.2.7`, `typescript@4.9.5`) so the repo builds cleanly on Node 12.22+ as well as Node 18/20/22. If you exclusively target Node 20+ on your next machine, you may optionally upgrade Vite/Tailwind/TypeScript, then re-run `npm run build && npm test`.

---

## 5. Design System Guidelines

- **Aesthetic**: Minimalist monochrome dark mode (deep obsidian `#050506`, frosted glass `surface-card`, crisp `white/[0.08]` hairline borders, clean geometric sans + tabular monospace for VINs/plates/CIPC numbers).
- **Color Restraint**: Keep the entire UI strictly monochrome (`#050506` → `#FFFFFF`), reserving color solely for high-signal functional states:
  - **Red**: Critical VIN mismatch banner & prohibited VIN characters (`I`, `O`, `Q`).
  - **Amber**: European WMI model-year caution & expiring licence disc warnings.
  - **Emerald**: `0 B transmitted` local-only indicator, valid disc status, and exact 17/17 VIN match.

---

## 6. How to Extend Safely

- **Add SA / Import Chassis Codes**: Edit `src/data/saChassisLookup.json`. Entries support `matchMode: "vdsSlice"` (e.g., VW positions 7–8 → VDS slice `[3, 5]`) or `matchMode: "vdsContains"` scoped to specific `wmis`. Add corresponding assertions in `scripts/run-tests.cjs`.
- **Add WMI Prefixes**: Edit `WMI_DATABASE` in `src/lib/vin/wmiTable.ts`. Set `isSouthAfrican: true` for `AA`–`AH` entries and `isEuropeanWmi: true` for European OEMs.
- **Test Real Camera Scanning on Mobile**: Browsers require HTTPS (or `localhost`) for `navigator.mediaDevices.getUserMedia`. Deploy `dist/` to a static host (Cloudflare Pages, Netlify, or Vercel) or tunnel locally over HTTPS to test against physical South African windscreen licence discs.

---

## 7. Recommended Next Tasks When Continuing

1. **Real-Device PDF417 Testing**: Test `DiscScannerPanel.tsx` on iOS Safari and Android Chrome against physical South African eNaTIS licence discs over HTTPS; tune camera resolution/crop hints if needed for dense discs.
2. **Pre-Launch ECTA Details**: Update `DEFAULT_OPERATOR_CONTACT` in `src/lib/storage.ts` with Lume Systems (Pty) Ltd's final published Cape Town street address and legal contact email.
3. **Expand SA Platform Table**: Add popular current SA models to `src/data/saChassisLookup.json` (e.g., Suzuki Fronx/Jimny, Toyota Corolla Cross/Urban Cruiser, Chery Tiggo 4/7 Pro, Haval Jolion/H6, VW T-Cross).
4. **Offline PWA Support**: Add a local `manifest.webmanifest` and Workbox/service worker so buyers can install and scan offline at dealerships or auction yards without mobile signal.
5. **Local Inspection Export**: Optionally add a 100% client-side "Download Inspection Summary (.txt / print-to-PDF)" button (never uploaded to any server).
