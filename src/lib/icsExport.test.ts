import { describe, expect, it } from 'vitest';
import { generateIcsContent } from './icsExport';

describe('icsExport', () => {
  it('generates valid RFC 5545 VCALENDAR with alarms for recruitment events', () => {
    const ics = generateIcsContent([
      {
        id: 'ev1',
        date: '2027-03-08',
        title: 'Nabór SG Plan A',
        description: 'NwOSG, Warszawa',
        category: 'rekrutacja',
        formation: 'sg',
        done: false,
      },
      {
        id: 'ev2',
        date: '2027-01-15',
        time: '18:00',
        durationMin: 90,
        title: 'Trening biegowy',
        category: 'sprawnosc',
        formation: 'both',
        done: false,
      },
    ]);
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('BEGIN:VEVENT');
    expect(ics).toContain('DTSTART;VALUE=DATE:20270308');
    expect(ics).toContain('DTSTART:20270115T180000');
    expect(ics).toContain('DTEND:20270115T193000');
    expect(ics).toContain('SUMMARY:[SG] Nabór SG Plan A');
    expect(ics).toContain('BEGIN:VALARM');
    expect(ics).toContain('END:VCALENDAR');
  });
});

it('includes a reminder 30 minutes before a timed workout',()=>{
 const event={id:'training',date:'2027-01-03',time:'12:00',title:'Bieg',category:'sprawnosc' as const,formation:'sg' as const,done:false};
 expect(generateIcsContent([event])).toContain('TRIGGER:-PT30M');
 expect(generateIcsContent([{...event,done:true}])).not.toContain('VALARM');
});
