export interface WmiEntry {
  wmi: string;
  manufacturer: string;
  shortMake: string;
  country: string;
  plant?: string;
  region: 'South Africa' | 'Europe' | 'Asia' | 'North America' | 'South America' | 'Oceania' | 'Africa';
  isSouthAfrican: boolean;
  isEuropeanWmi: boolean;
}

export const WMI_DATABASE: Record<string, WmiEntry> = {
  // South African WMIs (AA–AH)
  AAV: {
    wmi: 'AAV',
    manufacturer: 'Volkswagen of South Africa (VWSA)',
    shortMake: 'Volkswagen',
    country: 'South Africa',
    plant: 'Kariega (Uitenhage), Eastern Cape',
    region: 'South Africa',
    isSouthAfrican: true,
    isEuropeanWmi: false,
  },
  AHT: {
    wmi: 'AHT',
    manufacturer: 'Toyota South Africa Motors (TSAM)',
    shortMake: 'Toyota',
    country: 'South Africa',
    plant: 'Prospecton, Durban, KwaZulu-Natal',
    region: 'South Africa',
    isSouthAfrican: true,
    isEuropeanWmi: false,
  },
  AFA: {
    wmi: 'AFA',
    manufacturer: 'Ford Motor Company of Southern Africa',
    shortMake: 'Ford',
    country: 'South Africa',
    plant: 'Silverton, Pretoria, Gauteng',
    region: 'South Africa',
    isSouthAfrican: true,
    isEuropeanWmi: false,
  },
  ABM: {
    wmi: 'ABM',
    manufacturer: 'BMW Group South Africa',
    shortMake: 'BMW',
    country: 'South Africa',
    plant: 'Rosslyn, Pretoria, Gauteng',
    region: 'South Africa',
    isSouthAfrican: true,
    isEuropeanWmi: false,
  },
  ADB: {
    wmi: 'ADB',
    manufacturer: 'Mercedes-Benz South Africa (MBSA)',
    shortMake: 'Mercedes-Benz',
    country: 'South Africa',
    plant: 'East London, Eastern Cape',
    region: 'South Africa',
    isSouthAfrican: true,
    isEuropeanWmi: false,
  },
  AFV: {
    wmi: 'AFV',
    manufacturer: 'Mercedes-Benz South Africa (MBSA)',
    shortMake: 'Mercedes-Benz',
    country: 'South Africa',
    plant: 'East London, Eastern Cape',
    region: 'South Africa',
    isSouthAfrican: true,
    isEuropeanWmi: false,
  },
  AHM: {
    wmi: 'AHM',
    manufacturer: 'Mercedes-Benz South Africa (MBSA)',
    shortMake: 'Mercedes-Benz',
    country: 'South Africa',
    plant: 'East London, Eastern Cape',
    region: 'South Africa',
    isSouthAfrican: true,
    isEuropeanWmi: false,
  },
  ADM: {
    wmi: 'ADM',
    manufacturer: 'Isuzu Motors South Africa / General Motors SA',
    shortMake: 'Isuzu / GM SA',
    country: 'South Africa',
    plant: 'Struandale, Gqeberha, Eastern Cape',
    region: 'South Africa',
    isSouthAfrican: true,
    isEuropeanWmi: false,
  },
  ADN: {
    wmi: 'ADN',
    manufacturer: 'Nissan South Africa',
    shortMake: 'Nissan',
    country: 'South Africa',
    plant: 'Rosslyn, Pretoria, Gauteng',
    region: 'South Africa',
    isSouthAfrican: true,
    isEuropeanWmi: false,
  },
  ACV: {
    wmi: 'ACV',
    manufacturer: 'Hyundai / Kia South Africa',
    shortMake: 'Hyundai / Kia',
    country: 'South Africa',
    plant: 'South African Assembly',
    region: 'South Africa',
    isSouthAfrican: true,
    isEuropeanWmi: false,
  },
  AAK: {
    wmi: 'AAK',
    manufacturer: 'FAW Vehicle Manufacturers SA',
    shortMake: 'FAW',
    country: 'South Africa',
    plant: 'Coega IDZ, Eastern Cape',
    region: 'South Africa',
    isSouthAfrican: true,
    isEuropeanWmi: false,
  },
  AAM: {
    wmi: 'AAM',
    manufacturer: 'MAN Automotive (South Africa)',
    shortMake: 'MAN',
    country: 'South Africa',
    plant: 'Pinetown, KwaZulu-Natal',
    region: 'South Africa',
    isSouthAfrican: true,
    isEuropeanWmi: false,
  },
  AHH: {
    wmi: 'AHH',
    manufacturer: 'Hino South Africa',
    shortMake: 'Hino',
    country: 'South Africa',
    plant: 'Prospecton, Durban, KwaZulu-Natal',
    region: 'South Africa',
    isSouthAfrican: true,
    isEuropeanWmi: false,
  },

  // Common Imported WMIs (Europe)
  WVW: {
    wmi: 'WVW',
    manufacturer: 'Volkswagen AG',
    shortMake: 'Volkswagen',
    country: 'Germany',
    region: 'Europe',
    isSouthAfrican: false,
    isEuropeanWmi: true,
  },
  WV1: {
    wmi: 'WV1',
    manufacturer: 'Volkswagen Commercial Vehicles',
    shortMake: 'Volkswagen',
    country: 'Germany',
    region: 'Europe',
    isSouthAfrican: false,
    isEuropeanWmi: true,
  },
  WBA: {
    wmi: 'WBA',
    manufacturer: 'BMW AG',
    shortMake: 'BMW',
    country: 'Germany',
    region: 'Europe',
    isSouthAfrican: false,
    isEuropeanWmi: true,
  },
  WBS: {
    wmi: 'WBS',
    manufacturer: 'BMW M GmbH',
    shortMake: 'BMW M',
    country: 'Germany',
    region: 'Europe',
    isSouthAfrican: false,
    isEuropeanWmi: true,
  },
  WDD: {
    wmi: 'WDD',
    manufacturer: 'Mercedes-Benz AG (Daimler)',
    shortMake: 'Mercedes-Benz',
    country: 'Germany',
    region: 'Europe',
    isSouthAfrican: false,
    isEuropeanWmi: true,
  },
  W1K: {
    wmi: 'W1K',
    manufacturer: 'Mercedes-Benz AG',
    shortMake: 'Mercedes-Benz',
    country: 'Germany',
    region: 'Europe',
    isSouthAfrican: false,
    isEuropeanWmi: true,
  },
  WAU: {
    wmi: 'WAU',
    manufacturer: 'Audi AG',
    shortMake: 'Audi',
    country: 'Germany',
    region: 'Europe',
    isSouthAfrican: false,
    isEuropeanWmi: true,
  },
  VF1: {
    wmi: 'VF1',
    manufacturer: 'Renault S.A.S.',
    shortMake: 'Renault',
    country: 'France',
    region: 'Europe',
    isSouthAfrican: false,
    isEuropeanWmi: true,
  },
  VF3: {
    wmi: 'VF3',
    manufacturer: 'Automobiles Peugeot',
    shortMake: 'Peugeot',
    country: 'France',
    region: 'Europe',
    isSouthAfrican: false,
    isEuropeanWmi: true,
  },
  SAL: {
    wmi: 'SAL',
    manufacturer: 'Jaguar Land Rover',
    shortMake: 'Land Rover',
    country: 'United Kingdom',
    region: 'Europe',
    isSouthAfrican: false,
    isEuropeanWmi: true,
  },
  ZFA: {
    wmi: 'ZFA',
    manufacturer: 'Fiat Chrysler Automobiles Italy',
    shortMake: 'Fiat',
    country: 'Italy',
    region: 'Europe',
    isSouthAfrican: false,
    isEuropeanWmi: true,
  },

  // Common Imported WMIs (Asia)
  JTD: {
    wmi: 'JTD',
    manufacturer: 'Toyota Motor Corporation',
    shortMake: 'Toyota',
    country: 'Japan',
    region: 'Asia',
    isSouthAfrican: false,
    isEuropeanWmi: false,
  },
  JTE: {
    wmi: 'JTE',
    manufacturer: 'Toyota Motor Corporation (MPV / SUV)',
    shortMake: 'Toyota',
    country: 'Japan',
    region: 'Asia',
    isSouthAfrican: false,
    isEuropeanWmi: false,
  },
  JHM: {
    wmi: 'JHM',
    manufacturer: 'Honda Motor Co., Ltd.',
    shortMake: 'Honda',
    country: 'Japan',
    region: 'Asia',
    isSouthAfrican: false,
    isEuropeanWmi: false,
  },
  JS2: {
    wmi: 'JS2',
    manufacturer: 'Suzuki Motor Corporation',
    shortMake: 'Suzuki',
    country: 'Japan',
    region: 'Asia',
    isSouthAfrican: false,
    isEuropeanWmi: false,
  },
  KMH: {
    wmi: 'KMH',
    manufacturer: 'Hyundai Motor Company',
    shortMake: 'Hyundai',
    country: 'South Korea',
    region: 'Asia',
    isSouthAfrican: false,
    isEuropeanWmi: false,
  },
  KNA: {
    wmi: 'KNA',
    manufacturer: 'Kia Corporation',
    shortMake: 'Kia',
    country: 'South Korea',
    region: 'Asia',
    isSouthAfrican: false,
    isEuropeanWmi: false,
  },
  MA3: {
    wmi: 'MA3',
    manufacturer: 'Maruti Suzuki India Ltd.',
    shortMake: 'Suzuki',
    country: 'India',
    region: 'Asia',
    isSouthAfrican: false,
    isEuropeanWmi: false,
  },
  MAL: {
    wmi: 'MAL',
    manufacturer: 'Hyundai Motor India Ltd.',
    shortMake: 'Hyundai',
    country: 'India',
    region: 'Asia',
    isSouthAfrican: false,
    isEuropeanWmi: false,
  },
  MHR: {
    wmi: 'MHR',
    manufacturer: 'P.T. Honda Prospect Motor',
    shortMake: 'Honda',
    country: 'Indonesia',
    region: 'Asia',
    isSouthAfrican: false,
    isEuropeanWmi: false,
  },
  MR0: {
    wmi: 'MR0',
    manufacturer: 'Toyota Motor Thailand',
    shortMake: 'Toyota',
    country: 'Thailand',
    region: 'Asia',
    isSouthAfrican: false,
    isEuropeanWmi: false,
  },
  MNB: {
    wmi: 'MNB',
    manufacturer: 'AutoAlliance (Ford Thailand)',
    shortMake: 'Ford',
    country: 'Thailand',
    region: 'Asia',
    isSouthAfrican: false,
    isEuropeanWmi: false,
  },
  MNT: {
    wmi: 'MNT',
    manufacturer: 'Nissan Motor Thailand',
    shortMake: 'Nissan',
    country: 'Thailand',
    region: 'Asia',
    isSouthAfrican: false,
    isEuropeanWmi: false,
  },
  LGW: {
    wmi: 'LGW',
    manufacturer: 'Great Wall Motor Co. (Haval / GWM)',
    shortMake: 'GWM / Haval',
    country: 'China',
    region: 'Asia',
    isSouthAfrican: false,
    isEuropeanWmi: false,
  },
  LVV: {
    wmi: 'LVV',
    manufacturer: 'Chery Automobile Co.',
    shortMake: 'Chery',
    country: 'China',
    region: 'Asia',
    isSouthAfrican: false,
    isEuropeanWmi: false,
  },
};

