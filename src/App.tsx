import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Lock,
  EyeOff,
  Trash2,
  History,
  Sparkles,
  RotateCcw,
  Camera,
  ScanLine,
  Hash,
  Columns,
} from 'lucide-react';
import { decodeVin, validateVin } from './lib/vin/decoder';
import { parseSaLicenceDisc } from './lib/mvl/parser';
import { SA_DEMO_SAMPLES, DemoSample } from './lib/samples';
import {
  ScanHistoryRecord,
  OperatorContactConfig,
  clearAllLocalHistory,
  deleteHistoryRecord,
  listHistoryRecords,
  loadClickwrapAcceptance,
  loadOperatorContact,
  loadSessionOnlyPreference,
  resetOperatorContact,
  revokeClickwrapAcceptance,
  saveClickwrapAcceptance,
  saveOperatorContact,
  saveSessionOnlyPreference,
  upsertHistoryRecord,
} from './lib/storage';
import { ClickwrapGate } from './components/ClickwrapGate';
import { LegalModals, LegalModalKind } from './components/LegalModals';
import { VinInputPanel } from './components/VinInputPanel';
import { DiscScannerPanel } from './components/DiscScannerPanel';
import { CrossCheckBanner } from './components/CrossCheckBanner';
import { ResultsCards } from './components/ResultsCards';
import { HistoryDrawer } from './components/HistoryDrawer';

type InputTab = 'split' | 'disc' | 'vin';

