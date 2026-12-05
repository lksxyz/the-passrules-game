import './index.css';

import { context, requestExpandedMode } from '@devvit/web/client';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

export const Splash = () => {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white px-6 text-center dark:bg-gray-900">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
        The Passrules Game
      </h1>
      <p className="max-w-md text-base text-gray-600 dark:text-gray-300">
        Hey {context.username ?? 'user'} — ready to play?
      </p>
      <button
        className="rounded-full bg-[#d93900] px-6 py-2.5 font-medium text-white transition-colors hover:bg-[#c23300] dark:bg-orange-600 dark:hover:bg-orange-700"
        onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
      >
        Play
      </button>
    </main>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
