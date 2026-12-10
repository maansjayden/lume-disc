import chassisData from '../../data/saChassisLookup.json';
import { lookupWmi, WmiEntry } from './wmiTable';

export interface ChassisEntry {
  id: string;
  make: string;
  wmis: string[];
  code: string;
  matchMode: 'vdsSlice' | 'vdsContains';
  sliceStart?: number;
  sliceEnd?: number;
  model: string;
  platform: string;
  segment: string;
  saNotes: string;
}

export type ConfidenceLevel = 'high' | 'medium' | 'low';

export interface VinValidationResult {
  raw: string;
  normalized: string;
  length: number;
  isValid: boolean;
  invalidChars: Array<{ index: number; char: string; reason: string }>;
  errors: string[];
}

export interface ModelYearDecode {
  code: string;
  primaryYear: number | null;
  alternateCycleYear: number | null;
  displayLabel: string;
  confidence: ConfidenceLevel;
  isEuropeanCaution: boolean;
  notice: string;
}

export interface DecodedVin {
  vin: string;
  segments: {
    wmi: string;
    vds: string;
    vis: string;
    yearCode: string;
    plantCode: string;
    serialNumber: string;
  };
  wmi: WmiEntry & { known: boolean };
  platform: {
    matched: boolean;
    entry: ChassisEntry | null;
    matchedCode: string | null;
  };
  modelYear: ModelYearDecode;
  checkDigit: {
    char: string;
    isoValid: boolean;
    note: string;
  };
  overallConfidence: {
    level: ConfidenceLevel;
    label: string;
    summary: string;
  };
}

const FORBIDDEN_VIN_CHARS = new Set(['I', 'O', 'Q']);
const VALID_VIN_CHAR_RE = /^[A-HJ-NPR-Z0-9]$/;

// ISO 3779 30-year model year cycle focused on 2001–2026 (plus full 30-year support)
const ISO_MODEL_YEAR_MAP: Record<string, { primary: number; alternate?: number }> = {
  '1': { primary: 2001, alternate: 2031 },
  '2': { primary: 2002, alternate: 2032 },
  '3': { primary: 2003, alternate: 2033 },
  '4': { primary: 2004, alternate: 2034 },
  '5': { primary: 2005, alternate: 2035 },
  '6': { primary: 2006, alternate: 2036 },
  '7': { primary: 2007, alternate: 2037 },
  '8': { primary: 2008, alternate: 2038 },
  '9': { primary: 2009, alternate: 2039 },
  A: { primary: 2010, alternate: 1980 },
  B: { primary: 2011, alternate: 1981 },
  C: { primary: 2012, alternate: 1982 },
  D: { primary: 2013, alternate: 1983 },
  E: { primary: 2014, alternate: 1984 },
  F: { primary: 2015, alternate: 1985 },
  G: { primary: 2016, alternate: 1986 },
  H: { primary: 2017, alternate: 1987 },
  J: { primary: 2018, alternate: 1988 },
  K: { primary: 2019, alternate: 1989 },
  L: { primary: 2020, alternate: 1990 },
  M: { primary: 2021, alternate: 1991 },
  N: { primary: 2022, alternate: 1992 },
  P: { primary: 2023, alternate: 1993 },
  R: { primary: 2024, alternate: 1994 },
  S: { primary: 2025, alternate: 1995 },
  T: { primary: 2026, alternate: 1996 },
  V: { primary: 2027, alternate: 1997 },
  W: { primary: 2028, alternate: 1998 },
  X: { primary: 2029, alternate: 1999 },
  Y: { primary: 2000, alternate: 2030 },
};

const TRANSLITERATION: Record<string, number> = {
  A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8,
  J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, R: 9,
  S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9,
  '0': 0, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9,
};

const CHECK_WEIGHTS = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];

export function normalizeVinInput(raw: string): string {
  return raw.toUpperCase().replace(/[\s-]+/g, '');
}

