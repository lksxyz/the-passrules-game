import type { DailyCard } from './types';

export type { DailyCard } from './types';

export type GameProgress = {
  solved: boolean;
  wrongAttempts: number;
  activeRuleIds: string[];
};

export type DailyResponse = {
  date: string;
  ruleCount: number;
  pass: string[];
  fail: string[];
  cards: DailyCard[];
  progress: GameProgress | null;
};

export type GuessRequest = {
  date: string;
  cardIds: string[];
};

export type GuessResponse = {
  correctCount: number;
  solved: boolean;
  activeRuleIds: string[];
};
