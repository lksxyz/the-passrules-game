import { useEffect, useMemo, useState } from 'react';
import { showToast } from '@devvit/web/client';
import type { DailyResponse } from '../../shared/game/api';
import {
  fetchDaily,
  isLoggedIn,
  readLocalProgress,
  submitGuess,
  writeLocalProgress,
} from './api';
import { useSound } from './useSound';

type SampleColumnProps = {
  title: string;
  icon: string;
  samples: string[];
  tone: 'pass' | 'fail';
};

const SampleColumn = ({ title, icon, samples, tone }: SampleColumnProps) => (
  <section className="panel p-4">
    <h2 className="font-kenney flex items-center gap-2 text-sm uppercase tracking-[0.12em] text-[#5c564a]">
      <img src={icon} alt="" className="h-4 w-auto" />
      {title}
    </h2>
    <ul className="mt-3 space-y-2">
      {samples.map((password) => (
        <li key={password} className={`sample-chip sample-chip--${tone}`}>
          {password}
        </li>
      ))}
    </ul>
  </section>
);

export const Game = () => {
  const [daily, setDaily] = useState<DailyResponse | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [solved, setSolved] = useState(false);
  const [activeRuleIds, setActiveRuleIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [shake, setShake] = useState(false);
  const { muted, toggleMuted, play } = useSound();

  useEffect(() => {
    let cancelled = false;

    fetchDaily()
      .then((data) => {
        if (cancelled) {
          return;
        }

        const local = isLoggedIn() ? null : readLocalProgress(data.date);
        const progress = data.progress ?? local;
        setDaily(data);

        if (progress) {
          setSolved(progress.solved);
          setWrongAttempts(progress.wrongAttempts);
          setActiveRuleIds(progress.activeRuleIds);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setLoadError(
            error instanceof Error
              ? error.message
              : 'Could not load the puzzle.'
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!shake) {
      return;
    }

    const timer = setTimeout(() => setShake(false), 350);
    return () => clearTimeout(timer);
  }, [shake]);

  const activeCards = useMemo(() => {
    if (!daily) {
      return [];
    }

    const cardsById = new Map(daily.cards.map((card) => [card.id, card]));
    return activeRuleIds.flatMap((id) => {
      const card = cardsById.get(id);
      return card ? [card] : [];
    });
  }, [daily, activeRuleIds]);

  const handleToggle = (id: string) => {
    if (!daily || submitting) {
      return;
    }

    play('tick');
    setFeedback(null);
    setSelected((current) => {
      if (current.includes(id)) {
        return current.filter((item) => item !== id);
      }
      if (current.length >= daily.ruleCount) {
        return current;
      }
      return [...current, id];
    });
  };

  const handleSubmit = async () => {
    if (!daily || selected.length !== daily.ruleCount || submitting) {
      return;
    }

    setSubmitting(true);
    play('click');

    try {
      const result = await submitGuess(daily.date, selected);

      if (result.solved) {
        setSolved(true);
        setActiveRuleIds(result.activeRuleIds);
        setFeedback(null);
        play('success');

        if (!isLoggedIn()) {
          writeLocalProgress(daily.date, {
            solved: true,
            wrongAttempts,
            activeRuleIds: result.activeRuleIds,
          });
        }
      } else {
        const nextWrong = wrongAttempts + 1;
        setWrongAttempts(nextWrong);
        setFeedback(
          `${result.correctCount} of ${daily.ruleCount} selected rules are correct.`
        );
        setShake(true);
        play('error');

        if (!isLoggedIn()) {
          writeLocalProgress(daily.date, {
            solved: false,
            wrongAttempts: nextWrong,
            activeRuleIds: [],
          });
        }
      }
    } catch (error) {
      setFeedback(
        error instanceof Error ? error.message : 'Could not submit the guess.'
      );
      play('error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleShare = async () => {
    if (!daily) {
      return;
    }

    const guessLabel = wrongAttempts === 1 ? 'wrong guess' : 'wrong guesses';
    const text = `Tebak Aturan ${daily.date} — ${daily.ruleCount} rules, ${wrongAttempts} ${guessLabel}.`;

    try {
      await navigator.clipboard.writeText(text);
      showToast({
        text: 'Result copied to clipboard',
        appearance: 'success',
      });
      play('click');
    } catch {
      showToast('Could not copy the result.');
    }
  };

  if (loadError) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f2ede2] px-4 py-8 text-[#2b2a26]">
        <section className="panel w-full max-w-md p-6 text-center">
          <h1 className="font-kenney text-2xl">Could not load the puzzle</h1>
          <p className="mt-2 text-sm text-[#5c564a]">{loadError}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="kenney-button kenney-button--blue mt-5 w-full"
          >
            Try again
          </button>
        </section>
      </main>
    );
  }

  if (!daily) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f2ede2] px-4 text-[#2b2a26]">
        <p className="font-kenney text-lg">Loading today's puzzle…</p>
      </main>
    );
  }

  const atLimit = selected.length === daily.ruleCount;
  const canSubmit =
    !submitting && !solved && selected.length === daily.ruleCount;

  return (
    <main className="min-h-screen bg-[#f2ede2] px-4 py-6 text-[#2b2a26] sm:px-6">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
        <header className="flex items-start justify-between gap-4">
          <div>
            <h1 className="font-kenney text-2xl sm:text-3xl">Tebak Aturan</h1>
            <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8a8170]">
              Daily puzzle · {daily.date} UTC
            </p>
          </div>
          <button
            type="button"
            aria-pressed={!muted}
            onClick={() => {
              play('switch');
              toggleMuted();
            }}
            className="kenney-button kenney-button--grey kenney-button--small"
          >
            Sound: {muted ? 'off' : 'on'}
          </button>
        </header>

        <p className="text-sm leading-6 text-[#5c564a]">
          Five passwords pass every rule. Five break at least one. Select the{' '}
          <strong>{daily.ruleCount} hidden rules</strong>.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <SampleColumn
            title="Passing"
            icon="/assets/kenney/icons/check.png"
            samples={daily.pass}
            tone="pass"
          />
          <SampleColumn
            title="Failing"
            icon="/assets/kenney/icons/cross.png"
            samples={daily.fail}
            tone="fail"
          />
        </div>

        {solved ? (
          <section className="panel p-6 text-center">
            <img
              src="/assets/kenney/icons/star.png"
              alt=""
              className="mx-auto h-12 w-auto"
            />
            <h2 className="font-kenney mt-2 text-2xl">Solved!</h2>
            <p className="mt-1 text-sm text-[#5c564a]">
              {daily.ruleCount} rules · {wrongAttempts} wrong{' '}
              {wrongAttempts === 1 ? 'guess' : 'guesses'}
            </p>
            <ul className="mt-5 space-y-2 text-left">
              {activeCards.map((card) => (
                <li
                  key={card.id}
                  className="rounded-lg border-2 border-[#d8cfbd] bg-white px-3 py-2 text-sm font-semibold"
                >
                  {card.description}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={handleShare}
              className="kenney-button kenney-button--green mt-6 w-full sm:w-auto"
            >
              Copy result
            </button>
          </section>
        ) : (
          <section className="panel p-4 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-kenney text-lg">
                Select {daily.ruleCount} rules
              </h2>
              <span className="text-xs font-semibold text-[#8a8170]">
                {selected.length}/{daily.ruleCount}
              </span>
            </div>

            <div
              className={`mt-4 grid gap-3 sm:grid-cols-2 ${shake ? 'shake' : ''}`}
            >
              {daily.cards.map((card) => {
                const isSelected = selected.includes(card.id);
                const isDisabled = submitting || (!isSelected && atLimit);

                return (
                  <button
                    key={card.id}
                    type="button"
                    aria-pressed={isSelected}
                    disabled={isDisabled}
                    onClick={() => handleToggle(card.id)}
                    className="rule-card"
                  >
                    {card.description}
                  </button>
                );
              })}
            </div>

            {feedback ? (
              <p
                role="status"
                className="mt-4 rounded-lg bg-[#fff4e5] px-3 py-2 text-sm font-semibold text-[#8a4b00]"
              >
                {feedback}
              </p>
            ) : null}

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8a8170]">
                Wrong guesses: {wrongAttempts}
              </span>
              <button
                type="button"
                disabled={!canSubmit}
                onClick={handleSubmit}
                className="kenney-button kenney-button--blue w-full sm:w-auto"
              >
                {submitting ? 'Checking…' : 'Submit guess'}
              </button>
            </div>
          </section>
        )}
      </div>
    </main>
  );
};
