export const utcDate = (): string => new Date().toISOString().slice(0, 10);
export const stateKey = (date: string, userId: string): string =>
  `passrules:state:${date}:${userId}`;
export const statsKey = (userId: string): string => `passrules:stats:${userId}`;
