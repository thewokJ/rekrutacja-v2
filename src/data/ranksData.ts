export interface RankVisual {
  stripes?: number;
  chevrons?: number;
  stars?: number;
  bars?: number;
  laurel?: boolean;
  borderColor?: string;
}

export interface RankItem {
  id: string;
  formation: 'sg' | 'policja';
  order: number;
  corps: string;
  name: string;
  abbr: string;
  equivalentNote?: string;
  visual: RankVisual;
}

/**
 * Stopnie służbowe w Straży Granicznej zgodnie z art. 51
 * ustawy z dnia 12 października 1990 r. o Straży Granicznej.
 */
export const SG_RANKS: RankItem[] = [
  // Korpus szeregowych
  {
    id: 'sg-szer',
    formation: 'sg',
    order: 1,
    corps: 'Korpus szeregowych',
    name: 'szeregowy Straży Granicznej',
    abbr: 'szer. SG',
    equivalentNote: 'morski: marynarz SG',
    visual: { stripes: 0 },
  },
  {
    id: 'sg-st-szer',
    formation: 'sg',
    order: 2,
    corps: 'Korpus szeregowych',
    name: 'starszy szeregowy Straży Granicznej',
    abbr: 'st. szer. SG',
    equivalentNote: 'morski: starszy marynarz SG',
    visual: { stripes: 1 },
  },
  // Korpus podoficerów
  {
    id: 'sg-kpr',
    formation: 'sg',
    order: 3,
    corps: 'Korpus podoficerów',
    name: 'kapral Straży Granicznej',
    abbr: 'kpr. SG',
    equivalentNote: 'morski: mat SG',
    visual: { stripes: 2 },
  },
  {
    id: 'sg-plut',
    formation: 'sg',
    order: 4,
    corps: 'Korpus podoficerów',
    name: 'plutonowy Straży Granicznej',
    abbr: 'plut. SG',
    equivalentNote: 'morski: bosmanmat SG',
    visual: { stripes: 4 },
  },
  {
    id: 'sg-sierz',
    formation: 'sg',
    order: 5,
    corps: 'Korpus podoficerów',
    name: 'sierżant Straży Granicznej',
    abbr: 'sierż. SG',
    equivalentNote: 'morski: bosman SG',
    visual: { chevrons: 1 },
  },
  {
    id: 'sg-st-sierz',
    formation: 'sg',
    order: 6,
    corps: 'Korpus podoficerów',
    name: 'starszy sierżant Straży Granicznej',
    abbr: 'st. sierż. SG',
    equivalentNote: 'morski: starszy bosman SG',
    visual: { chevrons: 2 },
  },
  {
    id: 'sg-sierz-szt',
    formation: 'sg',
    order: 7,
    corps: 'Korpus podoficerów',
    name: 'sierżant sztabowy Straży Granicznej',
    abbr: 'sierż. szt. SG',
    equivalentNote: 'morski: bosman sztabowy SG',
    visual: { chevrons: 2, borderColor: '#cbd5e1' },
  },
  // Korpus chorążych
  {
    id: 'sg-ml-chor',
    formation: 'sg',
    order: 8,
    corps: 'Korpus chorążych',
    name: 'młodszy chorąży Straży Granicznej',
    abbr: 'mł. chor. SG',
    visual: { stars: 1, borderColor: '#e2e8f0' },
  },
  {
    id: 'sg-chor',
    formation: 'sg',
    order: 9,
    corps: 'Korpus chorążych',
    name: 'chorąży Straży Granicznej',
    abbr: 'chor. SG',
    visual: { stars: 2, borderColor: '#e2e8f0' },
  },
  {
    id: 'sg-st-chor',
    formation: 'sg',
    order: 10,
    corps: 'Korpus chorążych',
    name: 'starszy chorąży Straży Granicznej',
    abbr: 'st. chor. SG',
    visual: { stars: 3, borderColor: '#e2e8f0' },
  },
  {
    id: 'sg-chor-szt',
    formation: 'sg',
    order: 11,
    corps: 'Korpus chorążych',
    name: 'chorąży sztabowy Straży Granicznej',
    abbr: 'chor. szt. SG',
    visual: { stars: 4, borderColor: '#e2e8f0' },
  },
  {
    id: 'sg-st-chor-szt',
    formation: 'sg',
    order: 12,
    corps: 'Korpus chorążych',
    name: 'starszy chorąży sztabowy Straży Granicznej',
    abbr: 'st. chor. szt. SG',
    visual: { stars: 4, stripes: 1, borderColor: '#e2e8f0' },
  },
  // Korpus oficerów (młodsi, starsi, generałowie)
  {
    id: 'sg-ppor',
    formation: 'sg',
    order: 13,
    corps: 'Korpus oficerów',
    name: 'podporucznik Straży Granicznej',
    abbr: 'ppor. SG',
    visual: { stars: 1 },
  },
  {
    id: 'sg-por',
    formation: 'sg',
    order: 14,
    corps: 'Korpus oficerów',
    name: 'porucznik Straży Granicznej',
    abbr: 'por. SG',
    visual: { stars: 2 },
  },
  {
    id: 'sg-kpt',
    formation: 'sg',
    order: 15,
    corps: 'Korpus oficerów',
    name: 'kapitan Straży Granicznej',
    abbr: 'kpt. SG',
    visual: { stars: 3 },
  },
  {
    id: 'sg-mjr',
    formation: 'sg',
    order: 16,
    corps: 'Korpus oficerów',
    name: 'major Straży Granicznej',
    abbr: 'mjr SG',
    equivalentNote: 'morski: komandor podporucznik SG',
    visual: { bars: 2, stars: 1 },
  },
  {
    id: 'sg-ppłk',
    formation: 'sg',
    order: 17,
    corps: 'Korpus oficerów',
    name: 'podpułkownik Straży Granicznej',
    abbr: 'ppłk SG',
    equivalentNote: 'morski: komandor porucznik SG',
    visual: { bars: 2, stars: 2 },
  },
  {
    id: 'sg-płk',
    formation: 'sg',
    order: 18,
    corps: 'Korpus oficerów',
    name: 'pułkownik Straży Granicznej',
    abbr: 'płk SG',
    equivalentNote: 'morski: komandor SG',
    visual: { bars: 2, stars: 3 },
  },
  {
    id: 'sg-gen-bryg',
    formation: 'sg',
    order: 19,
    corps: 'Korpus generałów (w korpusie oficerów)',
    name: 'generał brygady Straży Granicznej',
    abbr: 'gen. bryg. SG',
    equivalentNote: 'morski: kontradmirał SG',
    visual: { laurel: true, stars: 1, borderColor: '#f59e0b' },
  },
  {
    id: 'sg-gen-dyw',
    formation: 'sg',
    order: 20,
    corps: 'Korpus generałów (w korpusie oficerów)',
    name: 'generał dywizji Straży Granicznej',
    abbr: 'gen. dyw. SG',
    equivalentNote: 'morski: wiceadmirał SG',
    visual: { laurel: true, stars: 2, borderColor: '#f59e0b' },
  },
];

