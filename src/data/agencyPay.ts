export type Agency = 'sop' | 'abw';
export interface AgencyProfile {
  group?: string;
  rank?: string;
  rate?: number;
  years?: number;
  young?: boolean;
  specialPercent?: number;
  service?: number;
  longService?: boolean;
  capital?: boolean;
  other?: number;
  home?: number;
  uniform?: number;
  reward?: number;
  thirteenth?: boolean;
}
type Schedule = {
  name: string;
  sources: string[];
  ranks: Record<string, number>;
  groups: { id: string; name: string; min: number; max: number }[];
};
export const schedules: Record<Agency, Schedule> = {
  sop: {
    name: 'Służba Ochrony Państwa',
    sources: ['2026/368', '2023/1971', '2025/34'],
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
      { id: '15', name: 'kursant', min: 4560, max: 4560 },
      { id: '14', name: 'funkcjonariusz', min: 4590, max: 4590 },
      { id: '13', name: 'starszy funkcjonariusz', min: 4790, max: 4790 },
      {
        id: '12',
        name: 'ekspert / ratownik medyczny / pielęgniarka/pielęgniarz',
        min: 4980,
        max: 4980,
      },
      { id: '11', name: 'specjalista', min: 5580, max: 5580 },
      {
        id: '10',
        name: 'kapelan / audytor wewnętrzny / starszy specjalista',
        min: 6030,
        max: 6030,
      },
      {
        id: '09',
        name: 'kierownik sekcji / psycholog / lekarz',
        min: 6390,
        max: 6390,
      },
      {
        id: '08',
        name: 'koordynator / rzecznik prasowy / radca prawny / główny specjalista',
        min: 7030,
        max: 7030,
      },
      { id: '07', name: 'zastępca naczelnika wydziału', min: 7330, max: 7330 },
      { id: '06', name: 'naczelnik wydziału', min: 7600, max: 7600 },
      {
        id: '05',
        name: 'zastępca dyrektora zarządu / główny księgowy',
        min: 8570,
        max: 8570,
      },
      { id: '04', name: 'dyrektor zarządu', min: 9070, max: 9070 },
      { id: '03', name: 'dowódca ochrony', min: 10370, max: 10370 },
      { id: '02', name: 'zastępca komendanta', min: 11580, max: 11580 },
      { id: '01', name: 'komendant', min: 13870, max: 13870 },
    ],
  },
  abw: {
    name: 'Agencja Bezpieczeństwa Wewnętrznego',
    sources: [
      '2026/1417',
      '2024/732',
      '2023/1920',
      '2023/552',
      '2019/1943',
      '2026/937',
    ],
    ranks: {
      szeregowy: 800,
      'starszy szeregowy': 850,
      kapral: 950,
      'starszy kapral': 1000,
      plutonowy: 1050,
      'starszy plutonowy': 1100,
      sierżant: 1150,
      'starszy sierżant': 1200,
      'sierżant sztabowy': 1250,
      'starszy sierżant sztabowy': 1300,
      'młodszy chorąży': 1500,
      chorąży: 1550,
      'starszy chorąży': 1600,
      'młodszy chorąży sztabowy': 1650,
      'chorąży sztabowy': 1700,
      'starszy chorąży sztabowy': 1750,
      podporucznik: 2050,
      porucznik: 2100,
      kapitan: 2150,
      major: 2250,
      podpułkownik: 2350,
      pułkownik: 2450,
      'generał brygady': 2700,
    },
    groups: [
      { id: '14', name: '', min: 2500, max: 5400 },
      { id: '13', name: '', min: 3500, max: 5900 },
      { id: '12', name: '', min: 3600, max: 6400 },
      { id: '11', name: '', min: 3700, max: 6700 },
      { id: '10', name: '', min: 4200, max: 7200 },
      { id: '09', name: '', min: 4600, max: 8000 },
      { id: '08', name: '', min: 5200, max: 8200 },
      { id: '07', name: '', min: 5600, max: 9300 },
      { id: '06', name: '', min: 5600, max: 9500 },
      { id: '05', name: '', min: 5600, max: 10200 },
      { id: '04', name: '', min: 5900, max: 10600 },
      { id: '03', name: '', min: 7700, max: 12300 },
      { id: '02', name: '', min: 8800, max: 13600 },
      { id: '01', name: '', min: 12400, max: 16300 },
      { id: '0', name: '', min: 13700, max: 18300 },
    ],
  },
};
