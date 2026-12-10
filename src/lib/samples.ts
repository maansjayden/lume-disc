export interface DemoSample {
  id: string;
  label: string;
  subtitle: string;
  vin: string;
  mvlPayload: string;
  mismatchManualVin?: string;
}

/**
 * Synthetic South African demo payloads (fictional registration, VIN, and engine numbers)
 * provided solely so users can test the decoder offline without scanning a real vehicle.
 */
export const SA_DEMO_SAMPLES: DemoSample[] = [
  {
    id: 'vw-polo-sa',
    label: 'VW Polo (SA)',
    subtitle: 'AAV · Kariega · 2022',
    vin: 'AAVZZZAWZNU048291',
    mvlPayload:
      '%MVL1CC20%0184%4012C044%1%401201P61X3W%CYZ419W%CA 842-910%Hatch back / Luikrug%VOLKSWAGEN%POLO%Pure White / Wit%AAVZZZAWZNU048291%DKL194820%2027-06-30%1145%',
  },
  {
    id: 'toyota-hilux-sa',
    label: 'Toyota Hilux (SA)',
    subtitle: 'AHT · Durban · 2024',
    vin: 'AHTGUN126R0915402',
    mvlPayload:
      '%MVL1CC20%0249%4028K019%1%402802R94M1K%KZN774L%ND 410-882%LDV / Bakkie%TOYOTA%HILUX 2.8 GD-6%Glacier White / Wit%AHTGUN126R0915402%1GD8834102%2027-02-28%2045%',
  },
  {
    id: 'ford-ranger-sa',
    label: 'Ford Ranger (SA)',
    subtitle: 'AFA · Silverton · 2025',
    vin: 'AFATKE2ABSP603118',
    mvlPayload:
      '%MVL1CC20%0312%4005G088%1%400503T22K7P%GPK908W%KL 42 ZP GP%Double Cab / Dubbelkajuit%FORD%RANGER%Carbonised Grey / Grys%AFATKE2ABSP603118%YN2Q774129%2026-10-31%2210%',
  },
  {
    id: 'bmw-eu-caution',
    label: 'BMW 3 Series (EU)',
    subtitle: 'WBA · EU Year Caution',
    vin: 'WBA5R12000FH84219',
    mvlPayload:
      '%MVL1CC20%0401%4012C091%1%401209V48D2Q%WCP312L%CY 219-408%Sedan (closed top)%BMW%320I (G20)%Mineral Grey / Grys%WBA5R12000FH84219%B48B20A941%2027-01-15%1470%',
  },
  {
    id: 'mismatch-demo',
    label: 'Test VIN Mismatch',
    subtitle: 'Triggers Cross-Check Alert',
    vin: 'AAVZZZ6RZHU019284',
    mismatchManualVin: 'AAVZZZ6RZHU019289',
    mvlPayload:
      '%MVL1CC20%0510%4012C052%1%401205M18B9C%BZK901W%CA 501-224%Hatch back / Luikrug%VOLKSWAGEN%POLO VIVO%Reflex Silver / Silwer%AAVZZZ6RZHU019284%CLP502918%2027-04-30%1085%',
  },
];
