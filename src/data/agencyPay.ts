export type Agency = 'sop';
export interface AgencyProfile {
  group?: string;
  rank?: string;
  years?: number;
  young?: boolean;
  specialPercent?: number;
  longService?: boolean;
  other?: number;
  county?: string;
  homeEnabled?: boolean;
  home?: number;
  uniform?: number;
  reward?: number;
  thirteenth?: boolean;
}
type Schedule = {
  name: string;
  sources: string[];
  ranks: Record<string, number>;
  groups: { id: string; name: string; salary: number }[];
};
export const schedules: Record<Agency, Schedule> = {
  sop: {
    name: 'Służba Ochrony Państwa',
    sources: ['2026/368', '2023/1971', '2025/34', '2025/1435'],
    ranks: {
      szeregowy: 1430,
      'starszy szeregowy': 1490,
      kapral: 1570,
      plutonowy: 1640,
      sierżant: 1710,
      'starszy sierżant': 1770,
      'młodszy chorąży': 1840,
      chorąży: 1930,
      'starszy chorąży': 1990,
      podporucznik: 2160,
      porucznik: 2250,
      kapitan: 2320,
      major: 2380,
      podpułkownik: 2450,
      pułkownik: 2520,
      'generał brygady': 2590,
      'generał dywizji': 2660,
    },
    groups: [
      { id: '15', name: 'kursant', salary: 4560 },
      { id: '14', name: 'funkcjonariusz', salary: 4590 },
      { id: '13', name: 'starszy funkcjonariusz', salary: 4790 },
      {
        id: '12',
        name: 'ekspert / ratownik medyczny / pielęgniarka/pielęgniarz',
        salary: 4980,
      },
      { id: '11', name: 'specjalista', salary: 5580 },
      {
        id: '10',
        name: 'kapelan / audytor wewnętrzny / starszy specjalista',
        salary: 6030,
      },
      {
        id: '09',
        name: 'kierownik sekcji / psycholog / lekarz',
        salary: 6390,
      },
      {
        id: '08',
        name: 'koordynator / rzecznik prasowy / radca prawny / główny specjalista',
        salary: 7030,
      },
      { id: '07', name: 'zastępca naczelnika wydziału', salary: 7330 },
      { id: '06', name: 'naczelnik wydziału', salary: 7600 },
      {
        id: '05',
        name: 'zastępca dyrektora zarządu / główny księgowy',
        salary: 8570,
      },
      { id: '04', name: 'dyrektor zarządu', salary: 9070 },
      { id: '03', name: 'dowódca ochrony', salary: 10370 },
      { id: '02', name: 'zastępca komendanta', salary: 11580 },
      { id: '01', name: 'komendant', salary: 13870 },
    ],
  },
};

export const sopPresets = {
  course: { label: 'Kursant', group: '15', rank: 'szeregowy', years: 0 },
  after: {
    label: 'Po kursie',
    group: '14',
    rank: 'starszy szeregowy',
    years: 0,
  },
  senior: {
    label: 'Starszy funkcjonariusz',
    group: '13',
    rank: 'sierżant',
    years: 5,
  },
  student: {
    label: 'W trakcie studiów',
    group: '14',
    rank: 'szeregowy',
    years: 0,
  },
  graduate: {
    label: 'Po ukończonych studiach',
    group: '14',
    rank: 'szeregowy',
    years: 3,
  },
};
export type SopPreset = keyof typeof sopPresets;
export function sopProfile(id: SopPreset): AgencyProfile {
  const { group, rank, years } = sopPresets[id];
  return { group, rank, years, specialPercent: 1 };
}

// An empty selection or a legacy manual amount explicitly opts out of the default.
export function sopCounty(profile: AgencyProfile) {
  return profile.county ?? (profile.home === undefined ? '1465' : '');
}
