const assert = require('assert');
const { execFileSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, '.test-build');

// Clean previous test build
if (fs.existsSync(outDir)) {
  fs.rmSync ? fs.rmSync(outDir, { recursive: true, force: true }) : execFileSync('rm', ['-rf', outDir]);
}

// Compile core TS modules to CommonJS for Node testing
execFileSync(
  path.join(rootDir, 'node_modules', '.bin', 'tsc'),
  [
    '--module', 'CommonJS',
    '--target', 'ES2019',
    '--moduleResolution', 'node',
    '--resolveJsonModule',
    '--esModuleInterop',
    '--skipLibCheck',
    '--outDir', outDir,
    path.join(rootDir, 'src/lib/vin/wmiTable.ts'),
    path.join(rootDir, 'src/lib/vin/decoder.ts'),
    path.join(rootDir, 'src/lib/mvl/parser.ts'),
  ],
  { stdio: 'inherit' }
);

const { decodeVin, validateVin } = require(path.join(outDir, 'lib/vin/decoder.js'));
const { lookupWmi } = require(path.join(outDir, 'lib/vin/wmiTable.js'));
const { parseSaLicenceDisc } = require(path.join(outDir, 'lib/mvl/parser.js'));

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`  PASS  ${name}`);
}

console.log('Running Lume SA Vehicle Decoder unit tests...\n');

test('VIN validation rejects I, O, Q and enforces 17 characters', () => {
  const badIOQ = validateVin('AAVZZZ6RZI0O1234Q');
  assert.strictEqual(badIOQ.isValid, false);
  assert.strictEqual(badIOQ.invalidChars.length, 3);

  const shortVin = validateVin('AAVZZZ6RZ');
  assert.strictEqual(shortVin.isValid, false);

  const goodVin = validateVin('aavzzzawznu048291');
  assert.strictEqual(goodVin.isValid, true);
  assert.strictEqual(goodVin.normalized, 'AAVZZZAWZNU048291');
});

test('Maps all required South African WMIs (AA–AH) and common imports', () => {
  const saWmis = ['AAV', 'AHT', 'AFA', 'ABM', 'ADB', 'AFV', 'AHM', 'ADM', 'ADN', 'ACV'];
  for (const wmi of saWmis) {
    const entry = lookupWmi(wmi);
    assert.strictEqual(entry.isSouthAfrican, true, `${wmi} should be South African`);
    assert.strictEqual(entry.known, true, `${wmi} should be known`);
  }

  // Unmapped AA-AH fallback still recognized as South African
  const fallbackSa = lookupWmi('AGZ');
  assert.strictEqual(fallbackSa.isSouthAfrican, true);
  assert.strictEqual(fallbackSa.country, 'South Africa');

  const importWmis = ['WVW', 'WBA', 'WDD', 'JTD', 'JHM', 'KMH', 'KNA', 'MA3', 'MHR', 'VF1', 'VF3'];
  for (const wmi of importWmis) {
    const entry = lookupWmi(wmi);
    assert.strictEqual(entry.known, true, `${wmi} should be in WMI database`);
  }
});

test('Decodes ISO 3779 model years (1–9 for 2001–2009, A–T for 2010–2026) and flags EU WMIs', () => {
  const polo2022 = decodeVin('AAVZZZAWZNU048291');
  assert.strictEqual(polo2022.modelYear.primaryYear, 2022);
  assert.strictEqual(polo2022.modelYear.isEuropeanCaution, false);
  assert.strictEqual(polo2022.modelYear.confidence, 'high');

  const hilux2009 = decodeVin('AHTKUN26090123456');
  assert.strictEqual(hilux2009.modelYear.primaryYear, 2009);
  assert.strictEqual(hilux2009.platform.matchedCode, 'KUN');

  const ranger2026 = decodeVin('AFATKE2ABTP603118');
  assert.strictEqual(ranger2026.modelYear.primaryYear, 2026);
  assert.strictEqual(ranger2026.platform.matched, true);

  // European WMIs must trigger explicit confidence notice
  for (const euVin of ['WVWZZZ5GZL0123456', 'WBA5R12000FH84219', 'WDD2050402R123456', 'VF1RJB00060123456', 'VF3LBYHZPKS123456']) {
    const decoded = decodeVin(euVin);
    assert.strictEqual(decoded.wmi.isEuropeanWmi, true, `${euVin} should be EU WMI`);
    assert.strictEqual(decoded.modelYear.isEuropeanCaution, true, `${euVin} must show EU caution`);
    assert.strictEqual(decoded.modelYear.confidence, 'low');
  }
});

