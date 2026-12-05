export type GameStats = {
  currentStreak: number;
  maxStreak: number;
  solvedCount: number;
  lastSolvedDate: string;
};

const shiftDate = (date: string, days: number): string => {
  const parts = date.split('-');
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  const shifted = new Date(Date.UTC(year, month - 1, day) + days * 86_400_000);
  return shifted.toISOString().slice(0, 10);
};

export const advanceStats = (
  stats: GameStats | null,
  date: string
): GameStats => {
  if (!stats) {
    return {
      currentStreak: 1,
      maxStreak: 1,
      solvedCount: 1,
      lastSolvedDate: date,
    };
  }

  if (stats.lastSolvedDate === date) {
    return stats;
  }

  const currentStreak =
    stats.lastSolvedDate === shiftDate(date, -1) ? stats.currentStreak + 1 : 1;

  return {
    currentStreak,
    maxStreak: Math.max(stats.maxStreak, currentStreak),
    solvedCount: stats.solvedCount + 1,
    lastSolvedDate: date,
  };
};
