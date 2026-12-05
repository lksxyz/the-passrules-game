import { CANDIDATES } from './candidates';
import { createPresetRules, createRuleSet } from './catalog';
import { createRng, nextInt, shuffle } from './random';
import type { CheckResult, DailySamples, Rule } from './types';

const MIN_SAMPLES = 5;
const MAX_SELECTION_ATTEMPTS = 64;
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const MONTH_LENGTHS: readonly number[] = [
  31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31,
];

const assertValidDate = (date: string): void => {
  const match = DATE_PATTERN.exec(date);
  if (!match) {
    throw new RangeError(
      `Invalid date "${date}": expected a real YYYY-MM-DD calendar date`
    );
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const monthLength =
    month === 2 && year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
      ? 29
      : MONTH_LENGTHS[month - 1];

  if (
    year < 1 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    !monthLength ||
    day > monthLength
  ) {
    throw new RangeError(
      `Invalid date "${date}": expected a real YYYY-MM-DD calendar date`
    );
  }
};

const partitionCandidates = (
  rules: readonly Rule[]
): { passing: string[]; failing: string[] } => {
  const passing: string[] = [];
  const failing: string[] = [];

  for (const password of CANDIDATES) {
    if (rules.every((rule) => rule.test(password))) {
      passing.push(password);
    } else {
      failing.push(password);
    }
  }

  return { passing, failing };
};

const isFeasible = (rules: readonly Rule[]): boolean => {
  const { passing, failing } = partitionCandidates(rules);

  if (passing.length < MIN_SAMPLES || failing.length < MIN_SAMPLES) {
    return false;
  }

  return rules.every((rule) =>
    CANDIDATES.some((password) => !rule.test(password))
  );
};

export const rulesFor = (date: string): Rule[] => {
  assertValidDate(date);

  const rng = createRng(`${date}:rules`);
  const count = 3 + nextInt(rng, 3);

  for (let attempt = 0; attempt < MAX_SELECTION_ATTEMPTS; attempt += 1) {
    const rules = createRuleSet(rng, count);
    if (isFeasible(rules)) {
      return rules;
    }
  }

  return createPresetRules();
};

export const checkPassword = (
  password: string,
  rules: readonly Rule[]
): CheckResult => {
  const failedRuleIds: string[] = [];

  for (const rule of rules) {
    if (!rule.test(password) && !failedRuleIds.includes(rule.id)) {
      failedRuleIds.push(rule.id);
    }
  }

  return { passed: failedRuleIds.length === 0, failedRuleIds };
};

export const dailySamples = (date: string): DailySamples => {
  const rules = rulesFor(date);
  const { passing, failing } = partitionCandidates(rules);
  const rng = createRng(`${date}:samples`);

  return {
    pass: shuffle(passing, rng).slice(0, MIN_SAMPLES),
    fail: shuffle(failing, rng).slice(0, MIN_SAMPLES),
  };
};
