import { Hono } from 'hono';
import type { TaskResponse } from '@devvit/web/server';
import { ensureDailyPost } from '../core/post';
import { utcDate } from '../core/state';

export const schedulerRoutes = new Hono();

schedulerRoutes.post('/daily-post', async (c) => {
  const date = utcDate();

  try {
    const post = await ensureDailyPost(date);
    console.log(
      `Daily post ${post.id} for ${date} (${post.created ? 'created' : 'reused'})`
    );
    return c.json<TaskResponse>({ status: 'ok' }, 200);
  } catch (error) {
    console.error(`Failed to create the daily post for ${date}: ${error}`);
    return c.json<TaskResponse>({ status: 'error' }, 500);
  }
});
