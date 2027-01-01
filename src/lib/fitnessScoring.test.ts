import { describe, expect, it } from 'vitest';
import {
  convertSgSumToRecruitmentPoints,
  formatSecondsToMinSec,
  parseMinSecToSeconds,
  scorePolicjaFitness,
  scoreSgFitness,
} from './fitnessScoring';

describe('SG fitness scoring', () => {
  it('scores maximum 30/30 and 6 recruitment points for M under 30', () => {
    const res = scoreSgFitness(
      { pompki: 35, koperta: 25.0, skok: 235, skretosklony: 43, sklon: 3, bieg: 250 },
      'M',
      'under30'
    );
    expect(res.totalGrades).toBe(30);
    expect(res.passed).toBe(true);
    expect(res.recruitmentPoints).toBe(6);
  });

  it('allows one failed trial (0) when total >= 15', () => {
    const res = scoreSgFitness(
      { pompki: 25, koperta: 26.4, skok: 195, skretosklony: 36, sklon: 1, bieg: 350 },
      'M',
      'under30'
    );
    expect(res.trials.bieg.grade).toBe(0);
    expect(res.totalGrades).toBe(15);
    expect(res.passed).toBe(true);
    expect(res.recruitmentPoints).toBe(1);
  });

  it('fails when total sum is below 15', () => {
    const res = scoreSgFitness(
      { pompki: 20, koperta: 26.4, skok: 195, skretosklony: 36, sklon: 1, bieg: 350 },
      'M',
      'under30'
    );
    expect(res.totalGrades).toBe(12);
    expect(res.passed).toBe(false);
    expect(res.recruitmentPoints).toBe(0);
  });

  it('converts SG sums to recruitment points correctly', () => {
    expect(convertSgSumToRecruitmentPoints(15, true)).toBe(1);
    expect(convertSgSumToRecruitmentPoints(18, true)).toBe(2);
    expect(convertSgSumToRecruitmentPoints(21, true)).toBe(3);
    expect(convertSgSumToRecruitmentPoints(24, true)).toBe(4);
    expect(convertSgSumToRecruitmentPoints(27, true)).toBe(5);
    expect(convertSgSumToRecruitmentPoints(30, true)).toBe(6);
  });

  it('formats and parses min:sec strings cleanly', () => {
    expect(formatSecondsToMinSec(250)).toBe('4:10');
    expect(parseMinSecToSeconds('4:25')).toBe(265);
    expect(parseMinSecToSeconds('260')).toBe(260);
    expect(parseMinSecToSeconds('')).toBe('');
  });
});

describe('Policja fitness scoring (Dz.U. 2025 poz. 248)', () => {
  it('passes with all 4 trials meeting minimums and total >= 32', () => {
    const res = scorePolicjaFitness({
      pilka: 4.5,
      brzuszki: 14,
      koperta_pol: 33.0,
      wahadlowy: 19,
    });
    expect(res.passed).toBe(true);
    expect(res.totalPoints).toBe(34);
    expect(res.failedTrialIds).toHaveLength(0);
  });

  it('fails if even a single trial is below minimum despite high total', () => {
    const res = scorePolicjaFitness({
      pilka: 11.0,
      brzuszki: 30,
      koperta_pol: 24.5,
      wahadlowy: 18, // below 19
    });
    expect(res.passed).toBe(false);
    expect(res.failedTrialIds).toEqual(['wahadlowy']);
    expect(res.totalPoints).toBe(45);
  });

  it('scores maximum 60/60', () => {
    const res = scorePolicjaFitness({
      pilka: 10.5,
      brzuszki: 27,
      koperta_pol: 25.0,
      wahadlowy: 24,
    });
    expect(res.totalPoints).toBe(60);
    expect(res.passed).toBe(true);
  });
});
