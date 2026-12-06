import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { context, redis } from '@devvit/web/server';
import { ensureDailyPost } from '../core/post';
import { stateKey, statsKey, utcDate } from '../core/state';
import { DIFFICULTIES } from '../../shared/game/types';

export const menu = new Hono();

menu.post('/post-create', async (c) => {
  try {
    const post = await ensureDailyPost(utcDate());

    return c.json<UiResponse>(
      {
        navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}`,
      },
      200
    );
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    return c.json<UiResponse>(
      {
        showToast: 'Failed to create post',
      },
      400
    );
  }
});

menu.post('/reset-demo', async (c) => {
  const userId = context.userId;
  if (!userId) {
    return c.json<UiResponse>(
      { showToast: 'Log in to reset your progress' },
      400
    );
  }

  const date = utcDate();
  for (const difficulty of DIFFICULTIES) {
    await redis.del(stateKey(date, userId, difficulty));
    await redis.del(statsKey(userId, difficulty));
  }

  return c.json<UiResponse>(
    { showToast: 'Demo progress reset. Reload the post.' },
    200
  );
});
