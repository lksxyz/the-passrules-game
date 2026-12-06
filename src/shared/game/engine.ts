import { CANDIDATES } from './candidates';
import {
  createDecoyCandidates,
  createGuaranteedDecoys,
  createPresetRules,
  createRuleSet,
} from './catalog';
import { createRng, shuffle } from './random';
import type {
  CheckResult,
  DailyCard,
  DailySamples,
  Difficulty,
  Rule,
} from './types';

const MIN_SAMPLES = 5;
const DECOY_COUNT = 4;
const MAX_SELECTION_ATTEMPTS = 64;
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const MONTH_LENGTHS: readonly number[] = [
  31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31,
];

export type DailyGame = {
  date: string;
  difficulty: Difficulty;
  ruleCount: number;
  pass: string[];
  fail: string[];
  cards: DailyCard[];
  activeRuleIds: string[];
  decoyRules: Rule[];
};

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

const selectRules = (date: string, difficulty: Difficulty): Rule[] => {
  const rng = createRng(`${date}:${difficulty}:rules`);

  for (let attempt = 0; attempt < MAX_SELECTION_ATTEMPTS; attempt += 1) {
    const rules = createRuleSet(rng, difficulty);
    if (isFeasible(rules)) {
      return rules;
    }
  }

  return createPresetRules(difficulty);
};

const selectSamples = (
  date: string,
  difficulty: Difficulty,
  rules: readonly Rule[]
): DailySamples => {
  const { passing, failing } = partitionCandidates(rules);
  const rng = createRng(`${date}:${difficulty}:samples`);
  const pass = shuffle(passing, rng).slice(0, MIN_SAMPLES);
  const shuffledFailing = shuffle(failing, rng);
  const covered = new Set<string>();
  const fail: string[] = [];

  for (const password of shuffledFailing) {
    if (fail.length === MIN_SAMPLES) {
      break;
    }

    const coversUncoveredRule = rules.some(
      (rule) => !covered.has(rule.id) && !rule.test(password)
    );

    if (coversUncoveredRule) {
      fail.push(password);
      for (const rule of rules) {
        if (!rule.test(password)) {
          covered.add(rule.id);
        }
      }
    }
  }

  for (const password of shuffledFailing) {
    if (fail.length === MIN_SAMPLES) {
      break;
    }
    if (!fail.includes(password)) {
      fail.push(password);
    }
  }

  return { pass, fail };
};

const buildCards = (
  date: string,
  difficulty: Difficulty,
  rules: readonly Rule[],
  passingSamples: readonly string[]
): { cards: DailyCard[]; decoyRules: Rule[] } => {
  const rng = createRng(`${date}:${difficulty}:cards`);
  const seen = new Set(rules.map((rule) => rule.id));
  const decoyRules: Rule[] = [];

  const consider = (candidate: Rule): void => {
    if (decoyRules.length === DECOY_COUNT) {
      return;
    }
    if (seen.has(candidate.id)) {
      return;
    }
    if (!passingSamples.some((password) => !candidate.test(password))) {
      return;
    }
    seen.add(candidate.id);
    decoyRules.push(candidate);
  };

  for (const candidate of createDecoyCandidates(rng)) {
    consider(candidate);
  }
  for (const candidate of createGuaranteedDecoys(passingSamples)) {
    consider(candidate);
  }

  const cards = shuffle(
    [...rules, ...decoyRules],
    createRng(`${date}:${difficulty}:card-order`)
  ).map((rule) => ({ id: rule.id, description: rule.description }));

  return { cards, decoyRules };
};

export const dailyGame = (
  date: string,
  difficulty: Difficulty = 'medium'
): DailyGame => {
  assertValidDate(date);
  const rules = selectRules(date, difficulty);
  const samples = selectSamples(date, difficulty, rules);
  const { cards, decoyRules } = buildCards(
    date,
    difficulty,
    rules,
    samples.pass
  );

  return {
    date,
    difficulty,
    ruleCount: rules.length,
    pass: samples.pass,
    fail: samples.fail,
    cards,
    activeRuleIds: rules.map((rule) => rule.id),
    decoyRules,
  };
};

export const rulesFor = (
  date: string,
  difficulty: Difficulty = 'medium'
): Rule[] => {
  assertValidDate(date);
  return selectRules(date, difficulty);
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

export const dailySamples = (
  date: string,
  difficulty: Difficulty = 'medium'
): DailySamples => {
  assertValidDate(date);
  return selectSamples(date, difficulty, selectRules(date, difficulty));
};
