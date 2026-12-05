import { Hono } from 'hono';
import { context, redis } from '@devvit/web/server';
import { dailyGame } from '../../shared/game/engine';
import type {
  DailyResponse,
  GameProgress,
  GuessResponse,
} from '../../shared/game/api';

type SavedState = {
  solved: boolean;
  wrongAttempts: number;
};

type GuessPayload = {
  date: string;
  cardIds: string[];
};

const STATE_TTL_SECONDS = 60 * 60 * 24 * 7;

const utcDate = (): string => new Date().toISOString().slice(0, 10);
const stateKey = (date: string, userId: string): string =>
  `passrules:state:${date}:${userId}`;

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

const parseGuessRequest = (value: unknown): GuessPayload | null => {
  if (typeof value !== 'object' || value === null) {
    return null;
  }
  if (!('date' in value) || !('cardIds' in value)) {
    return null;
  }

  const { date, cardIds } = value;
  if (typeof date !== 'string' || !Array.isArray(cardIds)) {
    return null;
  }

  const ids: string[] = [];
  for (const id of cardIds) {
    if (typeof id !== 'string') {
      return null;
    }
    ids.push(id);
  }

  return { date, cardIds: ids };
};

const readProgress = async (
  date: string,
  userId: string,
  activeRuleIds: readonly string[]
): Promise<GameProgress | null> => {
  const saved = parseSavedState(await redis.get(stateKey(date, userId)));
  if (!saved) {
    return null;
  }

  return {
    solved: saved.solved,
    wrongAttempts: saved.wrongAttempts,
    activeRuleIds: saved.solved ? [...activeRuleIds] : [],
  };
};

export const game = new Hono();

game.get('/daily', async (c) => {
  const date = utcDate();
  const puzzle = dailyGame(date);
  const userId = context.userId;
  const progress = userId
    ? await readProgress(date, userId, puzzle.activeRuleIds)
    : null;

  const response: DailyResponse = {
    date,
    ruleCount: puzzle.ruleCount,
    pass: puzzle.pass,
    fail: puzzle.fail,
    cards: puzzle.cards,
    progress,
  };

  return c.json<DailyResponse>(response);
});

game.post('/guess', async (c) => {
  const payload = parseGuessRequest(await c.req.json());
  if (!payload) {
    return c.json({ error: 'Invalid request body' }, 400);
  }

  const today = utcDate();
  if (payload.date !== today) {
    return c.json({ error: 'The daily puzzle has changed. Reload.' }, 409);
  }

  const puzzle = dailyGame(today);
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

  if (userId) {
    const key = stateKey(today, userId);
    const saved = parseSavedState(await redis.get(key));

    if (saved?.solved) {
      const response: GuessResponse = {
        correctCount: puzzle.ruleCount,
        solved: true,
        activeRuleIds: [...puzzle.activeRuleIds],
      };
      return c.json<GuessResponse>(response);
    }

    const next: SavedState = {
      solved,
      wrongAttempts: (saved?.wrongAttempts ?? 0) + (solved ? 0 : 1),
    };
    await redis.set(key, JSON.stringify(next));
    await redis.expire(key, STATE_TTL_SECONDS);
  }

  const response: GuessResponse = {
    correctCount,
    solved,
    activeRuleIds: solved ? [...puzzle.activeRuleIds] : [],
  };

  return c.json<GuessResponse>(response);
});