export function validateVin(raw: string): VinValidationResult {
  const normalized = normalizeVinInput(raw);
  const invalidChars: Array<{ index: number; char: string; reason: string }> = [];
  const errors: string[] = [];

  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i];
    if (FORBIDDEN_VIN_CHARS.has(ch)) {
      invalidChars.push({
        index: i,
        char: ch,
        reason: `Character "${ch}" is prohibited in ISO 3779 VINs (I, O, Q are excluded to avoid confusion with 1 and 0).`,
      });
    } else if (!VALID_VIN_CHAR_RE.test(ch)) {
      invalidChars.push({
        index: i,
        char: ch,
        reason: `Character "${ch}" is not a valid alphanumeric VIN character.`,
      });
    }
  }

  const forbiddenFound = Array.from(
    new Set(invalidChars.filter((c) => FORBIDDEN_VIN_CHARS.has(c.char)).map((c) => c.char))
  );
  if (forbiddenFound.length > 0) {
    errors.push(`Invalid VIN characters detected: ${forbiddenFound.join(', ')} (ISO 3779 forbids I, O, and Q).`);
  }

  const otherInvalid = invalidChars.filter((c) => !FORBIDDEN_VIN_CHARS.has(c.char));
  if (otherInvalid.length > 0) {
    errors.push('VIN must contain only uppercase letters A–Z (excluding I, O, Q) and digits 0–9.');
  }

  if (normalized.length > 0 && normalized.length !== 17) {
    if (normalized.length < 17) {
      errors.push(`VIN requires exactly 17 characters (${normalized.length}/17 entered).`);
    } else {
      errors.push(`VIN cannot exceed 17 characters (${normalized.length}/17 entered).`);
    }
  }

  return {
    raw,
    normalized,
    length: normalized.length,
    isValid: normalized.length === 17 && invalidChars.length === 0,
    invalidChars,
    errors,
  };
}

function decodeModelYear(yearCode: string, isEuropeanWmi: boolean): ModelYearDecode {
  const mapped = ISO_MODEL_YEAR_MAP[yearCode];

  if (!mapped) {
    return {
      code: yearCode,
      primaryYear: null,
      alternateCycleYear: null,
      displayLabel: `Unmapped (${yearCode})`,
      confidence: 'low',
      isEuropeanCaution: isEuropeanWmi,
      notice: isEuropeanWmi
        ? `European WMI: Position 10 ("${yearCode}") is used as a factory/filler code rather than an ISO 3779 model year.`
        : `Position 10 ("${yearCode}") is not a standard ISO 3779 model-year character (0, U, Z are omitted).`,
    };
  }

  if (isEuropeanWmi) {
    return {
      code: yearCode,
      primaryYear: mapped.primary,
      alternateCycleYear: mapped.alternate ?? null,
      displayLabel: `${mapped.primary} (Unverified — EU WMI)`,
      confidence: 'low',
      isEuropeanCaution: true,
      notice:
        'European WMI detected: Position 10 is NOT a reliable model-year indicator for EU-manufactured vehicles (EU law does not mandate ISO 3779 year encoding). Confirm year of first registration on the official NaTIS document.',
    };
  }

  const isCurrentRange = mapped.primary >= 2001 && mapped.primary <= 2026;
  return {
    code: yearCode,
    primaryYear: mapped.primary,
    alternateCycleYear: mapped.alternate ?? null,
    displayLabel: `${mapped.primary}`,
    confidence: isCurrentRange ? 'high' : 'medium',
    isEuropeanCaution: false,
    notice: mapped.alternate
      ? `ISO 3779 30-year cycle: "${yearCode}" maps to ${mapped.primary} (or ${mapped.alternate} on prior/next 30-year cycle).`
      : `ISO 3779 position 10 decode (${mapped.primary}).`,
  };
}

