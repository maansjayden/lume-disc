import React from 'react';
import { ShieldAlert, CheckCircle2 } from 'lucide-react';

interface CrossCheckBannerProps {
  discVin: string;
  manualVin: string;
}

export const CrossCheckBanner: React.FC<CrossCheckBannerProps> = ({ discVin, manualVin }) => {
  const cleanDisc = discVin.trim().toUpperCase();
  const cleanManual = manualVin.trim().toUpperCase();

  if (!cleanDisc || !cleanManual) return null;

  const isMatch = cleanDisc === cleanManual;

  if (isMatch) {
    return (
      <div
        role="status"
        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-500/35 bg-emerald-950/25 px-4 py-3 text-xs text-emerald-200"
      >
        <div className="flex items-center gap-2.5">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>
            <strong className="font-semibold text-emerald-100">VIN Cross-Check Matched:</strong> Scanned licence disc
            VIN matches your manual entry ({cleanDisc.length}/17 characters identical).
          </span>
        </div>
        <span className="font-mono text-[11px] text-emerald-300/90">{cleanDisc}</span>
      </div>
    );
  }

  const maxLen = Math.max(cleanDisc.length, cleanManual.length, 17);
  const diffIndices: number[] = [];
  for (let i = 0; i < maxLen; i++) {
    if (cleanDisc[i] !== cleanManual[i]) diffIndices.push(i);
  }

  return (
    <div
      role="alert"
      className="rounded-xl border-2 border-red-500 bg-red-950/90 p-4 text-red-50 shadow-alert sm:p-5"
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-500 text-white">
          <ShieldAlert className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1 space-y-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-red-500 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                CRITICAL MISMATCH
              </span>
              <h3 className="text-sm font-bold tracking-tight text-white sm:text-base">
                Licence Disc VIN Does Not Match Manual VIN
              </h3>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-red-100/90">
              {diffIndices.length} position{diffIndices.length === 1 ? ' differs' : 's differ'} between the scanned PDF417
              licence disc and your manually entered VIN (positions:{' '}
              <span className="font-mono font-semibold text-white">
                {diffIndices.map((i) => i + 1).join(', ')}
              </span>
              ). This can indicate a transcription error, wrong licence disc, or cloned/tampered vehicle identity.{' '}
              <strong className="text-white">Do not transact until verified against official NaTIS &amp; SAPS records.</strong>
            </p>
          </div>

          {/* Character-by-character diff comparison */}
          <div className="space-y-1.5 overflow-x-auto rounded-lg border border-red-500/50 bg-black/50 p-3 font-mono text-xs">
            <div className="flex items-center gap-3">
              <span className="w-20 shrink-0 text-[10px] uppercase tracking-wider text-red-300">Disc VIN</span>
              <div className="flex gap-1">
                {Array.from({ length: maxLen }, (_, idx) => {
                  const ch = cleanDisc[idx] ?? '·';
                  const mismatch = cleanDisc[idx] !== cleanManual[idx];
                  return (
                    <span
                      key={idx}
                      className={`inline-flex h-6 w-5 items-center justify-center rounded ${
                        mismatch ? 'bg-red-500 font-bold text-white' : 'bg-white/10 text-zinc-200'
                      }`}
                    >
                      {ch}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="w-20 shrink-0 text-[10px] uppercase tracking-wider text-red-300">Manual VIN</span>
              <div className="flex gap-1">
                {Array.from({ length: maxLen }, (_, idx) => {
                  const ch = cleanManual[idx] ?? '·';
                  const mismatch = cleanDisc[idx] !== cleanManual[idx];
                  return (
                    <span
                      key={idx}
                      className={`inline-flex h-6 w-5 items-center justify-center rounded ${
                        mismatch ? 'bg-white font-bold text-red-950' : 'bg-white/10 text-zinc-200'
                      }`}
                    >
                      {ch}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
