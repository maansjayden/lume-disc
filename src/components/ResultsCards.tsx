import React, { useState } from 'react';
import {
  Info,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileCheck2,
  Cpu,
  StickyNote,
  EyeOff,
  HardDrive,
} from 'lucide-react';
import { LicenceDiscData } from '../lib/mvl/parser';
import { DecodedVin } from '../lib/vin/decoder';
import { CopyButton } from './CopyButton';

const RESULT_NOTICE_TEXT =
  'Informational decode only — verify against official NaTIS registration documents & SAPS clearance before transacting.';

const QUICK_INSPECTION_TAGS = [
  'Chassis VIN inspected',
  'Windscreen disc matches',
  'Engine number verified',
  'Service history checked',
  'SAPS / NaTIS pending',
];

const ResultNoticeBanner: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div
    className={`mb-2.5 flex items-center gap-2 rounded-xl border border-white/[0.07] bg-obsidian-950/85 px-3.5 text-[11px] text-zinc-400 ${
      compact ? 'py-1.5' : 'py-2'
    }`}
  >
    <Info className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
    <span>{RESULT_NOTICE_TEXT}</span>
  </div>
);

interface ResultsCardsProps {
  discData: LicenceDiscData | null;
  decodedVin: DecodedVin | null;
  decodedVinSource: 'manual' | 'disc' | null;
  notes: string;
  tags: string[];
  onNotesChange: (next: string) => void;
  onToggleTag: (tag: string) => void;
  sessionOnly: boolean;
  lastSavedAt: number | null;
}

