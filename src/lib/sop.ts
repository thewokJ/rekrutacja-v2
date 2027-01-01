export const sopTests = [
  'Podciągnięcia nachwytem',
  'Skłony w 60 sekund',
  'Rzut piłką 3 kg (m)',
  'Bieg 10 × 10 m (s)',
];
// Dz.U. 2023 poz. 496, § 23–24, załącznik 6
const male = [
  [12, 10, 9, 8, 6, 4],
  [56, 52, 48, 44, 39, 34],
  [10, 9, 8, 7, 6.5, 6],
  [30.5, 31, 31.5, 32, 32.5, 33],
];
const female = [
  [],
  [52, 49, 46, 43, 38, 32],
  [7.5, 6.5, 6, 5.5, 5, 4.5],
  [32.5, 33, 33.5, 34, 34.5, 35],
];
export function sopScore(woman: boolean, age: number, values: number[]) {
  const minimum =
    age <= 30
      ? 7
      : age <= 35
        ? 6
        : age <= 40
          ? 5
          : age <= 45
            ? 4
            : age <= 50
              ? 3
              : 2;
  const points = woman ? [4, 3, 2.5, 2, 1, 0.5] : [3, 2.5, 2, 1.5, 1, 0.5];
  const trials = (woman ? female : male)
    .map((limits, i) => {
      const v = values[i];
      const index = limits.findIndex(
        (n) => v > 0 && (i === 3 ? v <= n : v >= n),
      );
      return { i, label: sopTests[i], score: points[index] ?? 0, limits };
    })
    .filter((t) => t.limits.length);
  const total = trials.reduce((sum, t) => sum + t.score, 0);
  return {
    trials,
    total,
    points,
    minimum,
    pass: total >= minimum && trials.every((t) => t.score >= 0.5),
  };
}
export type SopState = {
  done?: Record<string, boolean>;
  woman?: boolean;
  age?: number;
  results?: number[];
  best?: number;
  points?:Record<string,number>;
};
