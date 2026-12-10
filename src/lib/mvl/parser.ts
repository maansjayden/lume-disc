export interface LicenceDiscData {
  rawPayload: string;
  formatHeader: string;
  controlNumber: string | null;
  discNumber: string | null;
  vehicleRegisterNumber: string | null;
  registrationNumber: string;
  vehicleDescription: string | null;
  make: string;
  modelSeries: string;
  colour: string;
  vin: string;
  engineNumber: string;
  tareWeightKg: number | null;
  tareRaw: string | null;
  expiryDate: string;
  expiryStatus: {
    state: 'valid' | 'expiring_soon' | 'expired' | 'unknown';
    label: string;
    daysDelta: number | null;
  };
  parsedFieldCount: number;
  warnings: string[];
}

export interface MvlParseResult {
  ok: boolean;
  data?: LicenceDiscData;
  error?: string;
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const VIN_17_RE = /^[A-HJ-NPR-Z0-9]{17}$/;
const TARE_RE = /^(?:TARE[:\s=]*)?(\d{3,5})(?:\s*KG)?$/i;

function computeExpiryStatus(expiryDate: string): LicenceDiscData['expiryStatus'] {
  if (!ISO_DATE_RE.test(expiryDate)) {
    return { state: 'unknown', label: 'Date format unrecognized', daysDelta: null };
  }

  const [y, m, d] = expiryDate.split('-').map(Number);
  const expiry = new Date(y, m - 1, d, 23, 59, 59);
  if (Number.isNaN(expiry.getTime())) {
    return { state: 'unknown', label: 'Invalid date', daysDelta: null };
  }

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const expiryStart = new Date(y, m - 1, d);
  const diffMs = expiryStart.getTime() - todayStart.getTime();
  const daysDelta = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (daysDelta < 0) {
    const overdue = Math.abs(daysDelta);
    return {
      state: 'expired',
      label: `Expired ${overdue} day${overdue === 1 ? '' : 's'} ago`,
      daysDelta,
    };
  }

  if (daysDelta <= 30) {
    return {
      state: 'expiring_soon',
      label: daysDelta === 0 ? 'Expires today' : `Expires in ${daysDelta} day${daysDelta === 1 ? '' : 's'}`,
      daysDelta,
    };
  }

  return {
    state: 'valid',
    label: `Valid (${daysDelta} days remaining)`,
    daysDelta,
  };
}

/**
 * Parses South African eNaTIS PDF417 Licence Disc barcode payloads (%MVL...%).
 *
 * Standard SA eNaTIS MVL1CC layout (%-delimited):
 *  [0] Header (e.g. MVL1CC20 / MVL1 / MVL1DY)
 *  [1] Sequence / Control No
 *  [2] Issuing Authority / Disc Serial
 *  [3] Version / Counter
 *  [4] Licence Disc Number
 *  [5] Vehicle Register Number (NaTIS)
 *  [6] Registration / Plate Number
 *  [7] Vehicle Description / Body Type
 *  [8] Make
 *  [9] Series Name / Model
 *  [10] Colour
 *  [11] VIN (17 chars)
 *  [12] Engine Number
 *  [13] Expiry Date (YYYY-MM-DD) — or Tare Weight on extended 15-field variants
 *  [14] Optional Tare Weight (kg) — or Expiry Date if Tare preceded it
 */
export function parseSaLicenceDisc(rawInput: string): MvlParseResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { ok: false, error: 'Paste a %MVL... licence disc barcode string or scan a disc with your camera.' };
  }

  if (!trimmed.includes('%')) {
    return {
      ok: false,
      error: 'Unrecognized payload: South African licence disc barcodes are "%"-delimited and begin with "%MVL".',
    };
  }

  // Split by % and remove leading/trailing empty delimiters while preserving internal empty fields
  const rawTokens = trimmed.split('%');
  if (rawTokens[0] === '') rawTokens.shift();
  if (rawTokens.length > 0 && rawTokens[rawTokens.length - 1] === '') rawTokens.pop();

  const fields = rawTokens.map((f) => f.trim());
  const header = (fields[0] ?? '').toUpperCase();

  if (!header.startsWith('MVL')) {
    return {
      ok: false,
      error: `Invalid header "${fields[0] || '(empty)'}". Expected a South African licence disc payload starting with "%MVL" (e.g. %MVL1CC...).`,
    };
  }

  if (fields.length < 13) {
    return {
      ok: false,
      error: `Incomplete licence disc payload (${fields.length} fields found; expected at least 14 "%"-delimited fields).`,
    };
  }

  const warnings: string[] = [];

  const controlNumber = fields[1] || null;
  const discNumber = fields[4] || null;
  const vehicleRegisterNumber = fields[5] || null;
  const registrationNumber = (fields[6] || '').toUpperCase();
  const vehicleDescription = fields[7] || null;
  const make = fields[8] || 'Not specified';
  const modelSeries = fields[9] || 'Not specified';
  const colour = fields[10] || 'Not specified';
  const vin = (fields[11] || '').toUpperCase().replace(/\s+/g, '');
  const engineNumber = (fields[12] || '').toUpperCase();

  // Smartly extract expiry date and optional tare weight from fields 13+
  let expiryDate = '';
  let tareWeightKg: number | null = null;
  let tareRaw: string | null = null;

  const trailingFields = fields.slice(13);
  for (const token of trailingFields) {
    if (!token) continue;
    if (!expiryDate && ISO_DATE_RE.test(token)) {
      expiryDate = token;
      continue;
    }
    const tareMatch = token.match(TARE_RE);
    if (tareWeightKg === null && tareMatch) {
      const parsedKg = Number(tareMatch[1]);
      if (parsedKg >= 200 && parsedKg <= 60000) {
        tareWeightKg = parsedKg;
        tareRaw = token;
        continue;
      }
    }
  }

  // Fallback if expiry wasn't ISO formatted
  if (!expiryDate && fields[13]) {
    expiryDate = fields[13];
  }

  if (!VIN_17_RE.test(vin)) {
    warnings.push(
      `Disc VIN "${vin || '(empty)'}" is not a standard 17-character ISO 3779 VIN — verify visually against the physical windscreen disc and chassis stamp.`
    );
  }

  if (tareWeightKg === null) {
    warnings.push(
      'Tare weight is not encoded in standard 14-field eNaTIS MVL1CC PDF417 barcodes (printed visually on the disc face; extended 15-field payloads are supported).'
    );
  }

  return {
    ok: true,
    data: {
      rawPayload: trimmed,
      formatHeader: header,
      controlNumber,
      discNumber,
      vehicleRegisterNumber,
      registrationNumber: registrationNumber || 'Not specified',
      vehicleDescription,
      make,
      modelSeries,
      colour,
      vin,
      engineNumber: engineNumber || 'Not specified',
      tareWeightKg,
      tareRaw,
      expiryDate: expiryDate || 'Not encoded',
      expiryStatus: computeExpiryStatus(expiryDate),
      parsedFieldCount: fields.length,
      warnings,
    },
  };
}