export const ResultsCards: React.FC<ResultsCardsProps> = ({
  discData,
  decodedVin,
  decodedVinSource,
  notes,
  tags,
  onNotesChange,
  onToggleTag,
  sessionOnly,
  lastSavedAt,
}) => {
  const [showRawPayload, setShowRawPayload] = useState(false);

  if (!discData && !decodedVin) {
    return null;
  }

  const expiryBadgeClass =
    discData?.expiryStatus.state === 'valid'
      ? 'border-emerald-500/35 bg-emerald-950/30 text-emerald-300'
      : discData?.expiryStatus.state === 'expiring_soon'
      ? 'border-amber-500/40 bg-amber-950/35 text-amber-200'
      : discData?.expiryStatus.state === 'expired'
      ? 'border-red-500/50 bg-red-950/40 text-red-200'
      : 'border-white/10 bg-white/[0.03] text-zinc-400';

  const confidenceBadgeClass =
    decodedVin?.overallConfidence.level === 'high'
      ? 'border-emerald-500/35 bg-emerald-950/25 text-emerald-300'
      : decodedVin?.overallConfidence.level === 'medium'
      ? 'border-white/15 bg-white/[0.05] text-zinc-200'
      : 'border-amber-500/45 bg-amber-950/35 text-amber-200';

  return (
    <div className="animate-fade-up space-y-6">
      <div className={`grid grid-cols-1 gap-6 ${discData && decodedVin ? 'lg:grid-cols-2' : ''}`}>
        {/* CARD 1: VERIFIED DISC PAYLOAD */}
        {discData && (
          <section aria-label="Verified Disc Payload" className="flex flex-col">
            <ResultNoticeBanner />
            <div className="surface-card flex flex-1 flex-col rounded-2xl border border-white/[0.08] p-5 shadow-glass sm:p-6">
              {/* Header */}
              <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.07] pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/12 bg-white/[0.05] text-zinc-100">
                    <FileCheck2 className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-zinc-500">
                      PDF417 Barcode Read
                    </p>
                    <h2 className="text-sm font-semibold tracking-tight text-white sm:text-base">
                      Verified Disc Payload
                    </h2>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-1 font-mono text-[11px] ${expiryBadgeClass}`}
                >
                  {discData.expiryStatus.label}
                </span>
              </div>

              {/* Minimalist Monochrome SA Plate + Expiry Hero */}
              <div className="surface-inset mb-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/[0.08] p-4">
                <div>
                  <span className="mb-1.5 block text-[10px] uppercase tracking-[0.15em] text-zinc-500">
                    Registration Number
                  </span>
                  <div className="flex items-center gap-2.5">
                    <div className="inline-flex items-stretch overflow-hidden rounded-lg border border-white/25 bg-obsidian-950 shadow-inner">
                      <span className="flex items-center bg-white/10 px-2 font-mono text-[10px] font-bold tracking-widest text-zinc-300">
                        ZA
                      </span>
                      <span className="px-3 py-1 font-mono text-lg font-semibold tracking-[0.12em] text-white sm:text-xl">
                        {discData.registrationNumber}
                      </span>
                    </div>
                    <CopyButton value={discData.registrationNumber} label="Reg" size="xs" />
                  </div>
                </div>

                <div className="sm:text-right">
                  <span className="block text-[10px] uppercase tracking-[0.15em] text-zinc-500">
                    Licence Expiry
                  </span>
                  <span className="mt-1 block font-mono text-lg font-medium tracking-tight text-zinc-100">
                    {discData.expiryDate}
                  </span>
                </div>
              </div>

              {/* Copyable Primary Identifiers */}
              <div className="mb-5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] px-4 py-3">
                  <div className="min-w-0">
                    <span className="block text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                      Disc VIN
                    </span>
                    <span className="block truncate font-mono text-sm font-medium tracking-[0.1em] text-white">
                      {discData.vin || 'Not encoded'}
                    </span>
                  </div>
                  <CopyButton value={discData.vin} label="VIN" />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] px-4 py-3">
                  <div className="min-w-0">
                    <span className="block text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                      Engine Number
                    </span>
                    <span className="block truncate font-mono text-sm font-medium tracking-[0.1em] text-white">
                      {discData.engineNumber}
                    </span>
                  </div>
                  <CopyButton value={discData.engineNumber} label="Engine" />
                </div>
              </div>

              {/* Spec Bento Grid */}
              <dl className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-white/[0.06] bg-obsidian-950/55 px-3.5 py-2.5">
                  <dt className="text-[10px] uppercase tracking-[0.14em] text-zinc-500">Make</dt>
                  <dd className="mt-0.5 font-medium text-zinc-100">{discData.make}</dd>
                </div>
                <div className="rounded-xl border border-white/[0.06] bg-obsidian-950/55 px-3.5 py-2.5">
                  <dt className="text-[10px] uppercase tracking-[0.14em] text-zinc-500">Model / Series</dt>
                  <dd className="mt-0.5 font-medium text-zinc-100">{discData.modelSeries}</dd>
                </div>
                <div className="rounded-xl border border-white/[0.06] bg-obsidian-950/55 px-3.5 py-2.5">
                  <dt className="text-[10px] uppercase tracking-[0.14em] text-zinc-500">Colour</dt>
                  <dd className="mt-0.5 text-zinc-200">{discData.colour}</dd>
                </div>
                <div className="rounded-xl border border-white/[0.06] bg-obsidian-950/55 px-3.5 py-2.5">
                  <dt className="text-[10px] uppercase tracking-[0.14em] text-zinc-500">Tare Weight</dt>
                  <dd className="mt-0.5 font-mono text-zinc-200">
                    {discData.tareWeightKg !== null
                      ? `${discData.tareWeightKg.toLocaleString('en-ZA')} kg`
                      : 'Not encoded on disc'}
                  </dd>
                </div>
                {discData.vehicleDescription && (
                  <div className="rounded-xl border border-white/[0.06] bg-obsidian-950/55 px-3.5 py-2.5">
                    <dt className="text-[10px] uppercase tracking-[0.14em] text-zinc-500">Body Type</dt>
                    <dd className="mt-0.5 text-zinc-300">{discData.vehicleDescription}</dd>
                  </div>
                )}
                {discData.vehicleRegisterNumber && (
                  <div className="rounded-xl border border-white/[0.06] bg-obsidian-950/55 px-3.5 py-2.5">
                    <dt className="text-[10px] uppercase tracking-[0.14em] text-zinc-500">NaTIS Register No.</dt>
                    <dd className="mt-0.5 font-mono text-zinc-300">{discData.vehicleRegisterNumber}</dd>
                  </div>
                )}
              </dl>

              {discData.warnings.length > 0 && (
                <div className="mt-4 space-y-1.5 rounded-xl border border-white/10 bg-obsidian-950/70 p-3 text-[11px] text-zinc-400">
                  {discData.warnings.map((w, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400/80" />
                      <span>{w}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-auto pt-4">
                <button
                  type="button"
                  onClick={() => setShowRawPayload((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] text-zinc-500 transition-colors hover:text-zinc-200"
                >
                  {showRawPayload ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                  {showRawPayload
                    ? 'Hide raw payload'
                    : `Inspect raw ${discData.formatHeader} string (${discData.parsedFieldCount} fields)`}
                </button>
                {showRawPayload && (
                  <div className="mt-2 rounded-xl border border-white/[0.07] bg-obsidian-950 p-3 font-mono text-[11px] break-all text-zinc-400">
                    {discData.rawPayload}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* CARD 2: DECODED VIN BREAKDOWN */}
        {decodedVin && (
          <section aria-label="Decoded VIN Breakdown" className="flex flex-col">
            <ResultNoticeBanner />
            <div className="surface-card flex flex-1 flex-col rounded-2xl border border-white/[0.08] p-5 shadow-glass sm:p-6">
              {/* Header */}
              <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.07] pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/12 bg-white/[0.05] text-zinc-100">
                    <Cpu className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-zinc-500">
                      ISO 3779 Decode · {decodedVinSource === 'disc' ? 'From Disc' : 'Manual Entry'}
                    </p>
                    <h2 className="text-sm font-semibold tracking-tight text-white sm:text-base">
                      Decoded VIN Breakdown
                    </h2>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] ${confidenceBadgeClass}`}
                >
                  {decodedVin.overallConfidence.level === 'high' ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    <AlertTriangle className="h-3 w-3" />
                  )}
                  {decodedVin.overallConfidence.label}
                </span>
              </div>

              {/* Segmented VIN Hero Pill */}
              <div className="surface-inset mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.08] px-4 py-3">
                <div className="flex flex-wrap items-center gap-1 font-mono text-sm sm:text-base">
                  <span
                    className="rounded-md bg-white/[0.13] px-1.5 py-0.5 font-semibold text-white"
                    title="WMI (1–3)"
                  >
                    {decodedVin.segments.wmi}
                  </span>
                  <span className="rounded-md bg-white/[0.05] px-1.5 py-0.5 text-zinc-200" title="VDS (4–9)">
                    {decodedVin.segments.vds}
                  </span>
                  <span className="rounded-md bg-obsidian-950/90 px-1.5 py-0.5 text-zinc-300" title="VIS (10–17)">
                    <span className="font-semibold text-white underline decoration-zinc-400 underline-offset-2">
                      {decodedVin.segments.yearCode}
                    </span>
                    {decodedVin.segments.plantCode}
                    {decodedVin.segments.serialNumber}
                  </span>
                </div>
                <CopyButton value={decodedVin.vin} label="VIN" />
              </div>

              {/* Structured Breakdown */}
              <div className="space-y-3.5 text-xs">
                {/* WMI */}
                <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-zinc-500">
                      WMI · World Manufacturer Identifier
                    </span>
                    <div className="flex items-center gap-1.5">
                      {decodedVin.wmi.isSouthAfrican && (
                        <span className="rounded-full border border-white/25 bg-white/[0.1] px-2 py-0.5 font-mono text-[10px] text-white">
                          ZA · AA–AH
                        </span>
                      )}
                      {decodedVin.wmi.isEuropeanWmi && (
                        <span className="rounded-full border border-amber-500/40 bg-amber-950/35 px-2 py-0.5 font-mono text-[10px] text-amber-200">
                          EU WMI
                        </span>
                      )}
                      <span className="font-mono text-xs font-semibold text-white">{decodedVin.wmi.wmi}</span>
                    </div>
                  </div>
                  <p className="mt-1.5 text-sm font-medium text-white">{decodedVin.wmi.manufacturer}</p>
                  <p className="mt-0.5 text-zinc-400">
                    {decodedVin.wmi.country}
                    {decodedVin.wmi.plant ? ` · ${decodedVin.wmi.plant}` : ''}
                  </p>
                </div>

                {/* Chassis / Platform */}
                <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-zinc-500">
                      Chassis &amp; Platform (VDS {decodedVin.segments.vds})
                    </span>
                    {decodedVin.platform.matchedCode && (
                      <span className="rounded-md border border-white/15 bg-obsidian-950 px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                        {decodedVin.platform.matchedCode}
                      </span>
                    )}
                  </div>
                  {decodedVin.platform.matched && decodedVin.platform.entry ? (
                    <>
                      <p className="mt-1.5 text-sm font-medium text-white">
                        {decodedVin.platform.entry.make} {decodedVin.platform.entry.model}
                      </p>
                      <p className="mt-0.5 text-zinc-300">
                        Platform:{' '}
                        <span className="font-mono text-zinc-100">{decodedVin.platform.entry.platform}</span> ·{' '}
                        {decodedVin.platform.entry.segment}
                      </p>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-400">
                        {decodedVin.platform.entry.saNotes}
                      </p>
                    </>
                  ) : (
                    <p className="mt-1.5 text-zinc-400">
                      No exact match in the local SA chassis table for VDS{' '}
                      <span className="font-mono text-zinc-300">{decodedVin.segments.vds}</span>. Verify trim and
                      series against official NaTIS papers.
                    </p>
                  )}
                </div>

                {/* Model Year */}
                <div
                  className={`rounded-xl border p-3.5 ${
                    decodedVin.modelYear.isEuropeanCaution
                      ? 'border-amber-500/45 bg-amber-950/25'
                      : 'border-white/[0.07] bg-white/[0.025]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-zinc-500">
                      Model Year · Position 10
                    </span>
                    <span className="font-mono text-xs text-zinc-300">
                      Code <strong className="text-white">{decodedVin.modelYear.code}</strong>
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-white">
                    {decodedVin.modelYear.displayLabel}
                  </p>
                  <p
                    className={`mt-1 text-[11px] leading-relaxed ${
                      decodedVin.modelYear.isEuropeanCaution ? 'text-amber-200/90' : 'text-zinc-400'
                    }`}
                  >
                    {decodedVin.modelYear.notice}
                  </p>
                </div>

                {/* VIS Serial & Confidence Summary */}
                <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3.5">
                  <div>
                    <span className="block text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                      Plant Code (Pos 11)
                    </span>
                    <span className="mt-0.5 block font-mono text-sm font-medium text-white">
                      {decodedVin.segments.plantCode}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                      Production Serial (12–17)
                    </span>
                    <span className="mt-0.5 block font-mono text-sm font-medium tracking-wider text-white">
                      {decodedVin.segments.serialNumber}
                    </span>
                  </div>
                  <div className="col-span-2 border-t border-white/[0.07] pt-2.5 text-[11px] text-zinc-400">
                    <strong className="font-medium text-zinc-200">Confidence Note:</strong>{' '}
                    {decodedVin.overallConfidence.summary}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* CARD 3: LOCAL NOTES */}
      <section aria-label="Local Notes">
        <ResultNoticeBanner compact />
        <div className="surface-card rounded-2xl border border-white/[0.08] p-5 shadow-glass sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/12 bg-white/[0.05] text-zinc-100">
                <StickyNote className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-zinc-500">
                  Private Inspection Log
                </p>
                <h2 className="text-sm font-semibold tracking-tight text-white sm:text-base">
                  Local Notes
                </h2>
              </div>
            </div>

            {sessionOnly ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-zinc-300">
                <EyeOff className="h-3 w-3 text-zinc-400" />
                Session-Only · RAM only
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-obsidian-950/80 px-3 py-1 font-mono text-[11px] text-zinc-400">
                <HardDrive className="h-3 w-3 text-emerald-400" />
                {lastSavedAt
                  ? `Saved locally · ${new Date(lastSavedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                  : 'Stored locally in IndexedDB'}
              </span>
            )}
          </div>

          <div className="mb-3 flex flex-wrap gap-1.5">
            {QUICK_INSPECTION_TAGS.map((tag) => {
              const active = tags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onToggleTag(tag)}
                  className={`rounded-full border px-3 py-1 text-[11px] transition-all ${
                    active
                      ? 'border-white bg-white font-medium text-obsidian-950'
                      : 'border-white/10 bg-white/[0.02] text-zinc-400 hover:border-white/25 hover:text-zinc-100'
                  }`}
                >
                  {active ? '✓ ' : '+ '}
                  {tag}
                </button>
              );
            })}
          </div>

          <textarea
            rows={3}
            value={notes}
            onChange={(e) => onNotesChange(e.target.value)}
            placeholder="Record physical observations (e.g. odometer reading, microdot certificate, dealership details). Notes remain 100% private inside your browser."
            className="w-full resize-y rounded-xl border border-white/[0.08] bg-obsidian-950/90 px-4 py-3 text-xs leading-relaxed text-zinc-200 placeholder-zinc-600 transition-colors focus:border-white/30 focus:outline-none sm:text-[13px]"
          />
        </div>
      </section>
    </div>
  );
};
