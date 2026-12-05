## Devvit React Starter

A starter to build web applications on Reddit's developer platform

- [Devvit](https://developers.reddit.com/): A way to build and deploy immersive games on Reddit
- [Vite](https://vite.dev/): For compiling the webView
- [React](https://react.dev/): For UI
- [Hono](https://hono.dev/): For backend logic
- [Tailwind](https://tailwindcss.com/): For styles
- [TypeScript](https://www.typescriptlang.org/): For type safety

## Getting Started

> Make sure you have Node 24 and pnpm installed before running.

1. Run `pnpm create devvit@latest --template=react`
2. Go through the installation wizard. You will need to create a Reddit account and connect it to Reddit developers
3. Copy the command on the success page into your terminal
4. Run `pnpm install` to install dependencies

## Commands

- `pnpm run dev`: Starts a development server where you can develop your application live on Reddit.
- `pnpm run build`: Builds your client and server projects
- `pnpm run deploy`: Uploads a new version of your app
- `pnpm run launch`: Publishes your app for review
- `pnpm run login`: Logs your CLI into Reddit
- `pnpm run test:types`: Type checks the project
- `pnpm run lint`: Lints with oxlint
- `pnpm run fmt`: Formats with oxfmt
- `pnpm run fmt:check`: Checks formatting without writing

Pre-commit hooks run oxlint and oxfmt on staged files via lefthook.
