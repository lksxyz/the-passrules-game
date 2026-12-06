import type { Difficulty } from '../../shared/game/types';

export const utcDate = (): string => new Date().toISOString().slice(0, 10);

export const stateKey = (
  date: string,
  userId: string,
  difficulty: Difficulty
): string => `passrules:state:${date}:${difficulty}:${userId}`;

export const statsKey = (userId: string, difficulty: Difficulty): string =>
  `passrules:stats:${difficulty}:${userId}`;