const EUROPEAN_FIRST_CHARS = new Set(['S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z']);
const SA_SECOND_CHARS = new Set(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']);

export function lookupWmi(wmi: string): WmiEntry & { known: boolean } {
  const code = wmi.toUpperCase().slice(0, 3);
  if (WMI_DATABASE[code]) {
    return { ...WMI_DATABASE[code], known: true };
  }

  const first = code[0] ?? '';
  const second = code[1] ?? '';

  if (first === 'A' && SA_SECOND_CHARS.has(second)) {
    return {
      wmi: code,
      manufacturer: `Unmapped South African Manufacturer (${code})`,
      shortMake: 'South African OEM',
      country: 'South Africa',
      region: 'South Africa',
      isSouthAfrican: true,
      isEuropeanWmi: false,
      known: false,
    };
  }

  if (EUROPEAN_FIRST_CHARS.has(first)) {
    return {
      wmi: code,
      manufacturer: `Unmapped European Manufacturer (${code})`,
      shortMake: 'European OEM',
      country: 'Europe (ISO 3780 S–Z)',
      region: 'Europe',
      isSouthAfrican: false,
      isEuropeanWmi: true,
      known: false,
    };
  }

  if (first === 'A' || first === 'B') {
    return {
      wmi: code,
      manufacturer: `Unmapped African Manufacturer (${code})`,
      shortMake: 'African OEM',
      country: 'Africa',
      region: 'Africa',
      isSouthAfrican: false,
      isEuropeanWmi: false,
      known: false,
    };
  }

  if ('JKLMNPR'.includes(first)) {
    return {
      wmi: code,
      manufacturer: `Unmapped Asian Manufacturer (${code})`,
      shortMake: 'Asian OEM',
      country: 'Asia (ISO 3780 J–R)',
      region: 'Asia',
      isSouthAfrican: false,
      isEuropeanWmi: false,
      known: false,
    };
  }

  if ('12345'.includes(first)) {
    return {
      wmi: code,
      manufacturer: `Unmapped North American Manufacturer (${code})`,
      shortMake: 'North American OEM',
      country: 'North America',
      region: 'North America',
      isSouthAfrican: false,
      isEuropeanWmi: false,
      known: false,
    };
  }

  if ('67'.includes(first)) {
    return {
      wmi: code,
      manufacturer: `Unmapped Oceania Manufacturer (${code})`,
      shortMake: 'Oceania OEM',
      country: 'Oceania',
      region: 'Oceania',
      isSouthAfrican: false,
      isEuropeanWmi: false,
      known: false,
    };
  }

  if ('89'.includes(first)) {
    return {
      wmi: code,
      manufacturer: `Unmapped South American Manufacturer (${code})`,
      shortMake: 'South American OEM',
      country: 'South America',
      region: 'South America',
      isSouthAfrican: false,
      isEuropeanWmi: false,
      known: false,
    };
  }

  return {
    wmi: code,
    manufacturer: `Unrecognized WMI (${code})`,
    shortMake: 'Unknown',
    country: 'Unknown',
    region: 'Africa',
    isSouthAfrican: false,
    isEuropeanWmi: false,
    known: false,
  };
}
