import type { Rng } from './random';
import { nextInt, pickOne, shuffle } from './random';
import type { Difficulty, Rule } from './types';

type Tier = 'easy' | 'medium' | 'hard';

type RuleTemplate = {
  tier: Tier;
  build: (rng: Rng) => Rule;
};

const SYMBOLS = '!@#$%^&*';
const COMMON_WORDS: readonly string[] = [
  'password',
  'qwerty',
  'admin',
  '123456',
];

const countSymbols = (password: string): number => {
  let count = 0;
  for (const character of password) {
    if (SYMBOLS.includes(character)) {
      count += 1;
    }
  }
  return count;
};

const hasConsecutiveRepeat = (password: string): boolean => {
  for (let index = 1; index < password.length; index += 1) {
    if (password[index] === password[index - 1]) {
      return true;
    }
  }
  return false;
};

const characterClassCount = (password: string): number =>
  Number(/[a-z]/.test(password)) +
  Number(/[A-Z]/.test(password)) +
  Number(/[0-9]/.test(password)) +
  Number(countSymbols(password) > 0);

const minLength = (length: number): Rule => ({
  id: `min-length-${length}`,
  description: `At least ${length} characters`,
  test: (password) => password.length >= length,
});

const hasLowercase = (): Rule => ({
  id: 'has-lowercase',
  description: 'Contains lowercase letters',
  test: (password) => /[a-z]/.test(password),
});

const noSpaces = (): Rule => ({
  id: 'no-spaces',
  description: 'No spaces',
  test: (password) => !password.includes(' '),
});

const startsWithLetter = (): Rule => ({
  id: 'starts-with-letter',
  description: 'Starts with a letter',
  test: (password) => /^[A-Za-z]/.test(password),
});

const hasUppercase = (): Rule => ({
  id: 'has-uppercase',
  description: 'Contains uppercase letters',
  test: (password) => /[A-Z]/.test(password),
});

const hasDigit = (): Rule => ({
  id: 'has-digit',
  description: 'Contains a digit',
  test: (password) => /[0-9]/.test(password),
});

const minDigits = (count: number): Rule => ({
  id: `min-digits-${count}`,
  description: `At least ${count} digits`,
  test: (password) => (password.match(/[0-9]/g)?.length ?? 0) >= count,
});

const maxLength = (length: number): Rule => ({
  id: `max-length-${length}`,
  description: `At most ${length} characters`,
  test: (password) => password.length <= length,
});

const noConsecutiveRepeats = (): Rule => ({
  id: 'no-consecutive-repeats',
  description: 'No consecutive repeated characters',
  test: (password) => !hasConsecutiveRepeat(password),
});

const hasSymbol = (): Rule => ({
  id: 'has-symbol',
  description: 'Contains a symbol (!@#$%^&*)',
  test: (password) => countSymbols(password) > 0,
});

const minSymbols = (count: number): Rule => ({
  id: `min-symbols-${count}`,
  description: `At least ${count} symbols`,
  test: (password) => countSymbols(password) >= count,
});

const noCommonWord = (word: string): Rule => ({
  id: `no-common-word-${word}`,
  description: `Does not contain "${word}"`,
  test: (password) => !password.toLowerCase().includes(word),
});

const endsWithDigit = (): Rule => ({
  id: 'ends-with-digit',
  description: 'Ends with a digit',
  test: (password) => /[0-9]$/.test(password),
});

const minCharacterClasses = (count: number): Rule => ({
  id: `min-character-classes-${count}`,
  description: `Contains at least ${count} character types`,
  test: (password) => characterClassCount(password) >= count,
});

const TEMPLATES: readonly RuleTemplate[] = [
  { tier: 'easy', build: (rng) => minLength(8 + nextInt(rng, 2)) },
  { tier: 'easy', build: () => hasLowercase() },
  { tier: 'easy', build: () => noSpaces() },
  { tier: 'easy', build: () => startsWithLetter() },
  { tier: 'medium', build: () => hasUppercase() },
  { tier: 'medium', build: () => hasDigit() },
  { tier: 'medium', build: (rng) => minDigits(2 + nextInt(rng, 2)) },
  { tier: 'medium', build: (rng) => maxLength(16 + nextInt(rng, 3)) },
  { tier: 'medium', build: () => noConsecutiveRepeats() },
  { tier: 'hard', build: () => hasSymbol() },
  { tier: 'hard', build: () => minSymbols(2) },
  { tier: 'hard', build: (rng) => noCommonWord(pickOne(COMMON_WORDS, rng)) },
  { tier: 'hard', build: () => endsWithDigit() },
  { tier: 'hard', build: () => minCharacterClasses(3) },
];

const EASY_TEMPLATES = TEMPLATES.filter((template) => template.tier === 'easy');
const MEDIUM_TEMPLATES = TEMPLATES.filter(
  (template) => template.tier === 'medium'
);
const HARD_TEMPLATES = TEMPLATES.filter((template) => template.tier === 'hard');

const COMPOSITIONS: Record<
  Difficulty,
  { easy: number; medium: number; hard: number }
> = {
  easy: { easy: 2, medium: 1, hard: 0 },
  medium: { easy: 1, medium: 2, hard: 1 },
  hard: { easy: 1, medium: 1, hard: 3 },
};

export const createRuleSet = (rng: Rng, difficulty: Difficulty): Rule[] => {
  const composition = COMPOSITIONS[difficulty];
  const chosen: RuleTemplate[] = [
    ...shuffle(EASY_TEMPLATES, rng).slice(0, composition.easy),
    ...shuffle(MEDIUM_TEMPLATES, rng).slice(0, composition.medium),
    ...shuffle(HARD_TEMPLATES, rng).slice(0, composition.hard),
  ];

  return shuffle(chosen, rng).map((template) => template.build(rng));
};

export const createPresetRules = (difficulty: Difficulty): Rule[] => {
  switch (difficulty) {
    case 'easy':
      return [minLength(8), hasLowercase(), hasUppercase()];
    case 'medium':
      return [minLength(8), hasUppercase(), hasDigit(), hasSymbol()];
    case 'hard':
      return [
        minLength(8),
        hasUppercase(),
        hasSymbol(),
        minSymbols(2),
        endsWithDigit(),
      ];
  }
};

export const createDecoyCandidates = (rng: Rng): Rule[] => {
  const candidates = TEMPLATES.map((template) => template.build(rng));
  candidates.push(
    minLength(8),
    minLength(9),
    minLength(10),
    minLength(12),
    maxLength(6),
    maxLength(8),
    maxLength(10),
    maxLength(14),
    minDigits(1),
    minDigits(2),
    minDigits(3),
    minDigits(4),
    minSymbols(1),
    minSymbols(3),
    minCharacterClasses(2)
  );
  return candidates;
};

export const createGuaranteedDecoys = (
  passingSamples: readonly string[]
): Rule[] => {
  const lengths = passingSamples.map((password) => password.length);
  const longest = Math.max(...lengths);
  const shortest = Math.min(...lengths);
  const maxDigits = Math.max(
    ...passingSamples.map((password) => (password.match(/[0-9]/g) ?? []).length)
  );
  const maxSymbols = Math.max(...passingSamples.map(countSymbols));

  return [
    minLength(longest + 1),
    maxLength(Math.max(0, shortest - 1)),
    minDigits(maxDigits + 1),
    minSymbols(maxSymbols + 1),
    minCharacterClasses(5),
  ];
};
