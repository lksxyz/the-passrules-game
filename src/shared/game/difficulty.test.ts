import { assert, property } from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  DIFFICULTIES,
  checkPassword,
  dailyGame,
  dailySamples,
  rulesFor,
  type Difficulty,
} from './index';
import { dateArbitrary } from './test-helpers';

const RULE_COUNTS: Record<Difficulty, number> = {
  easy: 3,
  medium: 4,
  hard: 5,
};

const fingerprint = (rule: { id: string; description: string }) => ({
  id: rule.id,
  description: rule.description,
});

describe('daily difficulties', () => {
  it('provides easy, medium, and hard with fixed rule counts', () => {
    assert(
      property(dateArbitrary, (date) => {
        for (const difficulty of DIFFICULTIES) {
          expect(rulesFor(date, difficulty)).toHaveLength(
            RULE_COUNTS[difficulty]
          );
          expect(dailyGame(date, difficulty).ruleCount).toBe(
            RULE_COUNTS[difficulty]
          );
        }
      }),
      { numRuns: 200 }
    );
  });

  it('is deterministic per difficulty', () => {
    assert(
      property(dateArbitrary, (date) => {
        for (const difficulty of DIFFICULTIES) {
          const first = dailyGame(date, difficulty);
          const second = dailyGame(date, difficulty);

          expect(first.cards).toEqual(second.cards);
          expect(first.activeRuleIds).toEqual(second.activeRuleIds);
          expect(rulesFor(date, difficulty).map(fingerprint)).toEqual(
            rulesFor(date, difficulty).map(fingerprint)
          );
          expect(dailySamples(date, difficulty)).toEqual(
            dailySamples(date, difficulty)
          );
        }
      }),
      { numRuns: 200 }
    );
  });

  it('keeps every sample correct and every rule visibly witnessed', () => {
    assert(
      property(dateArbitrary, (date) => {
        for (const difficulty of DIFFICULTIES) {
          const rules = rulesFor(date, difficulty);
          const { pass, fail } = dailySamples(date, difficulty);

          expect(pass).toHaveLength(5);
          expect(fail).toHaveLength(5);
          expect(new Set([...pass, ...fail]).size).toBe(10);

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

          for (const rule of rules) {
            expect(fail.some((password) => !rule.test(password))).toBe(true);
          }
        }
      }),
      { numRuns: 200 }
    );
  });

  it('adds four fair decoy cards per difficulty', () => {
    assert(
      property(dateArbitrary, (date) => {
        for (const difficulty of DIFFICULTIES) {
          const game = dailyGame(date, difficulty);
          const activeIds = new Set(game.activeRuleIds);
          const cardIds = new Set(game.cards.map((card) => card.id));

          expect(game.cards).toHaveLength(game.ruleCount + 4);
          expect(cardIds.size).toBe(game.cards.length);
          expect(game.decoyRules).toHaveLength(4);

          for (const decoy of game.decoyRules) {
            expect(activeIds.has(decoy.id)).toBe(false);
            expect(cardIds.has(decoy.id)).toBe(true);
            expect(game.pass.some((password) => !decoy.test(password))).toBe(
              true
            );
          }
        }
      }),
      { numRuns: 200 }
    );
  });
});
