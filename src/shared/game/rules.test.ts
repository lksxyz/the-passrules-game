import { assert, property } from 'fast-check';
import { describe, expect, it } from 'vitest';
import { CANDIDATES, dailySamples, rulesFor, type Rule } from './index';
import { dateArbitrary } from './test-helpers';

const fingerprint = (rule: Rule) => ({
  id: rule.id,
  description: rule.description,
});

describe('rulesFor', () => {
  it('returns identical rules for the same date', () => {
    assert(
      property(dateArbitrary, (date) => {
        const first = rulesFor(date);
        const second = rulesFor(date);

        expect(first.map(fingerprint)).toEqual(second.map(fingerprint));
        expect(
          first.map((rule) => CANDIDATES.map((password) => rule.test(password)))
        ).toEqual(
          second.map((rule) =>
            CANDIDATES.map((password) => rule.test(password))
          )
        );
        expect(dailySamples(date)).toEqual(dailySamples(date));
      }),
      { numRuns: 200 }
    );
  });

  it('returns three to five distinct, individually feasible rules', () => {
    assert(
      property(dateArbitrary, (date) => {
        const rules = rulesFor(date);

        expect(rules.length).toBeGreaterThanOrEqual(3);
        expect(rules.length).toBeLessThanOrEqual(5);
        expect(new Set(rules.map((rule) => rule.id)).size).toBe(rules.length);

        for (const rule of rules) {
          expect(CANDIDATES.some((password) => rule.test(password))).toBe(true);
          expect(CANDIDATES.some((password) => !rule.test(password))).toBe(
            true
          );
        }
      }),
      { numRuns: 200 }
    );
  });

  it('rejects impossible or malformed dates', () => {
    expect(() => rulesFor('2026-02-30')).toThrow(RangeError);
    expect(() => rulesFor('2026-2-03')).toThrow(RangeError);
    expect(() => rulesFor('2026-13-01')).toThrow(RangeError);
  });
});
