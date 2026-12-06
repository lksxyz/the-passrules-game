export type Rule = {
  id: string;
  description: string;
  test(password: string): boolean;
};

export type CheckResult = {
  passed: boolean;
  failedRuleIds: string[];
};

export type DailySamples = {
  pass: string[];
  fail: string[];
};

export type DailyCard = {
  id: string;
  description: string;
};

export type Difficulty = 'easy' | 'medium' | 'hard';

export const DIFFICULTIES: readonly Difficulty[] = ['easy', 'medium', 'hard'];

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};
