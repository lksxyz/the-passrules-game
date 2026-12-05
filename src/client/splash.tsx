import './index.css';

import { context, requestExpandedMode } from '@devvit/web/client';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

export const Splash = () => {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f2ede2] px-4 py-8 text-[#2b2a26]">
      <section className="panel w-full max-w-md p-8 text-center">
        <img
          src="/assets/kenney/icons/star.png"
          alt=""
          className="mx-auto h-12 w-auto"
        />
        <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8a8170]">
          Daily password puzzle
        </p>
        <h1 className="font-kenney mt-2 text-3xl">Tebak Aturan</h1>
        <p className="mt-3 text-sm leading-6 text-[#5c564a]">
          10 passwords. 5 pass. 5 fail. Find the hidden rules.
        </p>
        <p className="mt-1 text-xs text-[#8a8170]">
          Hey {context.username ?? 'player'}.
        </p>
        <button
          type="button"
          onClick={(event) => {
            void new Audio('/assets/kenney/sounds/click.ogg')
              .play()
              .catch(() => {
                // Audio may be blocked before the first interaction.
              });
            requestExpandedMode(event.nativeEvent, 'game');
          }}
          className="kenney-button kenney-button--blue mt-6 w-full"
        >
          Play today's puzzle
        </button>
        <p className="mt-4 text-[11px] text-[#9a917f]">
          One puzzle per day · resets at 00:00 UTC
        </p>
      </section>
    </main>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
