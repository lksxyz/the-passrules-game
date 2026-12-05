import './index.css';

import { requestExpandedMode } from '@devvit/web/client';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

export const Splash = () => {
  return (
    <main className="app-shell flex items-center justify-center bg-[#f2ede2] px-4 py-8 text-[#2b2a26]">
      <section className="panel w-full max-w-md p-8 text-center">
        <img
          src="/assets/kenney/icons/star.png"
          alt=""
          className="mx-auto h-12 w-auto"
        />
        <p className="mt-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#625b4d]">
          Daily password puzzle
        </p>
        <h1 className="game-title mt-2">Passrules</h1>
        <p className="mt-3 text-base leading-7 text-[#4b463d]">
          Given the passing and failing passwords,
          <br />
          Guess the password rules!!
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
        <p className="mt-4 text-xs text-[#625b4d]">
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
