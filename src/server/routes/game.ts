import { Hono } from 'hono';
import { context, redis } from '@devvit/web/server';
import { dailyGame } from '../../shared/game/engine';
import { advanceStats, type GameStats } from '../../shared/game/stats';
import { DIFFICULTIES } from '../../shared/game/types';
import type {
  DailyChallenge,
  DailyResponse,
  Difficulty,
  GameProgress,
  GuessResponse,
} from '../../shared/game/api';
import { postDate, stateKey, statsKey, utcDate } from '../core/state';

type SavedState = {
  solved: boolean;
  wrongAttempts: number;
};

type GuessPayload = {
  date: string;
  difficulty: Difficulty;
  cardIds: string[];
};

const STATE_TTL_SECONDS = 60 * 60 * 24 * 7;

const parseSavedState = (raw: string | null | undefined): SavedState | null => {
  if (!raw) {
    return null;
  }

  try {
    const value: unknown = JSON.parse(raw);
    if (
      typeof value === 'object' &&
      value !== null &&
      'solved' in value &&
      'wrongAttempts' in value &&
      typeof value.solved === 'boolean' &&
      typeof value.wrongAttempts === 'number'
    ) {
      return { solved: value.solved, wrongAttempts: value.wrongAttempts };
    }
  } catch {
    return null;
  }

  return null;
};

const parseStats = (raw: string | null | undefined): GameStats | null => {
  if (!raw) {
    return null;
  }

  try {
    const value: unknown = JSON.parse(raw);
    if (
      typeof value === 'object' &&
      value !== null &&
      'currentStreak' in value &&
      'maxStreak' in value &&
      'solvedCount' in value &&
      'lastSolvedDate' in value &&
      typeof value.currentStreak === 'number' &&
      typeof value.maxStreak === 'number' &&
      typeof value.solvedCount === 'number' &&
      typeof value.lastSolvedDate === 'string'
    ) {
      return {
        currentStreak: value.currentStreak,
        maxStreak: value.maxStreak,
        solvedCount: value.solvedCount,
        lastSolvedDate: value.lastSolvedDate,
      };
    }
  } catch {
    return null;
  }

  return null;
};

const parseDifficulty = (value: unknown): Difficulty | null => {
  if (value === 'easy' || value === 'medium' || value === 'hard') {
    return value;
  }
  return null;
};

const parseGuessRequest = (value: unknown): GuessPayload | null => {
  if (typeof value !== 'object' || value === null) {
    return null;
  }
  if (!('date' in value) || !('difficulty' in value) || !('cardIds' in value)) {
    return null;
  }

  const { date, difficulty, cardIds } = value;
  const parsedDifficulty = parseDifficulty(difficulty);
  if (
    typeof date !== 'string' ||
    !parsedDifficulty ||
    !Array.isArray(cardIds)
  ) {
    return null;
  }

  const ids: string[] = [];
  for (const id of cardIds) {
    if (typeof id !== 'string') {
      return null;
    }
    ids.push(id);
  }

  return { date, difficulty: parsedDifficulty, cardIds: ids };
};

const readProgress = async (
  date: string,
  userId: string,
  difficulty: Difficulty,
  activeRuleIds: readonly string[]
): Promise<GameProgress | null> => {
  const saved = parseSavedState(
    await redis.get(stateKey(date, userId, difficulty))
  );
  if (!saved) {
    return null;
  }

  return {
    solved: saved.solved,
    wrongAttempts: saved.wrongAttempts,
    activeRuleIds: saved.solved ? [...activeRuleIds] : [],
  };
};

const readStats = async (
  userId: string,
  difficulty: Difficulty
): Promise<GameStats | null> =>
  parseStats(await redis.get(statsKey(userId, difficulty)));

const writeStats = async (
  userId: string,
  difficulty: Difficulty,
  stats: GameStats
): Promise<void> => {
  await redis.set(statsKey(userId, difficulty), JSON.stringify(stats));
};

