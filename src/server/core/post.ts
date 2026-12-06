import { redis, reddit } from '@devvit/web/server';

const POST_TITLE = 'Passrules — Daily Password Puzzle';
const POST_TTL_SECONDS = 60 * 60 * 24 * 7;
const LOCK_TTL_SECONDS = 60 * 5;

export type DailyPost = {
  id: string;
  created: boolean;
};

const postKey = (date: string): string => `passrules:daily-post:${date}`;

const lockKey = (date: string): string => `passrules:daily-post:${date}:lock`;

const dailyPostTitle = (date: string): string => `${POST_TITLE} — ${date}`;

const createPost = async (date: string) =>
  reddit.submitCustomPost({
    title: dailyPostTitle(date),
    postData: { date },
  });

export const ensureDailyPost = async (date: string): Promise<DailyPost> => {
  const existing = await redis.get(postKey(date));
  if (existing) {
    return { id: existing, created: false };
  }

  const claimed = await redis.set(lockKey(date), '1', {
    nx: true,
    expiration: new Date(Date.now() + LOCK_TTL_SECONDS * 1000),
  });
  if (claimed !== 'OK') {
    const raced = await redis.get(postKey(date));
    if (raced) {
      return { id: raced, created: false };
    }
    throw new Error(`Daily post for ${date} is already being created`);
  }

  try {
    const post = await createPost(date);
    await redis.set(postKey(date), post.id, {
      expiration: new Date(Date.now() + POST_TTL_SECONDS * 1000),
    });
    return { id: post.id, created: true };
  } finally {
    await redis.del(lockKey(date));
  }
};
