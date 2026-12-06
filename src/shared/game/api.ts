import type { DailyCard, Difficulty } from './types';
import type { GameStats } from './stats';

export type { DailyCard, Difficulty } from './types';
export type { GameStats } from './stats';

export type GameProgress = {
  solved: boolean;
  wrongAttempts: number;
  activeRuleIds: string[];
};

export type DailyChallenge = {
  difficulty: Difficulty;
  ruleCount: number;
  pass: string[];
  fail: string[];
  cards: DailyCard[];
  progress: GameProgress | null;
  stats: GameStats | null;
};

export type DailyResponse = {
  date: string;
  archived: boolean;
  challenges: DailyChallenge[];
};

export type GuessRequest = {
  date: string;
  difficulty: Difficulty;
  cardIds: string[];
};

export type GuessResponse = {
  difficulty: Difficulty;
  correctCount: number;
  solved: boolean;
  activeRuleIds: string[];
  stats: GameStats | null;
};
