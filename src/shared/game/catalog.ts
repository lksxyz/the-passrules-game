import type { Rng } from './random';
import { nextInt, pickOne, shuffle } from './random';
import type { Rule } from './types';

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
  description: `Minimal ${length} karakter`,
  test: (password) => password.length >= length,
});

const hasLowercase = (): Rule => ({
  id: 'has-lowercase',
  description: 'Mengandung huruf kecil',
  test: (password) => /[a-z]/.test(password),
});

const noSpaces = (): Rule => ({
  id: 'no-spaces',
  description: 'Tidak mengandung spasi',
  test: (password) => !password.includes(' '),
});

const startsWithLetter = (): Rule => ({
  id: 'starts-with-letter',
  description: 'Dimulai dengan huruf',
  test: (password) => /^[A-Za-z]/.test(password),
});

const hasUppercase = (): Rule => ({
  id: 'has-uppercase',
  description: 'Mengandung huruf besar',
  test: (password) => /[A-Z]/.test(password),
});

const hasDigit = (): Rule => ({
  id: 'has-digit',
  description: 'Mengandung angka',
  test: (password) => /[0-9]/.test(password),
});

const minDigits = (count: number): Rule => ({
  id: `min-digits-${count}`,
  description: `Mengandung minimal ${count} angka`,
  test: (password) => (password.match(/[0-9]/g)?.length ?? 0) >= count,
});

const maxLength = (length: number): Rule => ({
  id: `max-length-${length}`,
  description: `Maksimal ${length} karakter`,
  test: (password) => password.length <= length,
});

const noConsecutiveRepeats = (): Rule => ({
  id: 'no-consecutive-repeats',
  description: 'Tidak ada karakter yang sama berurutan',
  test: (password) => !hasConsecutiveRepeat(password),
});

const hasSymbol = (): Rule => ({
  id: 'has-symbol',
  description: 'Mengandung simbol (!@#$%^&*)',
  test: (password) => countSymbols(password) > 0,
});

const minSymbols = (count: number): Rule => ({
  id: `min-symbols-${count}`,
  description: `Mengandung minimal ${count} simbol`,
  test: (password) => countSymbols(password) >= count,
});

const noCommonWord = (word: string): Rule => ({
  id: `no-common-word-${word}`,
  description: `Tidak mengandung kata "${word}"`,
  test: (password) => !password.toLowerCase().includes(word),
});

const endsWithDigit = (): Rule => ({
  id: 'ends-with-digit',
  description: 'Berakhir dengan angka',
  test: (password) => /[0-9]$/.test(password),
});

const minCharacterClasses = (count: number): Rule => ({
  id: `min-character-classes-${count}`,
  description: `Mengandung minimal ${count} jenis karakter`,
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

export const createRuleSet = (rng: Rng, count: number): Rule[] => {
  const chosen: RuleTemplate[] = [
    pickOne(EASY_TEMPLATES, rng),
    pickOne(MEDIUM_TEMPLATES, rng),
    pickOne(HARD_TEMPLATES, rng),
  ];
  const remaining = shuffle(
    TEMPLATES.filter((template) => !chosen.includes(template)),
    rng
  ).slice(0, count - 3);
  chosen.push(...remaining);
  return shuffle(chosen, rng).map((template) => template.build(rng));
};

export const createPresetRules = (): Rule[] => [
  minLength(8),
  hasUppercase(),
  hasSymbol(),
];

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
