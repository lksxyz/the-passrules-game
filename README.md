# Passrules

A daily password-deduction game for Reddit. Each UTC day has three challenges — Easy, Medium, and Hard. Each challenge gives ten passwords, five pass every hidden rule and five break at least one, and players pick the rule cards that explain all ten.

Built with Devvit Web, React, Hono, Tailwind, and TypeScript.

- [Devvit](https://developers.reddit.com/): Platform for building apps and games on Reddit
- [Vite](https://vite.dev/): Client bundling
- [React](https://react.dev/): UI
- [Hono](https://hono.dev/): Server routes
- [Tailwind](https://tailwindcss.com/): Styles
- [TypeScript](https://www.typescriptlang.org/): Type safety

## Getting Started

> Node 24 and pnpm are required.

1. `pnpm install`
2. `pnpm run login`
3. `pnpm run dev`

## Project Structure

- `src/client/splash.html` + `splash.tsx`: inline post view shown in the feed
- `src/client/game.html` + `game.tsx`: expanded view
- `src/client/game`: game screen, API client, and sound hook
- `src/shared/game`: pure daily rule engine and API types
- `src/server/routes/game.ts`: `GET /api/daily` and `POST /api/guess`
- `src/server`: Hono server, menu actions, and triggers
- `public/assets/kenney`: Kenney UI sprites, font, and sounds (CC0)
- `devvit.json`: Devvit entrypoints, menu items, and triggers

## Commands

- `pnpm run dev`: Develop the app live on Reddit
- `pnpm run build`: Build client and server
- `pnpm run deploy`: Upload a new version
- `pnpm run launch`: Publish for review
- `pnpm run login`: Log the CLI into Reddit
- `pnpm run test:types`: Type check
- `pnpm run test:unit`: Run Vitest and fast-check tests
- `pnpm run lint`: Lint with oxlint
- `pnpm run fmt`: Format with oxfmt
- `pnpm run fmt:check`: Check formatting without writing

Pre-commit hooks run oxlint and oxfmt on staged files via lefthook.
