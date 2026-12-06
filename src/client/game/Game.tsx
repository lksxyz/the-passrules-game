import { useEffect, useMemo, useRef, useState } from 'react';
import {
  context,
  navigateTo,
  showShareSheet,
  showToast,
} from '@devvit/web/client';
import { advanceStats } from '../../shared/game/stats';
import type {
  DailyChallenge,
  DailyResponse,
  Difficulty,
  GameStats,
} from '../../shared/game/api';
import { DIFFICULTIES, DIFFICULTY_LABELS } from '../../shared/game/types';
import {
  dismissOnboarding,
  fetchDaily,
  isLoggedIn,
  readLocalProgress,
  readLocalStats,
  readOnboardingDismissed,
  submitGuess,
  writeLocalProgress,
  writeLocalStats,
} from './api';
import { useSound } from './useSound';

type SampleColumnProps = {
  title: string;
  icon: string;
  samples: string[];
  tone: 'pass' | 'fail';
};

type ChallengeState = {
  selected: string[];
  wrongAttempts: number;
  solved: boolean;
  activeRuleIds: string[];
  feedback: string | null;
  stats: GameStats | null;
};

type ChallengeStates = Record<Difficulty, ChallengeState>;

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

const findChallenge = (
  data: DailyResponse,
  difficulty: Difficulty
): DailyChallenge => {
  const challenge = data.challenges.find(
    (item) => item.difficulty === difficulty
  );
  if (!challenge) {
    throw new Error(`Missing ${difficulty} challenge`);
  }
  return challenge;
};

const buildStates = (
  data: DailyResponse,
  loggedIn: boolean
): ChallengeStates => {
  const stateFor = (challenge: DailyChallenge): ChallengeState => {
    const progress =
      challenge.progress ??
      (loggedIn ? null : readLocalProgress(data.date, challenge.difficulty));
    const localStats = loggedIn ? null : readLocalStats(challenge.difficulty);
    const stats =
      challenge.stats ??
      localStats ??
      (progress?.solved ? advanceStats(null, data.date) : null);

    if (!loggedIn && stats && !localStats) {
      writeLocalStats(challenge.difficulty, stats);
    }

    return {
      selected: [],
      wrongAttempts: progress?.wrongAttempts ?? 0,
      solved: progress?.solved ?? false,
      activeRuleIds: progress?.activeRuleIds ?? [],
      feedback: null,
      stats,
    };
  };

  return {
    easy: stateFor(findChallenge(data, 'easy')),
    medium: stateFor(findChallenge(data, 'medium')),
    hard: stateFor(findChallenge(data, 'hard')),
  };
};

