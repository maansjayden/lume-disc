import React, { useEffect } from 'react';
import { X, Trash2, Clock, EyeOff, ArrowUpRight } from 'lucide-react';
import { ScanHistoryRecord } from '../lib/storage';

interface HistoryDrawerProps {
  open: boolean;
  onClose: () => void;
  records: ScanHistoryRecord[];
  sessionOnly: boolean;
  onSelectRecord: (record: ScanHistoryRecord) => void;
  onDeleteRecord: (id: string) => void;
  onClearAll: () => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  open,
  onClose,
  records,
  sessionOnly,
  onSelectRecord,
  onDeleteRecord,
  onClearAll,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Local scan history"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-obsidian-700 bg-obsidian-900 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-obsidian-750 px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-zinc-50">Local Scan History</h2>
            <p className="text-[11px] text-zinc-400">
              Stored exclusively in this browser&rsquo;s IndexedDB
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-obsidian-800 hover:text-zinc-100"
            aria-label="Close history drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Session-Only Notice */}
        {sessionOnly && (
          <div className="mx-5 mt-4 flex items-start gap-2.5 rounded-lg border border-obsidian-600 bg-obsidian-950 p-3 text-xs text-zinc-300">
            <EyeOff className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
            <span>
              <strong className="text-zinc-100">Session-Only Mode is active.</strong> New scans and notes are kept in
              memory only and will not be added to local browser history.
            </span>
          </div>
        )}

        {/* List */}
        <div className="flex-1 overflow-y-auto p-5">
          {records.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-obsidian-700 py-14 text-center">
              <Clock className="mb-2.5 h-5 w-5 text-zinc-600" />
              <p className="text-xs font-medium text-zinc-300">No local history saved</p>
              <p className="mt-1 max-w-[230px] text-[11px] text-zinc-500">
                Decoded VINs and scanned discs appear here locally unless Session-Only Mode is enabled.
              </p>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {records.map((rec) => (
                <li
                  key={rec.id}
                  className="group rounded-lg border border-obsidian-750 bg-obsidian-950/80 p-3.5 transition-colors hover:border-obsidian-600"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectRecord(rec);
                        onClose();
                      }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex items-center gap-2">
                        <span className="truncate font-mono text-xs font-semibold text-zinc-100">
                          {rec.registrationNumber || rec.vin || 'Untitled Scan'}
                        </span>
                        <ArrowUpRight className="h-3 w-3 shrink-0 text-zinc-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-zinc-200" />
                      </div>
                      {(rec.make || rec.modelSeries) && (
                        <p className="mt-0.5 truncate text-xs text-zinc-300">
                          {[rec.make, rec.modelSeries].filter(Boolean).join(' ')}
                        </p>
                      )}
                      {rec.vin && (
                        <p className="mt-1 font-mono text-[11px] tracking-wider text-zinc-400">
                          {rec.vin}
                        </p>
                      )}
                      {rec.notes && (
                        <p className="mt-1.5 line-clamp-1 text-[11px] italic text-zinc-500">
                          &ldquo;{rec.notes}&rdquo;
                        </p>
                      )}
                      <p className="mt-1.5 font-mono text-[10px] text-zinc-600">
                        {new Date(rec.updatedAt).toLocaleString('en-ZA', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteRecord(rec.id)}
                      className="rounded p-1.5 text-zinc-600 transition-colors hover:bg-obsidian-800 hover:text-red-400"
                      aria-label="Delete history entry"
                      title="Delete entry"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer with One-Click Clear */}
        <div className="border-t border-obsidian-750 bg-obsidian-950/70 px-5 py-3.5">
          <button
            type="button"
            onClick={onClearAll}
            disabled={records.length === 0}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-obsidian-700 bg-obsidian-850 px-4 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-red-500/50 hover:bg-red-950/40 hover:text-red-200 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Local History ({records.length})
          </button>
        </div>
      </div>
    </div>
  );
};