test('Matches required South African chassis/platform codes from JSON lookup', () => {
  const cases = [
    ['AAVZZZ6RZHU012345', '6R'],
    ['AAVZZZAWZNU048291', 'AW'],
    ['WVWZZZ1KZ9W012345', '1K'],
    ['WVWZZZ5GZGW012345', '5G'],
    ['WVWZZZCDZNW012345', 'CD'],
    ['WV1ZZZ2HZHA012345', '2H'],
    ['AHTKUN26090123456', 'KUN'],
    ['AHTGUN126R0915402', 'GUN'],
    ['JTDNZE121C0123456', 'NZE'],
    ['AHTZRE152H0123456', 'ZRE'],
    ['JTDKSP900E0123456', 'KSP'],
    ['JTDNSP130M0123456', 'NSP'],
    ['AFA2AB123SP603118', '2AB'],
    ['AFATKE123SP603118', 'TKE'],
  ];

  for (const [vin, expectedCode] of cases) {
    const decoded = decodeVin(vin);
    assert.ok(decoded, `Should decode ${vin}`);
    assert.strictEqual(decoded.platform.matchedCode, expectedCode, `${vin} expected ${expectedCode}, got ${decoded.platform.matchedCode}`);
  }
});

test('Parses South African %MVL licence disc payloads (with and without tare weight)', () => {
  const withTare =
    '%MVL1CC20%0184%4012C044%1%401201P61X3W%CYZ419W%CA 842-910%Hatch back / Luikrug%VOLKSWAGEN%POLO%Pure White / Wit%AAVZZZAWZNU048291%DKL194820%2027-06-30%1145%';
  const res1 = parseSaLicenceDisc(withTare);
  assert.strictEqual(res1.ok, true);
  assert.strictEqual(res1.data.registrationNumber, 'CA 842-910');
  assert.strictEqual(res1.data.vin, 'AAVZZZAWZNU048291');
  assert.strictEqual(res1.data.engineNumber, 'DKL194820');
  assert.strictEqual(res1.data.make, 'VOLKSWAGEN');
  assert.strictEqual(res1.data.modelSeries, 'POLO');
  assert.strictEqual(res1.data.colour, 'Pure White / Wit');
  assert.strictEqual(res1.data.tareWeightKg, 1145);
  assert.strictEqual(res1.data.expiryDate, '2027-06-30');

  // Standard 14-field payload without tare
  const withoutTare =
    '%MVL1CC20%0154%4012C050%1%401201P61X3W%BZK123W%CA123456%Sedan%TOYOTA%COROLLA QUEST%White / Wit%AHTZRE152H0123456%1ZR998811%2026-12-31%';
  const res2 = parseSaLicenceDisc(withoutTare);
  assert.strictEqual(res2.ok, true);
  assert.strictEqual(res2.data.tareWeightKg, null);
  assert.strictEqual(res2.data.expiryDate, '2026-12-31');

  // Reject malformed string
  const bad = parseSaLicenceDisc('NOT_A_DISC_STRING');
  assert.strictEqual(bad.ok, false);
});

// Cleanup test build output
execFileSync('rm', ['-rf', outDir]);
console.log(`\nAll ${passed} test suites passed!`);
