import React, { useRef, useEffect } from 'react';
import { X, AlertCircle, CheckCircle2, Hash } from 'lucide-react';
import { validateVin, normalizeVinInput } from '../lib/vin/decoder';

interface VinInputPanelProps {
  value: string;
  onChange: (next: string) => void;
  onClear: () => void;
}

const SLOTS = Array.from({ length: 17 }, (_, i) => i);

export const VinInputPanel: React.FC<VinInputPanelProps> = ({ value, onChange, onClear }) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const validation = validateVin(value);
  const invalidIndexSet = new Set(validation.invalidChars.map((c) => c.index));

  useEffect(() => {
    const handleSlashShortcut = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleSlashShortcut);
    return () => window.removeEventListener('keydown', handleSlashShortcut);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = normalizeVinInput(e.target.value).slice(0, 17);
    onChange(cleaned);
  };

  return (
    <div className="flex h-full flex-col justify-between space-y-5">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <label
              htmlFor="manual-vin-input"
              className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-400"
            >
              <Hash className="h-3.5 w-3.5 text-zinc-300" />
              17-Character VIN Decoder
            </label>
            <p className="mt-0.5 text-xs text-zinc-500">
              Real-time ISO 3779 validation · Rejects I, O, Q
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] tabular-nums ${
                validation.isValid
                  ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-300'
                  : validation.invalidChars.length > 0
                  ? 'border-red-500/50 bg-red-950/35 text-red-300'
                  : 'border-white/10 bg-white/[0.03] text-zinc-400'
              }`}
            >
              {validation.length} / 17
            </span>
            {value.length > 0 && (
              <button
                type="button"
                onClick={onClear}
                className="rounded-full p-1 text-zinc-500 transition-colors hover:bg-white/10 hover:text-zinc-100"
                aria-label="Clear VIN input"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* High-craft Monospace VIN Field */}
        <div className="relative">
          <input
            ref={inputRef}
            id="manual-vin-input"
            type="text"
            value={value}
            onChange={handleInputChange}
            placeholder="AAVZZZAWZNU048291"
            maxLength={17}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="characters"
            spellCheck={false}
            aria-invalid={validation.errors.length > 0}
            className={`w-full rounded-xl border bg-obsidian-950/90 px-4 py-4 pr-11 font-mono text-base tracking-[0.18em] text-white placeholder-zinc-700 transition-all focus:outline-none sm:text-lg ${
              validation.invalidChars.length > 0
                ? 'border-red-500/75 ring-2 ring-red-500/20 focus:border-red-400'
                : validation.isValid
                ? 'border-white/30 ring-2 ring-white/[0.06] focus:border-white/60'
                : 'border-obsidian-700 focus:border-white/35 focus:ring-2 focus:ring-white/[0.06]'
            }`}
          />
          <div className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center">
            {validation.isValid && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
            {validation.invalidChars.length > 0 && <AlertCircle className="h-4 w-4 text-red-400" />}
          </div>
        </div>

        {/* Precision WMI / VDS / VIS Visualizer */}
        <div className="surface-inset rounded-xl border border-white/[0.06] p-3.5">
          <div
            className="grid gap-1 overflow-x-auto pb-1"
            style={{ gridTemplateColumns: 'repeat(17, minmax(1.3rem, 1fr))' }}
          >
            {SLOTS.map((idx) => {
              const ch = validation.normalized[idx] ?? '';
              const isInvalid = invalidIndexSet.has(idx);
              const isWmi = idx < 3;
              const isVds = idx >= 3 && idx < 9;
              const isYearPos = idx === 9;

              let cellStyle = 'border-white/[0.06] bg-obsidian-950/70 text-zinc-700';
              if (isInvalid) {
                cellStyle = 'border-red-500 bg-red-950/80 text-red-100 font-bold';
              } else if (ch) {
                if (isWmi) {
                  cellStyle = 'border-white/50 bg-white/[0.12] text-white font-semibold';
                } else if (isVds) {
                  cellStyle = 'border-white/20 bg-white/[0.05] text-zinc-100';
                } else if (isYearPos) {
                  cellStyle = 'border-white/45 bg-white/[0.1] text-white font-semibold';
                } else {
                  cellStyle = 'border-white/10 bg-obsidian-900 text-zinc-300';
                }
              } else if (isWmi) {
                cellStyle = 'border-white/[0.12] bg-white/[0.02] text-zinc-700';
              }

              return (
                <div key={idx} className="flex flex-col items-center gap-1">
                  <div
                    className={`flex h-9 w-full items-center justify-center rounded-md border font-mono text-xs transition-all sm:text-sm ${cellStyle}`}
                    title={
                      isWmi
                        ? `Pos ${idx + 1}: WMI (Manufacturer)`
                        : isVds
                        ? `Pos ${idx + 1}: VDS (Vehicle Descriptor)`
                        : isYearPos
                        ? 'Pos 10: Model Year (ISO 3779)'
                        : `Pos ${idx + 1}: VIS (Identifier / Serial)`
                    }
                  >
                    {ch || '·'}
                  </div>
                  <span
                    className={`font-mono text-[9px] tabular-nums ${
                      isYearPos ? 'font-semibold text-zinc-200' : 'text-zinc-600'
                    }`}
                  >
                    {isYearPos ? 'YR' : idx + 1}
                  </span>
                </div>
              );
            })}
          </div>

          <div
            className="mt-2 grid gap-1 text-[10px]"
            style={{ gridTemplateColumns: '3fr 6fr 8fr' }}
          >
            <div className="rounded-md border border-white/20 bg-white/[0.07] px-2 py-1 text-center font-mono text-white">
              WMI <span className="hidden text-zinc-400 sm:inline">1–3</span>
            </div>
            <div className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-1 text-center font-mono text-zinc-300">
              VDS <span className="hidden text-zinc-500 sm:inline">4–9 · Platform</span>
            </div>
            <div className="rounded-md border border-white/[0.07] bg-obsidian-950/70 px-2 py-1 text-center font-mono text-zinc-400">
              VIS <span className="hidden text-zinc-500 sm:inline">10–17 · Year &amp; Serial</span>
            </div>
          </div>
        </div>
      </div>

      {/* Validation Feedback */}
      {validation.errors.length > 0 ? (
        <div className="space-y-1.5 rounded-xl border border-red-500/40 bg-red-950/30 px-3.5 py-2.5 text-xs text-red-200">
          {validation.errors.map((err, i) => (
            <div key={i} className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" />
              <span>{err}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex items-center justify-between border-t border-white/[0.06] pt-3 text-[11px] text-zinc-500">
          <span>Supports SA (AA–AH) &amp; imported WMIs</span>
          <span className="font-mono text-zinc-600">Press / to focus</span>
        </div>
      )}
    </div>
  );
};
