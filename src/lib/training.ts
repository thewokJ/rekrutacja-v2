import { daysUntil, addDaysIso } from './scheduleGenerator';
import type { FitnessLogEntry, SingleFormation } from '../types/app';

export function trend(logs: FitnessLogEntry[], key: SingleFormation) {
  const points = new Map<string, number>();
  for (const entry of logs.filter((l) => l.formation === key)) {
    const value = key === 'sg' ? entry.sgTotal : entry.polTotal;
    if (value !== undefined) points.set(entry.date, value);
  }
  const series = Array.from(points)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6);
  const last = series.at(-1),
    first = series[0];
  const target = key === 'sg' ? 15 : 32;
  if (!last || !first) return 'Zapisz wynik testu w dzienniku.';
  if (last[1] >= target)
    return 'Próg punktowy osiągnięty. Sprawdź zaliczenie poszczególnych prób.';
  if (series.length < 3)
    return 'Prognoza wymaga pomiarów z co najmniej trzech różnych dni.';
  const rate = (last[1] - first[1]) / daysUntil(last[0], first[0]);
  if (rate <= 0) return 'Wyniki nie wykazują poprawy. Brak daty prognozy.';
  const days = Math.ceil((target - last[1]) / rate);
  return days > 365
    ? 'Próg poza rocznym horyzontem prognozy.'
    : 'Przewidywane osiągnięcie ' +
        target +
        ' pkt · ' +
        addDaysIso(last[0], days);
}
export function pace(meters: number, seconds: number) {
  const result = Math.round((seconds * 1000) / meters);
  return meters > 0 && seconds > 0
    ? Math.floor(result / 60) +
        ':' +
        String(result % 60).padStart(2, '0') +
        ' min/km'
    : 'Wpisz czas i dystans';
}
