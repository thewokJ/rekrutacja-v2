import { describe, expect, it } from 'vitest';
import { buildStudyCalendarEvents, STUDY_PROGRAMS } from './studiesData';

describe('studiesData', () => {
  it('contains APwSz officer program and both WSSG modes (day & extramural)', () => {
    const ids = STUDY_PROGRAMS.map((p) => p.id);
    expect(ids).toEqual(['apwsz-oficerskie', 'wssg-dzienne', 'wssg-zaoczne']);
    for (const p of STUDY_PROGRAMS) {
      expect(p.timeline.length).toBeGreaterThanOrEqual(3);
      expect(p.checklist.length).toBeGreaterThanOrEqual(4);
      expect(p.links.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('adds study timeline events to calendar without duplicates and keeps existing events', () => {
    const program = STUDY_PROGRAMS[0];
    const manual = {
      id: 'manual-1',
      date: '2027-02-10',
      title: 'Manual event',
      category: 'sprawnosc' as const,
      formation: 'both' as const,
      done: false,
    };
    const first = buildStudyCalendarEvents(program, [manual]);
    expect(first.addedCount).toBe(program.timeline.length);
    expect(first.events.some((e) => e.id === 'manual-1')).toBe(true);

    const second = buildStudyCalendarEvents(program, first.events);
    expect(second.addedCount).toBe(0);
    expect(second.events.length).toBe(first.events.length);
  });
});
