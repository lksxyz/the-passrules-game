import { assert, property, string } from 'fast-check';
import { describe, expect, it } from 'vitest';
import { checkPassword, rulesFor, type Rule } from './index';
import { dateArbitrary } from './test-helpers';

const rules: Rule[] = [
  {
    id: 'min-length-6',
    description: 'At least 6 characters',
    test: (password) => password.length >= 6,
  },
  {
    id: 'has-digit',
    description: 'Contains a digit',
    test: (password) => /[0-9]/.test(password),
  },
];

describe('checkPassword', () => {
  it('accepts a password that satisfies every rule', () => {
    expect(checkPassword('kucing7', rules)).toEqual({
      passed: true,
      failedRuleIds: [],
    });
  });

  it('reports the single violated rule', () => {
    expect(checkPassword('kucing', rules)).toEqual({
      passed: false,
      failedRuleIds: ['has-digit'],
    });
  });

  it('reports violated rules in rule order', () => {
    expect(checkPassword('abc', rules)).toEqual({
      passed: false,
      failedRuleIds: ['min-length-6', 'has-digit'],
    });
  });

  it('is consistent for any password and empty failures mean passed', () => {
    assert(
      property(dateArbitrary, string(), (date, password) => {
        const dailyRules = rulesFor(date);
        const first = checkPassword(password, dailyRules);
        const second = checkPassword(password, dailyRules);

        expect(first).toEqual(second);
        expect(first.passed).toBe(first.failedRuleIds.length === 0);
        expect(new Set(first.failedRuleIds).size).toBe(
          first.failedRuleIds.length
        );
        expect(first.failedRuleIds).toEqual(
          dailyRules
            .filter((rule) => !rule.test(password))
            .map((rule) => rule.id)
        );
      }),
      { numRuns: 200 }
    );
  });
});