export const Game = () => {
  const [daily, setDaily] = useState<DailyResponse | null>(null);
  const [states, setStates] = useState<ChallengeStates | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [shake, setShake] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const resultHeadingRef = useRef<HTMLHeadingElement>(null);
  const helpDialogRef = useRef<HTMLDialogElement>(null);
  const { muted, toggleMuted, play } = useSound();

  useEffect(() => {
    let cancelled = false;

    fetchDaily()
      .then((data) => {
        if (cancelled) {
          return;
        }

        const loggedIn = isLoggedIn();
        setDaily(data);
        setStates(buildStates(data, loggedIn));

        if (!readOnboardingDismissed()) {
          setShowHelp(true);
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

  useEffect(() => {
    const dialog = helpDialogRef.current;
    if (!dialog) {
      return;
    }

    if (showHelp && !dialog.open) {
      dialog.showModal();
    } else if (!showHelp && dialog.open) {
      dialog.close();
    }
  }, [showHelp]);

  const active = states?.[difficulty] ?? null;
  const challenge = daily ? findChallenge(daily, difficulty) : null;
  const activeRuleIds = active?.activeRuleIds;
  const wrongAttempts = active?.wrongAttempts ?? 0;
  const solved = active?.solved ?? false;

  const activeCards = useMemo(() => {
    if (!challenge) {
      return [];
    }

    const cardsById = new Map(challenge.cards.map((card) => [card.id, card]));
    return (activeRuleIds ?? []).flatMap((id) => {
      const card = cardsById.get(id);
      return card ? [card] : [];
    });
  }, [challenge, activeRuleIds]);

  const attemptStrip = useMemo(() => {
    const capped = Math.min(wrongAttempts, 10);
    const overflow = wrongAttempts > 10 ? `+${wrongAttempts - 10}` : '';
    return `${'⬛'.repeat(capped)}${overflow}🟩`;
  }, [wrongAttempts]);

  useEffect(() => {
    if (solved) {
      resultHeadingRef.current?.focus();
    }
  }, [solved]);

  const postUrl = context.postId
    ? `https://www.reddit.com/comments/${context.postId.replace(/^t3_/, '')}`
    : null;
  const subredditUrl = context.subredditName
    ? `https://www.reddit.com/r/${context.subredditName}`
    : null;
  const subredditLabel = context.subredditName
    ? `Join r/${context.subredditName}`
    : null;

  if (loadError) {
    return (
      <main className="app-shell flex items-center justify-center bg-[#f2ede2] px-4 py-8 text-[#2b2a26]">
        <section className="panel w-full max-w-md p-6 text-center" role="alert">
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

  if (!daily || !states) {
    return (
      <main className="app-shell flex items-center justify-center bg-[#f2ede2] px-4 text-[#2b2a26]">
        <p className="font-kenney text-lg" role="status">
          Loading today's puzzle…
        </p>
      </main>
    );
  }

  if (!challenge || !active) {
    return null;
  }

  const updateActive = (patch: Partial<ChallengeState>) => {
    setStates((current) => {
      if (!current) {
        return current;
      }
      return {
        ...current,
        [difficulty]: {
          ...current[difficulty],
          ...patch,
        },
      };
    });
  };

  const switchDifficulty = (next: Difficulty) => {
    if (next === difficulty) {
      return;
    }
    play('tick');
    setDifficulty(next);
    setShake(false);
  };

  const handleToggle = (id: string) => {
    if (!active || submitting || active.solved) {
      return;
    }

    if (
      !active.selected.includes(id) &&
      active.selected.length >= challenge.ruleCount
    ) {
      updateActive({
        feedback: 'Deselect one rule before choosing another.',
      });
      return;
    }

    play('tick');
    const selected = active.selected.includes(id)
      ? active.selected.filter((item) => item !== id)
      : [...active.selected, id];
    updateActive({ selected, feedback: null });
  };

  const handleSubmit = async () => {
    if (
      !active ||
      active.selected.length !== challenge.ruleCount ||
      submitting ||
      active.solved
    ) {
      return;
    }

    setSubmitting(true);
    play('click');

    try {
      const result = await submitGuess(daily.date, difficulty, active.selected);

      if (result.solved) {
        const nextStats = daily.archived
          ? active.stats
          : (result.stats ?? advanceStats(active.stats, daily.date));
        updateActive({
          solved: true,
          stats: nextStats,
          activeRuleIds: result.activeRuleIds,
          feedback: null,
        });
        play('success');

        if (!isLoggedIn()) {
          writeLocalProgress(daily.date, difficulty, {
            solved: true,
            wrongAttempts: active.wrongAttempts,
            activeRuleIds: result.activeRuleIds,
          });
          if (nextStats && !daily.archived) {
            writeLocalStats(difficulty, nextStats);
          }
        }
      } else {
        const nextWrong = active.wrongAttempts + 1;
        updateActive({
          wrongAttempts: nextWrong,
          feedback: `${result.correctCount} of ${challenge.ruleCount} selected cards are part of the answer.`,
        });
        setShake(true);
        play('error');

        if (!isLoggedIn()) {
          writeLocalProgress(daily.date, difficulty, {
            solved: false,
            wrongAttempts: nextWrong,
            activeRuleIds: [],
          });
        }
      }
    } catch (error) {
      updateActive({
        feedback:
          error instanceof Error
            ? error.message
            : 'Could not submit the guess.',
      });
      play('error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleShare = async () => {
    if (!active) {
      return;
    }

    const guessLabel =
      active.wrongAttempts === 1 ? 'wrong guess' : 'wrong guesses';
    const lines = [
      `Passrules ${daily.date} · ${DIFFICULTY_LABELS[difficulty]}`,
      attemptStrip,
      `${challenge.ruleCount} rules · ${active.wrongAttempts} ${guessLabel}`,
    ];

    if (active.stats) {
      lines.push(
        `🔥 ${active.stats.currentStreak}-day streak · Best ${active.stats.maxStreak} · Solved ${active.stats.solvedCount}`
      );
    }
    if (postUrl) {
      lines.push(postUrl);
    }

    const text = lines.join('\n');

    try {
      await showShareSheet({ title: 'Passrules', text });
      play('click');
    } catch {
      try {
        await navigator.clipboard.writeText(text);
        showToast({
          text: 'Result copied to clipboard',
          appearance: 'success',
        });
      } catch {
        showToast('Could not share the result.');
      }
    }
  };

  const handleComments = () => {
    if (postUrl) {
      navigateTo(postUrl);
    }
  };

  const handleJoin = () => {
    if (subredditUrl) {
      navigateTo(subredditUrl);
    }
  };

  const atLimit = active
    ? active.selected.length === challenge.ruleCount
    : false;
  const canSubmit =
    !submitting &&
    !solved &&
    active !== null &&
    active.selected.length === challenge.ruleCount;

  return (
    <main className="app-shell bg-[#f2ede2] px-4 py-6 text-[#2b2a26] sm:px-6">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="game-title">Passrules</h1>
            <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#625b4d]">
              {daily.archived ? 'Archive' : 'Daily puzzle'} · {daily.date} UTC
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowHelp(true)}
              className="sound-toggle"
            >
              How to play
            </button>
            <button
              type="button"
              aria-pressed={!muted}
              onClick={() => {
                play('switch');
                toggleMuted();
              }}
              className="sound-toggle"
            >
              Sound: {muted ? 'off' : 'on'}
            </button>
          </div>
        </header>

        <div
          role="group"
          aria-label="Difficulty"
          className="flex flex-wrap gap-2"
        >
          {DIFFICULTIES.map((id) => {
            const tabState = states[id];
            return (
              <button
                key={id}
                type="button"
                aria-pressed={difficulty === id}
                aria-label={`${DIFFICULTY_LABELS[id]}${tabState.solved ? ', solved' : ''}`}
                disabled={submitting}
                onClick={() => switchDifficulty(id)}
                className="difficulty-tab"
              >
                {DIFFICULTY_LABELS[id]}
                {tabState.solved ? ' ✓' : ''}
              </button>
            );
          })}
        </div>

        <p className="text-base leading-7 text-[#4b463d]">
          Every green password satisfies all{' '}
          <strong>{challenge.ruleCount} hidden rules</strong>. Every red
          password breaks at least one.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <SampleColumn
            title="Passing"
            icon="/assets/kenney/icons/check.png"
            samples={challenge.pass}
            tone="pass"
          />
          <SampleColumn
            title="Failing"
            icon="/assets/kenney/icons/cross.png"
            samples={challenge.fail}
            tone="fail"
          />
        </div>

        {solved ? (
          <section className="panel p-6 text-center" aria-live="polite">
            <img
              src="/assets/kenney/icons/star.png"
              alt=""
              className="mx-auto h-12 w-auto"
            />
            <h2
              ref={resultHeadingRef}
              tabIndex={-1}
              className="font-kenney mt-2 text-2xl"
            >
              Solved!
            </h2>
            <p
              className="mt-2 font-mono text-xl tracking-[0.2em]"
              aria-hidden="true"
            >
              {attemptStrip}
            </p>
            <p className="mt-1 text-base text-[#4b463d]">
              {DIFFICULTY_LABELS[difficulty]} · {challenge.ruleCount} rules ·{' '}
              {active.wrongAttempts} wrong{' '}
              {active.wrongAttempts === 1 ? 'guess' : 'guesses'}
            </p>
            {active.stats ? (
              <p className="mt-1 text-sm text-[#625b4d]">
                🔥 {active.stats.currentStreak}-day streak · Best{' '}
                {active.stats.maxStreak} · Solved {active.stats.solvedCount}
              </p>
            ) : null}
            <ul className="mt-5 space-y-2 text-left">
              {activeCards.map((card) => (
                <li
                  key={card.id}
                  className="rounded-lg border-2 border-[#d8cfbd] bg-white px-3 py-2 text-base leading-6 font-semibold"
                >
                  {card.description}
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-col items-center gap-2 sm:flex-row sm:flex-wrap sm:justify-center">
              <button
                type="button"
                onClick={handleShare}
                className="kenney-button kenney-button--green w-full sm:w-auto"
              >
                Share result
              </button>
              {postUrl ? (
                <button
                  type="button"
                  onClick={handleComments}
                  className="button-secondary w-full sm:w-auto"
                >
                  Discuss today's puzzle
                </button>
              ) : null}
              {subredditUrl && subredditLabel ? (
                <button
                  type="button"
                  onClick={handleJoin}
                  className="button-secondary w-full sm:w-auto"
                >
                  {subredditLabel}
                </button>
              ) : null}
            </div>
          </section>
        ) : (
          <section className="panel p-4 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-kenney text-lg">
                Select {challenge.ruleCount} rules
              </h2>
              <span className="text-sm font-semibold text-[#625b4d]">
                {active.selected.length}/{challenge.ruleCount}
              </span>
            </div>

            <div
              className={`mt-4 grid gap-3 sm:grid-cols-2 ${shake ? 'shake' : ''}`}
            >
              {challenge.cards.map((card) => {
                const isSelected = active.selected.includes(card.id);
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

            <p className="mt-3 text-sm leading-6 text-[#625b4d]">
              Some cards are decoys. Select exactly {challenge.ruleCount} rules
              that explain all ten samples. Wrong guesses show how many picks
              are part of the answer; keep trying.
            </p>

            {active.feedback ? (
              <p
                role="status"
                aria-live="polite"
                className="mt-4 rounded-lg border-2 border-[#f0d6a8] bg-[#fff4e5] px-3 py-2 text-base font-semibold text-[#744000]"
              >
                {active.feedback}
              </p>
            ) : null}

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm font-semibold uppercase tracking-[0.1em] text-[#625b4d]">
                Wrong guesses: {active.wrongAttempts}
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

      <dialog
        ref={helpDialogRef}
        aria-labelledby="how-to-play-title"
        className="help-dialog"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            helpDialogRef.current?.close();
          }
        }}
        onClose={() => {
          dismissOnboarding();
          setShowHelp(false);
        }}
      >
        <div className="panel p-6 text-left">
          <h2 id="how-to-play-title" className="text-2xl font-bold">
            How to play
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#625b4d]">
            Three challenges every day: Easy, Medium, and Hard. Switch anytime.
          </p>
          <ol className="mt-4 space-y-3 text-base leading-6 text-[#4b463d]">
            <li>
              <strong className="text-[#14532d]">Green</strong> passwords
              satisfy every hidden rule.{' '}
              <strong className="text-[#7f1d1d]">Red</strong> passwords break at
              least one.
            </li>
            <li>
              Pick exactly {challenge.ruleCount} rule cards that explain all ten
              samples. Some cards are decoys.
            </li>
            <li>
              A wrong guess tells you how many picks are part of the answer.
              Keep trying until the set is exact.
            </li>
          </ol>
          <button
            type="button"
            onClick={() => helpDialogRef.current?.close()}
            className="kenney-button kenney-button--blue mt-6 w-full"
          >
            Start playing
          </button>
        </div>
      </dialog>
    </main>
  );
};
