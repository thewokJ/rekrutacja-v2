import { describe, expect, it } from 'vitest';
import { createDefaultState } from '../data/defaultPlans';
import { exportStateJson, parseImportedStateJson } from './storage';

describe('storage JSON backup', () => {
  it('round-trips valid backup state', () => {
    const def = createDefaultState();
    def.profile.age = 22;
    def.personalNotes = 'Notatka testowa';
    const raw = exportStateJson(def);
    const parsed = parseImportedStateJson(raw, createDefaultState());
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.state.profile.age).toBe(22);
      expect(parsed.state.personalNotes).toBe('Notatka testowa');
    }
  });

  it('rejects corrupted JSON gracefully', () => {
    const res = parseImportedStateJson('{bad json', createDefaultState());
    expect(res.ok).toBe(false);
  });

  it('rejects JSON missing required backup sections', () => {
    const res = parseImportedStateJson('{"hello": "world"}', createDefaultState());
    expect(res.ok).toBe(false);
  });
});
