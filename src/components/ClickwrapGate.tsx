import React, { useState } from 'react';
import { ShieldCheck, Lock, EyeOff, ArrowRight, FileText } from 'lucide-react';
import { LegalModalKind } from './LegalModals';

interface ClickwrapGateProps {
  sessionOnly: boolean;
  onToggleSessionOnly: (next: boolean) => void;
  onAccept: () => void;
  onOpenLegalModal: (kind: LegalModalKind) => void;
}

export const ClickwrapGate: React.FC<ClickwrapGateProps> = ({
  sessionOnly,
  onToggleSessionOnly,
  onAccept,
  onOpenLegalModal,
}) => {
  const [checked, setChecked] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checked) return;
    onAccept();
  };

  return (
    <div className="animate-fade-up mx-auto max-w-2xl py-6 sm:py-12">
      <div className="surface-card rounded-2xl border border-white/[0.09] p-6 shadow-glass sm:p-9">
        {/* Top Eyebrow */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.05] text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-zinc-400">
                CPA Section 49 &amp; POPIA Disclosure
              </p>
              <h1 className="text-lg font-semibold tracking-[-0.02em] text-white sm:text-xl">
                Before You Decode or Scan
              </h1>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[11px] text-zinc-300">
            <Lock className="h-3 w-3 text-emerald-400" />
            100% Client-Side
          </span>
        </div>

        <p className="mb-5 text-xs leading-relaxed text-zinc-300 sm:text-sm">
          This free utility by <strong className="font-medium text-white">Lume Systems (Pty) Ltd</strong> decodes
          South African VIN structures and scans eNaTIS PDF417 licence disc barcodes entirely inside your browser. Per{' '}
          <strong className="font-medium text-white">Section 49 of the Consumer Protection Act (CPA)</strong> and{' '}
          <strong className="font-medium text-white">POPIA</strong>, confirm the following before unlocking:
        </p>

        {/* High-contrast CPA s49 plain-language clauses */}
        <div className="surface-inset mb-6 space-y-3.5 rounded-xl border border-white/10 p-4 sm:p-5">
          <div className="flex gap-3">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-white/15 bg-white/[0.06] font-mono text-[11px] font-semibold text-white">
              a
            </span>
            <p className="text-xs leading-relaxed text-zinc-200 sm:text-[13px]">
              <strong className="font-semibold text-white">Informational Decode Only — Not Official Verification:</strong>{' '}
              All outputs are informational structural decodes and raw licence disc barcode reads only —{' '}
              <strong className="text-white underline decoration-zinc-400 underline-offset-2">NOT</strong> an official
              NaTIS, SAPS, or TransUnion / Lightstone verification, and do <strong className="text-white">not</strong>{' '}
              verify ownership, roadworthiness, finance status, or stolen/cloned status.
            </p>
          </div>

          <div className="h-px bg-white/[0.07]" />

          <div className="flex gap-3">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-white/15 bg-white/[0.06] font-mono text-[11px] font-semibold text-white">
              b
            </span>
            <p className="text-xs leading-relaxed text-zinc-200 sm:text-[13px]">
              <strong className="font-semibold text-white">Provided Free &ldquo;As Is&rdquo; — No Liability:</strong>{' '}
              The service is provided free &ldquo;as is&rdquo; without warranties of accuracy, and{' '}
              <strong className="text-white">Lume Systems (Pty) Ltd</strong> accepts no liability for vehicle
              purchasing, valuation, repair, or parts-ordering decisions made from decoded outputs.
            </p>
          </div>

          <div className="h-px bg-white/[0.07]" />

          <div className="flex gap-3">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-white/15 bg-white/[0.06] font-mono text-[11px] font-semibold text-white">
              c
            </span>
            <p className="text-xs leading-relaxed text-zinc-200 sm:text-[13px]">
              <strong className="font-semibold text-white">POPIA Lawful Authority &amp; Consent:</strong> Under POPIA,
              you confirm you have lawful authority or consent to scan or decode the vehicle&rsquo;s information. Zero
              vehicle payloads ever leave your browser.
            </p>
          </div>
        </div>

        {/* Form & Active Checkbox */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="group flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 transition-colors hover:border-white/25 hover:bg-white/[0.05]">
            <input
              type="checkbox"
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-zinc-500 bg-obsidian-950 text-white accent-white focus:ring-1 focus:ring-white"
              aria-label="I Understand and Agree to the CPA Section 49, POPIA, and Terms of Use disclosures"
            />
            <span className="text-xs leading-relaxed text-zinc-200 sm:text-[13px]">
              <strong className="font-semibold text-white">I Understand &amp; Agree</strong> to statements (a), (b), and
              (c) above, the{' '}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenLegalModal('terms');
                }}
                className="underline decoration-zinc-400 underline-offset-2 hover:text-white"
              >
                Terms of Use
              </button>
              , and the{' '}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenLegalModal('popia');
                }}
                className="underline decoration-zinc-400 underline-offset-2 hover:text-white"
              >
                POPIA Privacy Notice
              </button>
              .
            </span>
          </label>

          {/* Session-Only Pre-Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-obsidian-950/60 px-4 py-3">
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <EyeOff className="h-3.5 w-3.5 text-zinc-500" />
              <span>Session-Only Mode (save zero history or consent to local browser storage)</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={sessionOnly}
              onClick={() => onToggleSessionOnly(!sessionOnly)}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
                sessionOnly
                  ? 'border-white bg-white'
                  : 'border-obsidian-600 bg-obsidian-800'
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 transform rounded-full transition-transform ${
                  sessionOnly ? 'translate-x-4 bg-obsidian-950' : 'translate-x-0.5 bg-zinc-400'
                }`}
              />
            </button>
          </div>

          <div className="flex flex-col-reverse items-stretch justify-between gap-3 pt-2 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => onOpenLegalModal('ecta')}
              className="inline-flex items-center justify-center gap-1.5 text-xs text-zinc-400 transition-colors hover:text-white"
            >
              <FileText className="h-3.5 w-3.5" />
              Operator Info (ECTA s43) · Reg 2026/150953/07
            </button>

            <button
              type="submit"
              disabled={!checked}
              className={`inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold transition-all sm:text-sm ${
                checked
                  ? 'bg-white text-obsidian-950 shadow-glow hover:scale-[1.01] hover:bg-zinc-100'
                  : 'cursor-not-allowed border border-white/10 bg-white/[0.03] text-zinc-500'
              }`}
            >
              Unlock Vehicle Decoder
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