/**
 * Stopnie policyjne zgodnie z art. 47 ust. 1
 * ustawy z dnia 6 kwietnia 1990 r. o Policji.
 */
export const POLICJA_RANKS: RankItem[] = [
  // Korpus szeregowych
  {
    id: 'pol-post',
    formation: 'policja',
    order: 1,
    corps: 'Korpus szeregowych',
    name: 'posterunkowy',
    abbr: 'post.',
    visual: { stripes: 0 },
  },
  {
    id: 'pol-st-post',
    formation: 'policja',
    order: 2,
    corps: 'Korpus szeregowych',
    name: 'starszy posterunkowy',
    abbr: 'st. post.',
    visual: { stripes: 1 },
  },
  // Korpus podoficerów
  {
    id: 'pol-sierz',
    formation: 'policja',
    order: 3,
    corps: 'Korpus podoficerów',
    name: 'sierżant',
    abbr: 'sierż.',
    visual: { chevrons: 1 },
  },
  {
    id: 'pol-st-sierz',
    formation: 'policja',
    order: 4,
    corps: 'Korpus podoficerów',
    name: 'starszy sierżant',
    abbr: 'st. sierż.',
    visual: { chevrons: 2 },
  },
  {
    id: 'pol-sierz-szt',
    formation: 'policja',
    order: 5,
    corps: 'Korpus podoficerów',
    name: 'sierżant sztabowy',
    abbr: 'sierż. szt.',
    visual: { chevrons: 2, borderColor: '#cbd5e1' },
  },
  // Korpus aspirantów
  {
    id: 'pol-ml-asp',
    formation: 'policja',
    order: 6,
    corps: 'Korpus aspirantów',
    name: 'młodszy aspirant',
    abbr: 'mł. asp.',
    visual: { stars: 1, borderColor: '#94a3b8' },
  },
  {
    id: 'pol-asp',
    formation: 'policja',
    order: 7,
    corps: 'Korpus aspirantów',
    name: 'aspirant',
    abbr: 'asp.',
    visual: { stars: 2, borderColor: '#94a3b8' },
  },
  {
    id: 'pol-st-asp',
    formation: 'policja',
    order: 8,
    corps: 'Korpus aspirantów',
    name: 'starszy aspirant',
    abbr: 'st. asp.',
    visual: { stars: 3, borderColor: '#94a3b8' },
  },
  {
    id: 'pol-asp-szt',
    formation: 'policja',
    order: 9,
    corps: 'Korpus aspirantów',
    name: 'aspirant sztabowy',
    abbr: 'asp. szt.',
    visual: { stars: 4, borderColor: '#94a3b8' },
  },
  // Korpus oficerów młodszych
  {
    id: 'pol-podkom',
    formation: 'policja',
    order: 10,
    corps: 'Korpus oficerów młodszych',
    name: 'podkomisarz',
    abbr: 'podkom.',
    visual: { stars: 1 },
  },
  {
    id: 'pol-kom',
    formation: 'policja',
    order: 11,
    corps: 'Korpus oficerów młodszych',
    name: 'komisarz',
    abbr: 'kom.',
    visual: { stars: 2 },
  },
  {
    id: 'pol-nadkom',
    formation: 'policja',
    order: 12,
    corps: 'Korpus oficerów młodszych',
    name: 'nadkomisarz',
    abbr: 'nadkom.',
    visual: { stars: 3 },
  },
  // Korpus oficerów starszych
  {
    id: 'pol-podinsp',
    formation: 'policja',
    order: 13,
    corps: 'Korpus oficerów starszych',
    name: 'podinspektor',
    abbr: 'podinsp.',
    visual: { bars: 2, stars: 1 },
  },
  {
    id: 'pol-ml-insp',
    formation: 'policja',
    order: 14,
    corps: 'Korpus oficerów starszych',
    name: 'młodszy inspektor',
    abbr: 'mł. insp.',
    visual: { bars: 2, stars: 2 },
  },
  {
    id: 'pol-insp',
    formation: 'policja',
    order: 15,
    corps: 'Korpus oficerów starszych',
    name: 'inspektor',
    abbr: 'insp.',
    visual: { bars: 2, stars: 3 },
  },
  // Korpus generałów
  {
    id: 'pol-nadinsp',
    formation: 'policja',
    order: 16,
    corps: 'Korpus generałów',
    name: 'nadinspektor',
    abbr: 'nadinsp.',
    visual: { laurel: true, stars: 1, borderColor: '#f59e0b' },
  },
  {
    id: 'pol-gen-insp',
    formation: 'policja',
    order: 17,
    corps: 'Korpus generałów',
    name: 'generalny inspektor',
    abbr: 'gen. insp.',
    visual: { laurel: true, stars: 2, borderColor: '#f59e0b' },
  },
];

export const ALL_RANKS: RankItem[] = [...SG_RANKS, ...POLICJA_RANKS];