export function App() {
  const [hasConsent, setHasConsent] = useState<boolean>(() => Boolean(loadClickwrapAcceptance()));
  const [sessionOnly, setSessionOnly] = useState<boolean>(() => loadSessionOnlyPreference());
  const [operatorContact, setOperatorContact] = useState<OperatorContactConfig>(() => loadOperatorContact());
  const [activeLegalModal, setActiveLegalModal] = useState<LegalModalKind>(null);

  const [activeTab, setActiveTab] = useState<InputTab>('split');
  const [manualVin, setManualVin] = useState<string>('');
  const [rawMvlPayload, setRawMvlPayload] = useState<string>('');
  const [autoScanSignal, setAutoScanSignal] = useState<number>(0);

  const [notes, setNotes] = useState<string>('');
  const [tags, setTags] = useState<string[]>([]);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);

  const [historyRecords, setHistoryRecords] = useState<ScanHistoryRecord[]>([]);
  const [historyOpen, setHistoryOpen] = useState<boolean>(false);
  const [clearFeedback, setClearFeedback] = useState<boolean>(false);

  const hydratedIdRef = useRef<string | null>(null);
  const scannerSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    listHistoryRecords()
      .then((rows) => {
        if (active) setHistoryRecords(rows);
      })
      .catch(() => {
        // ignore
      });
    return () => {
      active = false;
    };
  }, []);

  const mvlParse = useMemo(() => {
    if (!rawMvlPayload.trim()) return null;
    return parseSaLicenceDisc(rawMvlPayload);
  }, [rawMvlPayload]);

  const discData = mvlParse?.ok ? mvlParse.data ?? null : null;
  const discError = mvlParse && !mvlParse.ok ? mvlParse.error ?? 'Invalid payload' : null;

  const manualValidation = useMemo(() => validateVin(manualVin), [manualVin]);

  const { decodedVin, decodedVinSource } = useMemo(() => {
    if (manualValidation.isValid) {
      return { decodedVin: decodeVin(manualValidation.normalized), decodedVinSource: 'manual' as const };
    }
    if (discData?.vin) {
      const fromDisc = decodeVin(discData.vin);
      if (fromDisc) {
        return { decodedVin: fromDisc, decodedVinSource: 'disc' as const };
      }
    }
    return { decodedVin: null, decodedVinSource: null };
  }, [manualValidation, discData]);

  const activeVehicleId = useMemo(() => {
    if (decodedVin?.vin) return decodedVin.vin;
    if (discData?.vin) return discData.vin;
    if (discData?.registrationNumber) return `REG-${discData.registrationNumber}`;
    return null;
  }, [decodedVin, discData]);

  useEffect(() => {
    if (!activeVehicleId) {
      hydratedIdRef.current = null;
      return;
    }
    if (hydratedIdRef.current === activeVehicleId) return;
    hydratedIdRef.current = activeVehicleId;

    const existing = historyRecords.find((r) => r.id === activeVehicleId);
    if (existing) {
      setNotes(existing.notes);
      setTags(existing.tags);
      setLastSavedAt(existing.updatedAt);
    } else {
      setNotes('');
      setTags([]);
      setLastSavedAt(null);
    }
  }, [activeVehicleId, historyRecords]);

  useEffect(() => {
    if (!hasConsent || sessionOnly || !activeVehicleId) return;
    if (!decodedVin && !discData) return;

    const timer = window.setTimeout(() => {
      const existing = historyRecords.find((r) => r.id === activeVehicleId);
      const now = Date.now();
      const record: ScanHistoryRecord = {
        id: activeVehicleId,
        vin: decodedVin?.vin || discData?.vin || manualValidation.normalized || '',
        manualVin: manualValidation.normalized,
        rawMvlPayload: discData ? discData.rawPayload : null,
        registrationNumber: discData?.registrationNumber ?? existing?.registrationNumber ?? null,
        make: discData?.make ?? decodedVin?.wmi.shortMake ?? existing?.make ?? null,
        modelSeries:
          discData?.modelSeries ?? decodedVin?.platform.entry?.model ?? existing?.modelSeries ?? null,
        source: discData && manualValidation.isValid ? 'both' : discData ? 'disc' : 'vin',
        notes,
        tags,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };

      upsertHistoryRecord(record)
        .then(() => listHistoryRecords())
        .then((rows) => {
          setHistoryRecords(rows);
          setLastSavedAt(now);
        })
        .catch(() => {
          // ignore
        });
    }, 350);

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasConsent, sessionOnly, activeVehicleId, decodedVin, discData, manualValidation.normalized, notes, tags]);

  const handleToggleSessionOnly = (next: boolean) => {
    setSessionOnly(next);
    saveSessionOnlyPreference(next);
  };

  const handleAcceptClickwrap = () => {
    saveClickwrapAcceptance(!sessionOnly);
    setHasConsent(true);
  };

  const handleRevokeConsent = () => {
    revokeClickwrapAcceptance();
    setHasConsent(false);
  };

  const handleClearAllHistory = async () => {
    await clearAllLocalHistory();
    setHistoryRecords([]);
    setLastSavedAt(null);
    setClearFeedback(true);
    window.setTimeout(() => setClearFeedback(false), 2000);
  };

  const handleDeleteRecord = async (id: string) => {
    await deleteHistoryRecord(id);
    const rows = await listHistoryRecords();
    setHistoryRecords(rows);
  };

  const handleLoadHistoryRecord = (record: ScanHistoryRecord) => {
    hydratedIdRef.current = record.id;
    setManualVin(record.manualVin || (record.rawMvlPayload ? '' : record.vin));
    setRawMvlPayload(record.rawMvlPayload ?? '');
    setNotes(record.notes);
    setTags(record.tags);
    setLastSavedAt(record.updatedAt);
  };

  const handleLoadSample = (sample: DemoSample) => {
    hydratedIdRef.current = null;
    setRawMvlPayload(sample.mvlPayload);
    if (sample.mismatchManualVin) {
      setManualVin(sample.mismatchManualVin);
      setActiveTab('split');
    } else {
      setManualVin(sample.vin);
    }
  };

  const handleQuickLaunchScanner = () => {
    if (activeTab === 'vin') {
      setActiveTab('disc');
    }
    setAutoScanSignal((n) => n + 1);
    window.setTimeout(() => {
      scannerSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const handleResetWorkspace = () => {
    hydratedIdRef.current = null;
    setManualVin('');
    setRawMvlPayload('');
    setNotes('');
    setTags([]);
    setLastSavedAt(null);
  };

  const handleToggleTag = (tag: string) => {
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

  const handleSaveOperator = (next: OperatorContactConfig) => {
    setOperatorContact(next);
    saveOperatorContact(next);
  };

  const handleResetOperator = () => {
    const defaults = resetOperatorContact();
    setOperatorContact(defaults);
  };

  return (
    <div className="flex min-h-screen flex-col text-zinc-100">
      {/* Frosted Monochrome Navigation */}
      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-obsidian-950/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          {/* Brand Wordmark */}
          <div className="flex items-center gap-3">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-gradient-to-b from-white to-zinc-300 font-mono text-xs font-bold tracking-tighter text-obsidian-950 shadow-glow">
              LM
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold tracking-[-0.015em] text-white">
                  Lume Vehicle Identity
                </span>
                <span className="hidden rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] tracking-wider text-zinc-400 sm:inline">
                  ZA
                </span>
              </div>
              <p className="text-[11px] text-zinc-500">
                Lume Systems · Local-Only Engine
              </p>
            </div>
          </div>

          {/* Minimal Privacy Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="hidden items-center gap-1.5 rounded-full border border-white/[0.07] bg-white/[0.03] px-3 py-1.5 font-mono text-[11px] text-zinc-400 md:inline-flex"
              title="Zero bytes transmitted — all decoding and scanning execute inside your browser"
            >
              <Lock className="h-3 w-3 text-emerald-400" />
              0 B transmitted
            </span>

            <button
              type="button"
              role="switch"
              aria-checked={sessionOnly}
              onClick={() => handleToggleSessionOnly(!sessionOnly)}
              title="Session-Only Mode: disable local IndexedDB history persistence"
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-all ${
                sessionOnly
                  ? 'border-white bg-white font-medium text-obsidian-950 shadow-glow'
                  : 'border-white/[0.09] bg-white/[0.03] text-zinc-300 hover:border-white/20 hover:text-white'
              }`}
            >
              <EyeOff className="h-3.5 w-3.5" />
              <span>Session-Only</span>
            </button>

            {hasConsent && (
              <button
                type="button"
                onClick={() => setHistoryOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.09] bg-white/[0.03] px-3 py-1.5 text-xs text-zinc-300 transition-colors hover:border-white/20 hover:text-white"
              >
                <History className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">History</span>
                <span className="font-mono text-[11px] text-zinc-400">{historyRecords.length}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => void handleClearAllHistory()}
              disabled={historyRecords.length === 0 && !clearFeedback}
              title="Clear all locally stored scan history and notes from IndexedDB"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.09] bg-white/[0.03] px-3 py-1.5 text-xs text-zinc-300 transition-colors hover:border-red-500/45 hover:text-red-200 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {clearFeedback ? 'Cleared' : 'Clear Local History'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6 sm:py-10">
        {!hasConsent ? (
          <ClickwrapGate
            sessionOnly={sessionOnly}
            onToggleSessionOnly={handleToggleSessionOnly}
            onAccept={handleAcceptClickwrap}
            onOpenLegalModal={setActiveLegalModal}
          />
        ) : (
          <div className="animate-fade-up space-y-7">
            {/* Modern Editorial Hero Header + Prominent Scan CTA */}
            <div className="flex flex-col justify-between gap-5 pb-1 md:flex-row md:items-end">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] text-zinc-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span>POPIA Privacy-by-Design · ISO 3779 &amp; eNaTIS PDF417</span>
                </div>
                <h1 className="bg-gradient-to-b from-white via-zinc-100 to-zinc-400 bg-clip-text text-2xl font-semibold tracking-[-0.03em] text-transparent sm:text-4xl">
                  Vehicle Identity &amp; Disc Decoder
                </h1>
                <p className="max-w-xl text-xs leading-relaxed text-zinc-400 sm:text-sm">
                  Scan a South African licence disc barcode or decode a 17-character VIN locally in your browser.
                  Cross-check both side-by-side to catch discrepancies instantly.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleQuickLaunchScanner}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-obsidian-950 shadow-glow transition-all hover:scale-[1.01] hover:bg-zinc-100 active:scale-[0.99]"
                >
                  <Camera className="h-4 w-4" />
                  Scan Licence Disc
                </button>

                {(manualVin || rawMvlPayload) && (
                  <button
                    type="button"
                    onClick={handleResetWorkspace}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs text-zinc-400 transition-colors hover:border-white/25 hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset
                  </button>
                )}
              </div>
            </div>

            {/* Sleek Pill Mode Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Decoder input mode"
                className="inline-flex rounded-full border border-white/[0.08] bg-obsidian-900/90 p-1 backdrop-blur-md"
              >
                {(
                  [
                    { id: 'split', label: 'Dual Cross-Check', icon: <Columns className="h-3.5 w-3.5" /> },
                    { id: 'disc', label: 'Scan Disc', icon: <ScanLine className="h-3.5 w-3.5" /> },
                    { id: 'vin', label: 'Manual VIN', icon: <Hash className="h-3.5 w-3.5" /> },
                  ] as Array<{ id: InputTab; label: string; icon: JSX.Element }>
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                      activeTab === tab.id
                        ? 'bg-zinc-100 text-obsidian-950 shadow-sm'
                        : 'text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Discreet Synthetic Demo Loader */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 inline-flex items-center gap-1 text-[11px] text-zinc-500">
                  <Sparkles className="h-3 w-3" />
                  Try sample:
                </span>
                {SA_DEMO_SAMPLES.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleLoadSample(sample)}
                    title={sample.subtitle}
                    className={`rounded-full border px-2.5 py-1 text-[11px] transition-all ${
                      sample.mismatchManualVin
                        ? 'border-red-500/35 bg-red-950/25 text-red-300 hover:border-red-500/70 hover:text-red-100'
                        : 'border-white/[0.08] bg-white/[0.02] text-zinc-400 hover:border-white/25 hover:bg-white/[0.05] hover:text-zinc-100'
                    }`}
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Dual Input Bento Grid */}
            <div
              className={`grid grid-cols-1 gap-5 ${
                activeTab === 'split' ? 'lg:grid-cols-2' : ''
              }`}
            >
              {(activeTab === 'split' || activeTab === 'vin') && (
                <div className="surface-card rounded-2xl border border-white/[0.08] p-5 shadow-glass sm:p-6">
                  <VinInputPanel
                    value={manualVin}
                    onChange={setManualVin}
                    onClear={() => setManualVin('')}
                  />
                </div>
              )}

              {(activeTab === 'split' || activeTab === 'disc') && (
                <div
                  ref={scannerSectionRef}
                  className="surface-card rounded-2xl border border-white/[0.08] p-5 shadow-glass sm:p-6"
                >
                  <DiscScannerPanel
                    rawPayload={rawMvlPayload}
                    onRawPayloadChange={setRawMvlPayload}
                    onScanDetected={(text) => setRawMvlPayload(text)}
                    parseError={discError}
                    parseSuccess={Boolean(discData)}
                    onClear={() => setRawMvlPayload('')}
                    autoStartSignal={autoScanSignal}
                  />
                </div>
              )}
            </div>

            {/* VIN Cross-Check Alert */}
            {discData?.vin && manualValidation.normalized.length > 0 && (
              <CrossCheckBanner discVin={discData.vin} manualVin={manualValidation.normalized} />
            )}

            {/* Decoded Output Cards */}
            <ResultsCards
              discData={discData}
              decodedVin={decodedVin}
              decodedVinSource={decodedVinSource}
              notes={notes}
              tags={tags}
              onNotesChange={setNotes}
              onToggleTag={handleToggleTag}
              sessionOnly={sessionOnly}
              lastSavedAt={lastSavedAt}
            />

            {/* Minimal Empty State Hint */}
            {!discData && !decodedVin && (
              <div className="rounded-2xl border border-dashed border-white/[0.08] bg-white/[0.015] px-6 py-10 text-center">
                <p className="text-sm font-medium text-zinc-300">
                  Ready for local inspection
                </p>
                <p className="mx-auto mt-1.5 max-w-lg text-xs leading-relaxed text-zinc-500">
                  Click <strong className="font-medium text-zinc-300">Open Camera Scanner</strong> to read a South
                  African PDF417 licence disc, press{' '}
                  <kbd className="rounded-md border border-white/15 bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] text-zinc-200">
                    /
                  </kbd>{' '}
                  to type a 17-character VIN, or select a synthetic SA sample above.
                </p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Refined Minimal Footer with Separate Legal Modals */}
      <footer className="border-t border-white/[0.06] bg-obsidian-950/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-zinc-500 sm:flex-row sm:px-6">
          <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-center sm:justify-start">
            <span className="font-medium text-zinc-300">Lume Systems (Pty) Ltd</span>
            <span className="text-zinc-700">·</span>
            <span className="font-mono text-[11px] text-zinc-500">Reg: 2026/150953/07</span>
            <span className="text-zinc-700">·</span>
            <span>Cape Town, South Africa</span>
          </div>

          <nav aria-label="Legal disclosures" className="flex flex-wrap items-center justify-center gap-5">
            <button
              type="button"
              onClick={() => setActiveLegalModal('terms')}
              className="text-zinc-400 transition-colors hover:text-white"
            >
              Terms of Use
            </button>
            <button
              type="button"
              onClick={() => setActiveLegalModal('popia')}
              className="text-zinc-400 transition-colors hover:text-white"
            >
              POPIA Privacy Notice
            </button>
            <button
              type="button"
              onClick={() => setActiveLegalModal('ecta')}
              className="text-zinc-400 transition-colors hover:text-white"
            >
              Operator Info (ECTA)
            </button>
          </nav>
        </div>
      </footer>

      <LegalModals
        activeModal={activeLegalModal}
        onClose={() => setActiveLegalModal(null)}
        operatorContact={operatorContact}
        onSaveOperatorContact={handleSaveOperator}
        onResetOperatorContact={handleResetOperator}
        onRevokeConsent={handleRevokeConsent}
        hasAcceptedConsent={hasConsent}
      />

      <HistoryDrawer
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        records={historyRecords}
        sessionOnly={sessionOnly}
        onSelectRecord={handleLoadHistoryRecord}
        onDeleteRecord={(id) => void handleDeleteRecord(id)}
        onClearAll={() => void handleClearAllHistory()}
      />
    </div>
  );
}

export default App;
