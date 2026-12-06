import { context } from '@devvit/web/client';
import type {
  DailyResponse,
  Difficulty,
  GameProgress,
  GameStats,
  GuessResponse,
} from '../../shared/game/api';

const MUTED_KEY = 'passrules:muted';
const ONBOARDED_KEY = 'passrules:onboarded';

const stateKey = (date: string, difficulty: Difficulty): string =>
  `passrules:state:${date}:${difficulty}`;
const statsKey = (difficulty: Difficulty): string =>
  `passrules:stats:${difficulty}`;

const parseProgress = (raw: string): GameProgress | null => {
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== 'object' || value === null) {
      return null;
    }
    if (
      !('solved' in value) ||
      !('wrongAttempts' in value) ||
      !('activeRuleIds' in value)
    ) {
      return null;
    }
    if (
      typeof value.solved !== 'boolean' ||
      typeof value.wrongAttempts !== 'number' ||
      !Array.isArray(value.activeRuleIds)
    ) {
      return null;
    }

    const activeRuleIds: string[] = [];
    for (const id of value.activeRuleIds) {
      if (typeof id !== 'string') {
        return null;
      }
      activeRuleIds.push(id);
    }

    return {
      solved: value.solved,
      wrongAttempts: value.wrongAttempts,
      activeRuleIds,
    };
  } catch {
    return null;
  }
};

export const fetchDaily = async (): Promise<DailyResponse> => {
  const response = await fetch('/api/daily', { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Could not load the puzzle (${response.status}).`);
  }

  const data: DailyResponse = await response.json();
  return data;
};

export const submitGuess = async (
  date: string,
  difficulty: Difficulty,
  cardIds: string[]
): Promise<GuessResponse> => {
  const response = await fetch('/api/guess', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ date, difficulty, cardIds }),
  });

  if (!response.ok) {
    let message = `Could not submit the guess (${response.status}).`;
    try {
      const body: { error?: string } = await response.json();
      if (typeof body.error === 'string') {
        message = body.error;
      }
    } catch {
      // Keep the status-based message when the body is not JSON.
    }
    throw new Error(message);
  }

  const data: GuessResponse = await response.json();
  return data;
};

export const isLoggedIn = (): boolean => Boolean(context.userId);

const parseStats = (raw: string): GameStats | null => {
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== 'object' || value === null) {
      return null;
    }
    if (
      !('currentStreak' in value) ||
      !('maxStreak' in value) ||
      !('solvedCount' in value) ||
      !('lastSolvedDate' in value)
    ) {
      return null;
    }
    if (
      typeof value.currentStreak !== 'number' ||
      typeof value.maxStreak !== 'number' ||
      typeof value.solvedCount !== 'number' ||
      typeof value.lastSolvedDate !== 'string'
    ) {
      return null;
    }

    return {
      currentStreak: value.currentStreak,
      maxStreak: value.maxStreak,
      solvedCount: value.solvedCount,
      lastSolvedDate: value.lastSolvedDate,
    };
  } catch {
    return null;
  }
};

export const readLocalProgress = (
  date: string,
  difficulty: Difficulty
): GameProgress | null => {
  try {
    const raw = localStorage.getItem(stateKey(date, difficulty));
    return raw ? parseProgress(raw) : null;
  } catch {
    return null;
  }
};

export const writeLocalProgress = (
  date: string,
  difficulty: Difficulty,
  progress: GameProgress
): void => {
  try {
    localStorage.setItem(stateKey(date, difficulty), JSON.stringify(progress));
  } catch {
    // Storage can be unavailable in restricted iframes.
  }
};

export const readLocalStats = (difficulty: Difficulty): GameStats | null => {
  try {
    const raw = localStorage.getItem(statsKey(difficulty));
    return raw ? parseStats(raw) : null;
  } catch {
    return null;
  }
};

export const writeLocalStats = (
  difficulty: Difficulty,
  stats: GameStats
): void => {
  try {
    localStorage.setItem(statsKey(difficulty), JSON.stringify(stats));
  } catch {
    // Storage can be unavailable in restricted iframes.
  }
};

export const readOnboardingDismissed = (): boolean => {
  try {
    return localStorage.getItem(ONBOARDED_KEY) === '1';
  } catch {
    return false;
  }
};

export const dismissOnboarding = (): void => {
  try {
    localStorage.setItem(ONBOARDED_KEY, '1');
  } catch {
    // Storage can be unavailable in restricted iframes.
  }
};

export const readMuted = (): boolean => {
  try {
    return localStorage.getItem(MUTED_KEY) === '1';
  } catch {
    return false;
  }
};

export const writeMuted = (muted: boolean): void => {
  try {
    localStorage.setItem(MUTED_KEY, muted ? '1' : '0');
  } catch {
    // Storage can be unavailable in restricted iframes.
  }
};
