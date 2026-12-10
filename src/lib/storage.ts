export interface ScanHistoryRecord {
  id: string;
  vin: string;
  manualVin: string;
  rawMvlPayload: string | null;
  registrationNumber: string | null;
  make: string | null;
  modelSeries: string | null;
  source: 'vin' | 'disc' | 'both';
  notes: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

export interface OperatorContactConfig {
  contactEmail: string;
  physicalAddress: string;
  informationOfficer: string;
}

export interface ClickwrapAcceptance {
  accepted: boolean;
  version: string;
  acceptedAt: string;
}

const DB_NAME = 'lume_za_vehicle_decoder_v1';
const DB_VERSION = 1;
const STORE_HISTORY = 'scan_history';

const LS_FALLBACK_HISTORY = 'lume_za_history_fallback_v1';
const LS_CONSENT_KEY = 'lume_za_clickwrap_consent_v1';
const LS_SESSION_ONLY_KEY = 'lume_za_session_only_v1';
const LS_ECTA_CONTACT_KEY = 'lume_za_ecta_contact_v1';

export const CLICKWRAP_VERSION = '2026-12-za-v1';

export const DEFAULT_OPERATOR_CONTACT: OperatorContactConfig = {
  contactEmail: 'legal@lumesystems.co.za',
  physicalAddress: 'Cape Town, Western Cape, South Africa (Edit to publish street address)',
  informationOfficer: 'Information Officer — Lume Systems (Pty) Ltd',
};

function isIndexedDbAvailable(): boolean {
  return typeof window !== 'undefined' && 'indexedDB' in window && window.indexedDB !== null;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isIndexedDbAvailable()) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_HISTORY)) {
        const store = db.createObjectStore(STORE_HISTORY, { keyPath: 'id' });
        store.createIndex('updatedAt', 'updatedAt', { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

function readFallbackHistory(): ScanHistoryRecord[] {
  try {
    const raw = window.localStorage.getItem(LS_FALLBACK_HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeFallbackHistory(items: ScanHistoryRecord[]): void {
  try {
    window.localStorage.setItem(LS_FALLBACK_HISTORY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export async function listHistoryRecords(): Promise<ScanHistoryRecord[]> {
  try {
    const db = await openDb();
    return await new Promise<ScanHistoryRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_HISTORY, 'readonly');
      const store = tx.objectStore(STORE_HISTORY);
      const req = store.getAll();
      req.onsuccess = () => {
        const rows = (req.result as ScanHistoryRecord[]) ?? [];
        rows.sort((a, b) => b.updatedAt - a.updatedAt);
        resolve(rows);
      };
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
    });
  } catch {
    return readFallbackHistory().sort((a, b) => b.updatedAt - a.updatedAt);
  }
}

export async function upsertHistoryRecord(record: ScanHistoryRecord): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_HISTORY, 'readwrite');
      const store = tx.objectStore(STORE_HISTORY);
      store.put(record);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    const existing = readFallbackHistory().filter((r) => r.id !== record.id);
    existing.unshift(record);
    writeFallbackHistory(existing.slice(0, 100));
  }
}

export async function deleteHistoryRecord(id: string): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_HISTORY, 'readwrite');
      tx.objectStore(STORE_HISTORY).delete(id);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    const existing = readFallbackHistory().filter((r) => r.id !== id);
    writeFallbackHistory(existing);
  }
}

export async function clearAllLocalHistory(): Promise<void> {
  try {
    window.localStorage.removeItem(LS_FALLBACK_HISTORY);
  } catch {
    // ignore
  }
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_HISTORY, 'readwrite');
      tx.objectStore(STORE_HISTORY).clear();
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    // Fallback already cleared
  }
}

export function loadClickwrapAcceptance(): ClickwrapAcceptance | null {
  try {
    const raw = window.localStorage.getItem(LS_CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ClickwrapAcceptance;
    if (parsed && parsed.accepted && parsed.version === CLICKWRAP_VERSION) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveClickwrapAcceptance(persistToLocalStorage: boolean): ClickwrapAcceptance {
  const acceptance: ClickwrapAcceptance = {
    accepted: true,
    version: CLICKWRAP_VERSION,
    acceptedAt: new Date().toISOString(),
  };
  if (persistToLocalStorage) {
    try {
      window.localStorage.setItem(LS_CONSENT_KEY, JSON.stringify(acceptance));
    } catch {
      // ignore
    }
  }
  return acceptance;
}

export function revokeClickwrapAcceptance(): void {
  try {
    window.localStorage.removeItem(LS_CONSENT_KEY);
  } catch {
    // ignore
  }
}

export function loadSessionOnlyPreference(): boolean {
  try {
    return window.localStorage.getItem(LS_SESSION_ONLY_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveSessionOnlyPreference(enabled: boolean): void {
  try {
    window.localStorage.setItem(LS_SESSION_ONLY_KEY, enabled ? 'true' : 'false');
  } catch {
    // ignore
  }
}

export function loadOperatorContact(): OperatorContactConfig {
  try {
    const raw = window.localStorage.getItem(LS_ECTA_CONTACT_KEY);
    if (!raw) return DEFAULT_OPERATOR_CONTACT;
    const parsed = JSON.parse(raw) as Partial<OperatorContactConfig>;
    return {
      contactEmail: parsed.contactEmail?.trim() || DEFAULT_OPERATOR_CONTACT.contactEmail,
      physicalAddress: parsed.physicalAddress?.trim() || DEFAULT_OPERATOR_CONTACT.physicalAddress,
      informationOfficer: parsed.informationOfficer?.trim() || DEFAULT_OPERATOR_CONTACT.informationOfficer,
    };
  } catch {
    return DEFAULT_OPERATOR_CONTACT;
  }
}

export function saveOperatorContact(config: OperatorContactConfig): void {
  try {
    window.localStorage.setItem(LS_ECTA_CONTACT_KEY, JSON.stringify(config));
  } catch {
    // ignore
  }
}

export function resetOperatorContact(): OperatorContactConfig {
  try {
    window.localStorage.removeItem(LS_ECTA_CONTACT_KEY);
  } catch {
    // ignore
  }
  return DEFAULT_OPERATOR_CONTACT;
}
