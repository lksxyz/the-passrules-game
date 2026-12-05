import './index.css';

import { context } from '@devvit/web/client';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

export const App = () => {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white px-6 text-center dark:bg-gray-900">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
        The Passrules Game
      </h1>
      <p className="max-w-md text-base text-gray-600 dark:text-gray-300">
        Hey {context.username ?? 'user'} — replace{' '}
        <code className="rounded bg-gray-100 px-1.5 py-0.5 text-sm dark:bg-gray-800">
          src/client/game.tsx
        </code>{' '}
        with your game.
      </p>
    </main>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