function matchChassis(wmiCode: string, vds: string): { matched: boolean; entry: ChassisEntry | null; matchedCode: string | null } {
  const entries = chassisData.entries as ChassisEntry[];

  for (const entry of entries) {
    if (!entry.wmis.includes(wmiCode)) continue;

    if (entry.matchMode === 'vdsSlice' && typeof entry.sliceStart === 'number' && typeof entry.sliceEnd === 'number') {
      const candidate = vds.slice(entry.sliceStart, entry.sliceEnd);
      if (candidate === entry.code) {
        return { matched: true, entry, matchedCode: entry.code };
      }
    } else if (entry.matchMode === 'vdsContains') {
      if (vds.includes(entry.code)) {
        return { matched: true, entry, matchedCode: entry.code };
      }
    }
  }

  return { matched: false, entry: null, matchedCode: null };
}

function computeIsoCheckDigit(vin: string): { char: string; isoValid: boolean; note: string } {
  const char = vin[8];
  let sum = 0;
  for (let i = 0; i < 17; i++) {
    const val = TRANSLITERATION[vin[i]];
    if (val === undefined) {
      return { char, isoValid: false, note: 'Could not calculate ISO check digit.' };
    }
    sum += val * CHECK_WEIGHTS[i];
  }
  const remainder = sum % 11;
  const expected = remainder === 10 ? 'X' : String(remainder);
  const isoValid = char === expected;

  return {
    char,
    isoValid,
    note: isoValid
      ? `Position 9 ("${char}") passes ISO/FMVSS check-digit validation.`
      : `Position 9 ("${char}") does not match North American check-digit formula (expected "${expected}") — normal for SA & EU vehicles, which are not legally required to use check digits.`,
  };
}

export function decodeVin(raw: string): DecodedVin | null {
  const validation = validateVin(raw);
  if (!validation.isValid) return null;

  const vin = validation.normalized;
  const wmiCode = vin.slice(0, 3);
  const vds = vin.slice(3, 9);
  const vis = vin.slice(9, 17);
  const yearCode = vin[9];
  const plantCode = vin[10];
  const serialNumber = vin.slice(11, 17);

  const wmi = lookupWmi(wmiCode);
  const platform = matchChassis(wmiCode, vds);
  const modelYear = decodeModelYear(yearCode, wmi.isEuropeanWmi);
  const checkDigit = computeIsoCheckDigit(vin);

  let overallLevel: ConfidenceLevel = 'medium';
  let overallLabel = 'Partial Structural Match';
  let overallSummary = 'WMI decoded; verify chassis, model year, and build spec against official NaTIS documentation.';

  if (wmi.isEuropeanWmi) {
    overallLevel = 'low';
    overallLabel = 'Caution — European WMI';
    overallSummary =
      'Manufacturer origin identified, but European WMIs do not reliably encode model year at position 10. Confirm year on NaTIS registration certificate.';
  } else if (wmi.known && platform.matched && modelYear.confidence === 'high') {
    overallLevel = 'high';
    overallLabel = 'High Structural Confidence';
    overallSummary =
      'WMI, South African chassis/platform pattern, and ISO 3779 model year matched structurally (informational decode only).';
  } else if (wmi.known && modelYear.confidence === 'high') {
    overallLevel = 'medium';
    overallLabel = 'Moderate Structural Confidence';
    overallSummary =
      'Manufacturer WMI and ISO 3779 model year decoded; VDS chassis pattern is not in the local SA platform table.';
  } else if (!wmi.known) {
    overallLevel = 'low';
    overallLabel = 'Low Confidence — Unmapped WMI';
    overallSummary = 'WMI is outside the local manufacturer registry; only ISO 3780 geographic region was inferred.';
  }

  return {
    vin,
    segments: {
      wmi: wmiCode,
      vds,
      vis,
      yearCode,
      plantCode,
      serialNumber,
    },
    wmi,
    platform,
    modelYear,
    checkDigit,
    overallConfidence: {
      level: overallLevel,
      label: overallLabel,
      summary: overallSummary,
    },
  };
}
