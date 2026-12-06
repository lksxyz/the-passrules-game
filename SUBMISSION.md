# Passrules — Hackathon Submission Pack

## Status

- Game: **Passrules**
- Category: **Best Daily Game** (original; not a port)
- App visibility: **private / unpublished**
- Do **not** run `pnpm run launch` or `devvit publish` before judging.

## App listing copy

**Name:** Passrules

**Tagline:** Three daily challenges. Ten passwords each. Find the hidden rules.

**Short description:**
Passrules is a daily deduction puzzle with three challenges every UTC day: Easy, Medium, and Hard. Each challenge gives five passing and five failing passwords, plus candidate rule cards. Some cards are decoys. Pick exactly the rules that explain all ten samples.

**Long description:**
Passrules is a bite-sized daily game for Reddit. Three challenges every day — Easy, Medium, and Hard — each with ten passwords. Read the patterns, then select the hidden rules that separate the passing ones from the failing ones.

Each puzzle is deterministic and fair: every decoy is contradicted by a passing sample, so the data can disprove it. Wrong guesses tell you how many picks are part of the answer without revealing which ones. Finish a challenge, keep its streak, and share a spoiler-free result. Comments and the subreddit are one tap away.

A new puzzle is available at 00:00 UTC.

## Demo post

Title:

```
Passrules — Daily Password Puzzle
```

Create it after uploading with the subreddit moderator menu item **Today's puzzle post**. Make sure the post is public and the game loads in the expanded view.

## Demo video script (60–90 seconds)

1. **0:00** Splash: Passrules title, instruction, Play.
2. **0:04** Game: Easy/Medium/Hard tabs, green and red sample columns; briefly show the first-run How to play dialog.
3. **0:12** Read two patterns aloud: for example, “every green password has a symbol” and “every red one breaks at least one”.
4. **0:20** Select N rule cards, including one decoy, and submit. Show the count-only feedback.
5. **0:30** Adjust the selection, submit again, and solve.
6. **0:38** Result: attempt strip, streak, Best, solved count, revealed rules.
7. **0:46** Press **Share result**; show the native share sheet or copied text.
8. **0:54** Open **Discuss today’s puzzle**; show comments.
9. **1:00** Switch tabs to show independent progress, then mention the subreddit link and 00:00 UTC reset.

## Reset between takes

Logged-in:

1. Subreddit moderator menu → **Reset my demo progress**.
2. Reload the post.

Anonymous / clean first-run:

```js
Object.keys(localStorage)
  .filter((key) => key.startsWith('passrules:'))
  .forEach((key) => localStorage.removeItem(key));
location.reload();
```

The puzzle itself stays fixed per UTC date.

## Submission checklist

- [ ] `pnpm install`
- [ ] `pnpm run test:unit`
- [ ] `pnpm run test:types`
- [ ] `pnpm run lint`
- [ ] `pnpm run fmt:check`
- [ ] `pnpm run build`
- [ ] `pnpm run login`
- [ ] `pnpm run deploy` — uploads only; this is not publishing
- [ ] `pnpm run dev` playtest: splash, game, share, comments, reset
- [ ] Create a public demo post with **Create a new post**
- [ ] Copy the demo post URL
- [ ] Copy the app listing URL from developers.reddit.com
- [ ] Submit on Devpost with app listing + demo post links
- [ ] Optional: Developer Platform feedback survey
- [ ] Do not publish the app

## Judging-criteria mapping

- **Delightful UX:** three-step first-run dialog, immediate samples, one-screen play.
- **Polish:** accessible contrast, keyboard focus, responsive layout, sound toggle, clear result.
- **Reddit-y:** native share sheet, post comments, subreddit link, daily UTC loop.
- **Daily content:** three deterministic challenges per date, 3/4/5 rules, 5 pass + 5 fail each, four fair decoys, per-difficulty streaks.

## Known limitations

- Anonymous progress is local to the device; it does not sync after login.
- Progress, streaks, and reset are per difficulty.
- Subscribe is a subreddit link, not an API subscribe, because the app is unapproved/private and the API would attribute the action to the app owner.
- Real-device share-sheet and safe-area behavior still need a phone playtest.
