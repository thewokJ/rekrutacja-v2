import { describe, expect, it } from 'vitest';
import { DEFAULT_RANKING_PROFILE } from '../data/rankingRules';
import { scorePolicjaRanking, scoreSgRanking } from './rankingScoring';

describe('scoreSgRanking', () => {
  it('sums all SG breakdown items accurately and classifies default profile as competitive', () => {
    const res = scoreSgRanking(DEFAULT_RANKING_PROFILE, 4);
    const sumFromBreakdown = res.breakdown.reduce((s, item) => s + item.points, 0);
    const maxFromBreakdown = res.breakdown.reduce((s, item) => s + item.max, 0);

    expect(res.total).toBe(sumFromBreakdown);
    expect(res.max).toBe(maxFromBreakdown);
    expect(res.total).toBe(8 + 22 + 4 + 0 + 2 + 0); // 36
    expect(res.nwosgStatus).toBe('strong');
    expect(res.suggestions.length).toBeGreaterThan(0);
  });

  it('classifies low score as below NwOSG benchmark and mid score as competitive', () => {
    const low = scoreSgRanking(
      {
        ...DEFAULT_RANKING_PROFILE,
        sg: {
          ...DEFAULT_RANKING_PROFILE.sg,
          knowledgeScore: 6,
          interviewEstimate: 16,
          foreignLang: 'none',
          drivingLicense: 'none',
        },
      },
      2
    );
    expect(low.total).toBe(24);
    expect(low.nwosgStatus).toBe('below');

    const mid = scoreSgRanking(
      {
        ...DEFAULT_RANKING_PROFILE,
        sg: {
          ...DEFAULT_RANKING_PROFILE.sg,
          knowledgeScore: 6,
          interviewEstimate: 18,
          foreignLang: 'none',
          drivingLicense: 'none',
        },
      },
      3
    );
    expect(mid.total).toBe(27);
    expect(mid.nwosgStatus).toBe('competitive');
  });

  it('clamps out-of-range inputs safely and awards all SG bonus points', () => {
    const res = scoreSgRanking(
      {
        ...DEFAULT_RANKING_PROFILE,
        sg: {
          knowledgeScore: 99,
          education: 'wyzsze_kierunkowe',
          foreignLang: 'b2_plus',
          drivingLicense: 'c_d',
          rescueOrFirstAid: true,
          instructorOrSport: true,
          militaryOrWot: true,
          interviewEstimate: 45,
        },
      },
      12
    );
    expect(res.total).toBe(10 + 30 + 6 + 3 + 5 + 1 + 3 + 2 + 2);
  });
});

describe('scorePolicjaRanking', () => {
  it('computes default Policja score accurately', () => {
    const res = scorePolicjaRanking(DEFAULT_RANKING_PROFILE);
    expect(res.total).toBe(28);
    expect(res.max).toBe(69);
    expect(res.breakdown.reduce((s, i) => s + i.points, 0)).toBe(res.total);
  });

  it('adds confirmed preference points for education, driving license, rescue and instructors', () => {
    const res = scorePolicjaRanking({
      ...DEFAULT_RANKING_PROFILE,
      pol: {
        knowledgeScore: 36,
        education: 'wyzsze_rat_prawo',
        drivingLicense: 'c',
        rescueOrFirstAid: true,
        instructorOrSport: true,
        martialArtsOrShoot: true,
      },
    });
    expect(res.total).toBe(36 + 10 + 5 + 6 + 4 + 4);
  });
});
