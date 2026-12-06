import { assert, property } from 'fast-check';
import { describe, expect, it } from 'vitest';
import { checkPassword, dailySamples, rulesFor } from './index';
import { dateArbitrary } from './test-helpers';

describe('dailySamples', () => {
  it('returns exactly five passing and five failing passwords', () => {
    assert(
      property(dateArbitrary, (date) => {
        const { pass, fail } = dailySamples(date);

        expect(pass).toHaveLength(5);
        expect(fail).toHaveLength(5);
        expect(new Set([...pass, ...fail]).size).toBe(10);
      }),
      { numRuns: 200 }
    );
  });

  it('shows a failing witness for every active rule', () => {
    assert(
      property(dateArbitrary, (date) => {
        const rules = rulesFor(date);
        const { fail } = dailySamples(date);

        for (const rule of rules) {
          expect(fail.some((password) => !rule.test(password))).toBe(true);
        }
      }),
      { numRuns: 200 }
    );
  });

  it('labels every sample correctly against the day rules', () => {
    assert(
      property(dateArbitrary, (date) => {
        const rules = rulesFor(date);
        const { pass, fail } = dailySamples(date);

        for (const password of pass) {
          expect(checkPassword(password, rules)).toEqual({
            passed: true,
            failedRuleIds: [],
          });
        }

        for (const password of fail) {
          const result = checkPassword(password, rules);
          expect(result.passed).toBe(false);
          expect(result.failedRuleIds.length).toBeGreaterThan(0);
        }
      }),
      { numRuns: 200 }
    );
  });
});
