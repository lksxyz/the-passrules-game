import { describe, expect, it } from 'vitest';
import { advanceStats, type GameStats } from './stats';

const base: GameStats = {
  currentStreak: 3,
  maxStreak: 5,
  solvedCount: 10,
  lastSolvedDate: '2026-12-05',
};

describe('advanceStats', () => {
  it('starts a new player at one', () => {
    expect(advanceStats(null, '2026-12-05')).toEqual({
      currentStreak: 1,
      maxStreak: 1,
      solvedCount: 1,
      lastSolvedDate: '2026-12-05',
    });
  });

  it('extends a streak on the next UTC day', () => {
    expect(advanceStats(base, '2026-12-06')).toEqual({
      currentStreak: 4,
      maxStreak: 5,
      solvedCount: 11,
      lastSolvedDate: '2026-12-06',
    });
  });

  it('resets after a missed day', () => {
    expect(advanceStats(base, '2026-12-07')).toEqual({
      currentStreak: 1,
      maxStreak: 5,
      solvedCount: 11,
      lastSolvedDate: '2026-12-07',
    });
  });

  it('is idempotent for the same date', () => {
    expect(advanceStats(base, '2026-12-05')).toBe(base);
  });

  it('handles month and year boundaries', () => {
    expect(
      advanceStats(
        {
          currentStreak: 1,
          maxStreak: 1,
          solvedCount: 1,
          lastSolvedDate: '2026-01-31',
        },
        '2026-02-01'
      ).currentStreak
    ).toBe(2);
    expect(
      advanceStats(
        {
          currentStreak: 1,
          maxStreak: 1,
          solvedCount: 1,
          lastSolvedDate: '2026-12-31',
        },
        '2027-01-01'
      ).currentStreak
    ).toBe(2);
  });

  it('updates the best streak when the current one passes it', () => {
    expect(
      advanceStats(
        {
          currentStreak: 5,
          maxStreak: 5,
          solvedCount: 20,
          lastSolvedDate: '2026-12-05',
        },
        '2026-12-06'
      ).maxStreak
    ).toBe(6);
  });
});
