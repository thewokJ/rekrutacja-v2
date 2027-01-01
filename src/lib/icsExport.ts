import type { CalendarEvent } from '../types/app';

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function toIcsDate(dateIso: string): string {
  return dateIso.replace(/-/g, '');
}

function toIcsDateTime(dateIso: string, time: string): string {
  const [h, m] = time.split(':').map((v) => v.padStart(2, '0'));
  return `${toIcsDate(dateIso)}T${h}${m}00`;
}

function addMinutesToTime(dateIso: string, time: string, durationMin: number): string {
  const [y, mo, d] = dateIso.split('-').map(Number);
  const [h, m] = time.split(':').map(Number);
  const dt = new Date(Date.UTC(y, mo - 1, d, h, m + durationMin));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  const hh = String(dt.getUTCHours()).padStart(2, '0');
  const mi = String(dt.getUTCMinutes()).padStart(2, '0');
  return `${yy}${mm}${dd}T${hh}${mi}00`;
}

export function generateIcsContent(events: CalendarEvent[], calendarName = 'Rekrutacja SG i Policja 2027'): string {
  const now = new Date();
  const dtstamp = `${now.getUTCFullYear()}${String(now.getUTCMonth() + 1).padStart(2, '0')}${String(
    now.getUTCDate()
  ).padStart(2, '0')}T${String(now.getUTCHours()).padStart(2, '0')}${String(
    now.getUTCMinutes()
  ).padStart(2, '0')}00Z`;

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Rekrutacja SG Policja 2027//PL',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(calendarName)}`,
  ];

  for (const ev of events) {
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${ev.id}@rekrutacja2027.local`);
    lines.push(`DTSTAMP:${dtstamp}`);
    if (ev.time) {
      const dur = ev.durationMin ?? 60;
      lines.push(`DTSTART:${toIcsDateTime(ev.date, ev.time)}`);
      lines.push(`DTEND:${addMinutesToTime(ev.date, ev.time, dur)}`);
    } else {
      lines.push(`DTSTART;VALUE=DATE:${toIcsDate(ev.date)}`);
    }
    const prefix = ev.id.startsWith('shift-') ? '' : ev.formation === 'sg' ? '[SG] ' : ev.formation === 'policja' ? '[KSP] ' : '[SG/KSP] ';
    lines.push(`SUMMARY:${escapeIcsText(`${prefix}${ev.title}`)}`);
    if (ev.description) {
      lines.push(`DESCRIPTION:${escapeIcsText(ev.description)}`);
    }
    lines.push(`CATEGORIES:${ev.category.toUpperCase()}`);
    if (!ev.done && ev.category !== 'formalnosci') {
      lines.push('BEGIN:VALARM');
      lines.push(ev.time && (ev.category === 'sprawnosc' || ev.category === 'wiedza') ? 'TRIGGER:-PT30M' : 'TRIGGER:-P1D');
      lines.push('ACTION:DISPLAY');
      lines.push(`DESCRIPTION:${escapeIcsText(`Przypomnienie: ${ev.title}`)}`);
      lines.push('END:VALARM');
    }
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function downloadIcsFile(events: CalendarEvent[], filename = 'rekrutacja-sg-ksp-2027.ics'): void {
  const content = generateIcsContent(events);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
