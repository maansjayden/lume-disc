import React, { useEffect, useState } from 'react';
import { X, Scale, Shield, Building2, Check, RotateCcw } from 'lucide-react';
import { OperatorContactConfig } from '../lib/storage';

export type LegalModalKind = 'terms' | 'popia' | 'ecta' | null;

interface LegalModalsProps {
  activeModal: LegalModalKind;
  onClose: () => void;
  operatorContact: OperatorContactConfig;
  onSaveOperatorContact: (next: OperatorContactConfig) => void;
  onResetOperatorContact: () => void;
  onRevokeConsent?: () => void;
  hasAcceptedConsent: boolean;
}

export const LegalModals: React.FC<LegalModalsProps> = ({
  activeModal,
  onClose,
  operatorContact,
  onSaveOperatorContact,
  onResetOperatorContact,
  onRevokeConsent,
  hasAcceptedConsent,
}) => {
  const [draftEmail, setDraftEmail] = useState(operatorContact.contactEmail);
  const [draftAddress, setDraftAddress] = useState(operatorContact.physicalAddress);
  const [draftOfficer, setDraftOfficer] = useState(operatorContact.informationOfficer);
  const [savedFeedback, setSavedFeedback] = useState(false);

  useEffect(() => {
    setDraftEmail(operatorContact.contactEmail);
    setDraftAddress(operatorContact.physicalAddress);
    setDraftOfficer(operatorContact.informationOfficer);
  }, [operatorContact, activeModal]);

  useEffect(() => {
    if (!activeModal) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeModal, onClose]);

  if (!activeModal) return null;

  const handleSaveEcta = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveOperatorContact({
      contactEmail: draftEmail.trim() || operatorContact.contactEmail,
      physicalAddress: draftAddress.trim() || operatorContact.physicalAddress,
      informationOfficer: draftOfficer.trim() || operatorContact.informationOfficer,
    });
    setSavedFeedback(true);
    window.setTimeout(() => setSavedFeedback(false), 2000);
  };

  const titleMap: Record<Exclude<LegalModalKind, null>, { title: string; subtitle: string; icon: React.ReactNode }> = {
    terms: {
      title: 'Terms of Use',
      subtitle: 'South African Law · CPA Section 49 Limitation of Liability',
      icon: <Scale className="h-4 w-4" />,
    },
    popia: {
      title: 'POPIA Privacy Notice',
      subtitle: 'Protection of Personal Information Act 4 of 2013 · Privacy by Design',
      icon: <Shield className="h-4 w-4" />,
    },
    ecta: {
      title: 'Operator Info (ECTA Section 43)',
      subtitle: 'Electronic Communications and Transactions Act 25 of 2002',
      icon: <Building2 className="h-4 w-4" />,
    },
  };

  const meta = titleMap[activeModal];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-obsidian-700 bg-obsidian-900 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-obsidian-750 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-obsidian-600 bg-obsidian-800 text-zinc-200">
              {meta.icon}
            </div>
            <div>
              <h2 id="legal-modal-title" className="text-base font-semibold text-zinc-50">
                {meta.title}
              </h2>
              <p className="text-xs text-zinc-400">{meta.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-obsidian-800 hover:text-zinc-100"
            aria-label="Close legal modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto px-6 py-5 text-xs leading-relaxed text-zinc-300 sm:text-[13px]">
          {activeModal === 'terms' && (
            <div className="space-y-4">
              <section>
                <h3 className="mb-1.5 font-semibold text-zinc-100">1. Nature of Service (Informational Only)</h3>
                <p>
                  Lume Vehicle Identity is a free, browser-based utility operated by{' '}
                  <strong className="text-zinc-100">Lume Systems (Pty) Ltd</strong> (Registration No:{' '}
                  <span className="font-mono text-zinc-200">2026/150953/07</span>). It performs client-side structural
                  ISO 3779 VIN decoding and parses raw South African eNaTIS PDF417 licence disc barcode strings. It does{' '}
                  <strong className="text-zinc-100">not</strong> connect to eNaTIS, SAPS, TransUnion, Lightstone,
                  microdot registries, or credit/finance bureaus.
                </p>
              </section>

              <section>
                <h3 className="mb-1.5 font-semibold text-zinc-100">2. Acceptable Use &amp; Anti-Scraping</h3>
                <p>
                  You may use this application solely for lawful, good-faith inspection of vehicles where you hold
                  ownership, contractual authority, or the owner&rsquo;s consent. You agree{' '}
                  <strong className="text-zinc-100">not</strong> to: (a) deploy automated bots, scrapers, or bulk
                  harvesting scripts against this site; (b) attempt to circumvent security controls; or (c) use the
                  application to collect, profile, or track third-party vehicle identities without lawful grounds under
                  South African law.
                </p>
              </section>

              <section>
                <h3 className="mb-1.5 font-semibold text-zinc-100">3. Intellectual Property</h3>
                <p>
                  All source code, user interface design, South African WMI and chassis lookup compilations, and
                  trademarks associated with Lume Vehicle Identity remain the intellectual property of{' '}
                  <strong className="text-zinc-100">Lume Systems (Pty) Ltd</strong> (save for open-source third-party
                  libraries such as ZXing and React governed by their respective licences). Vehicle manufacturer marks
                  (e.g. VW, Toyota, Ford, BMW, Mercedes-Benz) belong to their respective owners and are used purely for
                  descriptive identification.
                </p>
              </section>

              <section className="rounded-lg border border-obsidian-600 bg-obsidian-950 p-3.5">
                <h3 className="mb-1.5 font-semibold text-white">
                  4. CPA Section 49 Limitation of Liability &amp; User Indemnity
                </h3>
                <p className="mb-2 text-zinc-200">
                  <strong className="text-white">Please read carefully:</strong> This utility is provided free of charge
                  &ldquo;as is&rdquo; and &ldquo;as available&rdquo; without warranties of merchantability, accuracy, or
                  fitness for any purpose. Decoded model years (especially on European WMIs), chassis codes, and parsed
                  barcode strings may contain manufacturer anomalies, print errors, or disc tampering.
                </p>
                <p className="text-zinc-200">
                  To the fullest extent permitted by South African law (including the Consumer Protection Act 68 of
                  2008), <strong className="text-white">Lume Systems (Pty) Ltd</strong>, its directors, and contributors
                  disclaim all liability for direct, indirect, incidental, or consequential loss arising from vehicle
                  purchasing, valuation, financing, repair, or parts-ordering decisions. You indemnify Lume Systems (Pty)
                  Ltd against any claim, fine, or regulatory complaint resulting from your unauthorized scanning or
                  unlawful processing of third-party vehicle data.
                </p>
              </section>

              <section>
                <h3 className="mb-1.5 font-semibold text-zinc-100">5. Governing Law &amp; Jurisdiction</h3>
                <p>
                  These Terms are governed by the laws of the Republic of South Africa. Any dispute arising in
                  connection with this application is subject to the jurisdiction of the competent courts of the
                  Republic of South Africa (Western Cape Division, Cape Town).
                </p>
              </section>

              {hasAcceptedConsent && onRevokeConsent && (
                <div className="flex items-center justify-between rounded-lg border border-obsidian-750 bg-obsidian-850/60 px-3.5 py-2.5">
                  <span className="text-xs text-zinc-400">
                    You have accepted the CPA Section 49 clickwrap notice on this device.
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onRevokeConsent();
                      onClose();
                    }}
                    className="rounded border border-obsidian-600 px-2.5 py-1 text-xs text-zinc-200 hover:bg-obsidian-800"
                  >
                    Review Gate Again
                  </button>
                </div>
              )}
            </div>
          )}

          {activeModal === 'popia' && (
            <div className="space-y-4">
              <section>
                <h3 className="mb-1.5 font-semibold text-zinc-100">
                  1. Privacy-by-Design &amp; POPIA Minimality (Section 10)
                </h3>
                <p>
                  Lume Vehicle Identity is engineered for strict <strong className="text-zinc-100">data minimality</strong>{' '}
                  under the Protection of Personal Information Act 4 of 2013 (POPIA). All VIN validation, WMI/platform
                  decoding, camera video framing, PDF417 barcode decoding, and VIN cross-checking execute{' '}
                  <strong className="text-zinc-100">100% locally inside your web browser</strong>.
                </p>
              </section>

              <section>
                <h3 className="mb-1.5 font-semibold text-zinc-100">2. Zero Server Transmission or Retention</h3>
                <p>
                  Lume Systems (Pty) Ltd does <strong className="text-zinc-100">not</strong> collect, transmit, log,
                  store, or sell VINs, licence plate numbers, engine numbers, raw{' '}
                  <code className="rounded bg-obsidian-800 px-1 py-0.5 font-mono text-[11px]">%MVL</code> disc strings,
                  camera feeds, or your local notes. No third-party analytics scripts, advertising pixels, or external
                  telemetry trackers are embedded in this application. A strict Content Security Policy (CSP) blocks
                  outbound data connections.
                </p>
              </section>

              <section>
                <h3 className="mb-1.5 font-semibold text-zinc-100">3. Local Browser Storage Controls</h3>
                <ul className="list-disc space-y-1.5 pl-4">
                  <li>
                    <strong className="text-zinc-100">Optional Local History (IndexedDB):</strong> When Session-Only
                    Mode is off, decoded summaries and your private inspection notes are stored exclusively in your
                    browser&rsquo;s local IndexedDB storage for convenience.
                  </li>
                  <li>
                    <strong className="text-zinc-100">Session-Only Mode:</strong> Toggle Session-Only Mode at any time
                    in the top bar to keep all scans strictly in volatile memory (RAM) with zero local storage writes.
                  </li>
                  <li>
                    <strong className="text-zinc-100">One-Click Erasure:</strong> Use the &ldquo;Clear Local
                    History&rdquo; control in the header or history drawer to immediately purge all locally saved scans
                    and notes from IndexedDB.
                  </li>
                </ul>
              </section>

              <section>
                <h3 className="mb-1.5 font-semibold text-zinc-100">4. Camera Permissions</h3>
                <p>
                  Camera access is requested solely when you click &ldquo;Start Camera&rdquo; to scan a PDF417 licence
                  disc barcode. Video frames are decoded in real time in browser memory and discarded immediately.
                  Stopping the scanner releases the camera hardware track.
                </p>
              </section>

              <section className="rounded-lg border border-obsidian-700 bg-obsidian-950 p-3.5">
                <h3 className="mb-1.5 font-semibold text-zinc-100">5. Information Officer Contact</h3>
                <div className="space-y-1 font-mono text-xs text-zinc-300">
                  <p>{operatorContact.informationOfficer}</p>
                  <p>Entity: Lume Systems (Pty) Ltd (Reg: 2026/150953/07)</p>
                  <p>Email: {operatorContact.contactEmail}</p>
                  <p>Address: {operatorContact.physicalAddress}</p>
                </div>
                <p className="mt-2 text-[11px] text-zinc-400">
                  Complaints regarding the processing of personal information in South Africa may also be directed to
                  the Information Regulator (South Africa) at{' '}
                  <span className="font-mono text-zinc-300">POPIAComplaints@inforegulator.org.za</span>.
                </p>
              </section>
            </div>
          )}

          {activeModal === 'ecta' && (
            <div className="space-y-4">
              <p className="text-zinc-300">
                Disclosures published in compliance with{' '}
                <strong className="text-zinc-100">
                  Section 43 of the Electronic Communications and Transactions Act 25 of 2002 (ECTA)
                </strong>{' '}
                of the Republic of South Africa.
              </p>

              {/* Static Corporate Identity */}
              <div className="grid grid-cols-1 gap-3 rounded-lg border border-obsidian-700 bg-obsidian-950 p-4 sm:grid-cols-2">
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-zinc-500">Full Legal Name</span>
                  <span className="font-medium text-zinc-100">Lume Systems (Pty) Ltd</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-zinc-500">CIPC Registration No.</span>
                  <span className="font-mono font-medium text-zinc-100">2026/150953/07</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-zinc-500">Domicile &amp; Jurisdiction</span>
                  <span className="text-zinc-200">Cape Town, South Africa</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-zinc-500">Service Fee &amp; Billing</span>
                  <span className="text-zinc-200">Free Public Utility (ZAR 0.00)</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="block text-[10px] uppercase tracking-wider text-zinc-500">
                    Description of Service
                  </span>
                  <span className="text-zinc-300">
                    Client-side South African ISO 3779 VIN structural decoder and eNaTIS PDF417 licence disc barcode
                    reader. No paid electronic transactions are concluded on this platform.
                  </span>
                </div>
              </div>

              {/* Editable Contact Fields (stored locally for operator configuration) */}
              <form onSubmit={handleSaveEcta} className="space-y-3 rounded-lg border border-obsidian-700 bg-obsidian-850/70 p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-200">
                    Statutory Contact Details (Editable)
                  </h3>
                  <span className="font-mono text-[10px] text-zinc-500">Saved locally in browser</span>
                </div>

                <div>
                  <label htmlFor="ecta-email" className="mb-1 block text-xs text-zinc-400">
                    Contact Email Address (ECTA s43(1)(c) &amp; POPIA)
                  </label>
                  <input
                    id="ecta-email"
                    type="email"
                    value={draftEmail}
                    onChange={(e) => setDraftEmail(e.target.value)}
                    placeholder="legal@lumesystems.co.za"
                    className="w-full rounded-lg border border-obsidian-600 bg-obsidian-950 px-3 py-2 font-mono text-xs text-zinc-100 placeholder-zinc-600 focus:border-zinc-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="ecta-address" className="mb-1 block text-xs text-zinc-400">
                    Physical / Registered Street Address (Service of Legal Process — ECTA s43(1)(b)/(h))
                  </label>
                  <textarea
                    id="ecta-address"
                    rows={2}
                    value={draftAddress}
                    onChange={(e) => setDraftAddress(e.target.value)}
                    placeholder="Enter Cape Town physical street address..."
                    className="w-full resize-none rounded-lg border border-obsidian-600 bg-obsidian-950 px-3 py-2 text-xs text-zinc-100 placeholder-zinc-600 focus:border-zinc-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="ecta-officer" className="mb-1 block text-xs text-zinc-400">
                    POPIA Information Officer Designation
                  </label>
                  <input
                    id="ecta-officer"
                    type="text"
                    value={draftOfficer}
                    onChange={(e) => setDraftOfficer(e.target.value)}
                    className="w-full rounded-lg border border-obsidian-600 bg-obsidian-950 px-3 py-2 text-xs text-zinc-100 placeholder-zinc-600 focus:border-zinc-400 focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={onResetOperatorContact}
                    className="inline-flex items-center gap-1.5 text-xs text-zinc-400 transition-colors hover:text-zinc-200"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset defaults
                  </button>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-100 px-3.5 py-1.5 text-xs font-medium text-obsidian-950 transition-colors hover:bg-white"
                  >
                    {savedFeedback ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Saved
                      </>
                    ) : (
                      'Save Contact Info'
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-obsidian-750 bg-obsidian-950/60 px-6 py-3">
          <span className="font-mono text-[11px] text-zinc-500">
            Lume Systems (Pty) Ltd · 2026/150953/07
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-obsidian-600 bg-obsidian-850 px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-obsidian-500 hover:bg-obsidian-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