const buildChallenge = async (
  date: string,
  userId: string,
  difficulty: Difficulty
): Promise<DailyChallenge> => {
  const puzzle = dailyGame(date, difficulty);
  const progress = await readProgress(
    date,
    userId,
    difficulty,
    puzzle.activeRuleIds
  );

  let stats = await readStats(userId, difficulty);
  if (date === utcDate() && progress?.solved && !stats) {
    stats = advanceStats(null, date);
    await writeStats(userId, difficulty, stats);
  }

  return {
    difficulty,
    ruleCount: puzzle.ruleCount,
    pass: puzzle.pass,
    fail: puzzle.fail,
    cards: puzzle.cards,
    progress,
    stats,
  };
};

export const game = new Hono();

game.get('/daily', async (c) => {
  const date = postDate();
  const archived = date !== utcDate();
  const userId = context.userId;

  const challenges = userId
    ? await Promise.all(
        DIFFICULTIES.map((difficulty) =>
          buildChallenge(date, userId, difficulty)
        )
      )
    : DIFFICULTIES.map((difficulty) => {
        const puzzle = dailyGame(date, difficulty);
        return {
          difficulty,
          ruleCount: puzzle.ruleCount,
          pass: puzzle.pass,
          fail: puzzle.fail,
          cards: puzzle.cards,
          progress: null,
          stats: null,
        } satisfies DailyChallenge;
      });

  const response: DailyResponse = { date, archived, challenges };
  return c.json<DailyResponse>(response);
});

game.post('/guess', async (c) => {
  const payload = parseGuessRequest(await c.req.json());
  if (!payload) {
    return c.json({ error: 'Invalid request body' }, 400);
  }

  const date = postDate();
  if (payload.date !== date) {
    return c.json({ error: 'The puzzle has changed. Reload.' }, 409);
  }
  const current = date === utcDate();

  const puzzle = dailyGame(date, payload.difficulty);
  const cardIds = new Set(puzzle.cards.map((card) => card.id));
  const uniqueIds = new Set(payload.cardIds);
  if (
    payload.cardIds.length !== puzzle.ruleCount ||
    uniqueIds.size !== payload.cardIds.length ||
    payload.cardIds.some((id) => !cardIds.has(id))
  ) {
    return c.json({ error: 'Invalid card selection' }, 400);
  }

  const activeIds = new Set(puzzle.activeRuleIds);
  const correctCount = payload.cardIds.filter((id) => activeIds.has(id)).length;
  const solved = correctCount === puzzle.ruleCount;
  const userId = context.userId;
  let stats: GameStats | null = null;

  if (userId) {
    const key = stateKey(date, userId, payload.difficulty);
    const saved = parseSavedState(await redis.get(key));
    stats = await readStats(userId, payload.difficulty);

    if (saved?.solved) {
      if (current && !stats) {
        stats = advanceStats(null, date);
        await writeStats(userId, payload.difficulty, stats);
      }

      const response: GuessResponse = {
        difficulty: payload.difficulty,
        correctCount: puzzle.ruleCount,
        solved: true,
        activeRuleIds: [...puzzle.activeRuleIds],
        stats,
      };
      return c.json<GuessResponse>(response);
    }

    if (current && solved) {
      stats = advanceStats(stats, date);
      await writeStats(userId, payload.difficulty, stats);
    }

    const next: SavedState = {
      solved,
      wrongAttempts: (saved?.wrongAttempts ?? 0) + (solved ? 0 : 1),
    };
    await redis.set(key, JSON.stringify(next));
    await redis.expire(key, STATE_TTL_SECONDS);
  }

  const response: GuessResponse = {
    difficulty: payload.difficulty,
    correctCount,
    solved,
    activeRuleIds: solved ? [...puzzle.activeRuleIds] : [],
    stats,
  };

  return c.json<GuessResponse>(response);
});
