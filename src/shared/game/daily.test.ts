import { assert, property } from 'fast-check';
import { describe, expect, it } from 'vitest';
import { dailyGame, dailySamples, rulesFor } from './index';
import { dateArbitrary } from './test-helpers';

describe('dailyGame', () => {
  it('returns an identical payload for the same date', () => {
    assert(
      property(dateArbitrary, (date) => {
        const first = dailyGame(date);
        const second = dailyGame(date);

        expect(first.cards).toEqual(second.cards);
        expect(first.activeRuleIds).toEqual(second.activeRuleIds);
        expect(first.pass).toEqual(second.pass);
        expect(first.fail).toEqual(second.fail);
        expect(first.decoyRules.map((rule) => rule.id)).toEqual(
          second.decoyRules.map((rule) => rule.id)
        );
        expect(first.activeRuleIds).toEqual(
          rulesFor(date).map((rule) => rule.id)
        );
        expect(first.pass).toEqual(dailySamples(date).pass);
      }),
      { numRuns: 200 }
    );
  });

  it('adds four decoys that a passing sample disproves', () => {
    assert(
      property(dateArbitrary, (date) => {
        const game = dailyGame(date);
        const activeIds = new Set(game.activeRuleIds);
        const cardIds = new Set(game.cards.map((card) => card.id));

        expect(game.cards).toHaveLength(game.ruleCount + 4);
        expect(cardIds.size).toBe(game.cards.length);
        expect(game.decoyRules).toHaveLength(4);

        for (const id of game.activeRuleIds) {
          expect(cardIds.has(id)).toBe(true);
        }

        for (const decoy of game.decoyRules) {
          expect(activeIds.has(decoy.id)).toBe(false);
          expect(cardIds.has(decoy.id)).toBe(true);
          expect(game.pass.some((password) => !decoy.test(password))).toBe(
            true
          );
        }
      }),
      { numRuns: 200 }
    );
  });
});
