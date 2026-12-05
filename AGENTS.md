You are writing a Devvit web application that will be executed on Reddit.com.

## Tech Stack

- **Frontend**: React 19, Tailwind CSS 4, Vite
- **Backend**: Node.js serverless environment (Devvit), Hono

## Layout & Architecture

- `/src/server`: **Backend Code**. This runs in a secure, serverless environment.
  - `index.ts`: Main server entry point (Hono app).
  - Access `redis`, `reddit`, and `context` here via `@devvit/web/server`.
- `/src/client`: **Frontend Code**. This is executed inside of an iFrame on reddit.com
  - To add an entrypoint, create a HTML file and add to the mapping inside of `devvit.json`
  - Entrypoints:
    - `game.html`: The main React entry point (Expanded View).
    - `splash.html`: The initial React entry point (Inline View). This will be shown in the reddit.com feed. Please keep it fast and keep heavy dependencies inside of `game.html`
- `/src/shared`: **Shared Code** with no platform imports.
  - `game/`: pure daily puzzle engine, candidate pool, and API types

## Frontend

### Rules

- Instead of `window.location` or `window.assign`, use `navigateTo` from `@devvit/web/client`

### Limitations

- `window.alert`: Use `showToast` or `showForm` from `@devvit/web/client`
- File downloads: Use clipboard API with `showToast` to confirm
- Geolocation, camera, microphone, and notifications web APIs: No alternatives
- Inline script tags inside of `html` files: Use a script tag and separate js/ts file

## Commands

- `pnpm run test:types`: Check typescript types
- `pnpm run lint`: Check with oxlint
- `pnpm run fmt`: Format with oxfmt
- `pnpm run fmt:check`: Check formatting without writing
- `pnpm run test:unit -- my-file-name`: Run tests isolated to a file

## Code Style

- Prefer type aliases over interfaces when writing typescript
- Prefer named exports over default exports
- Never cast typescript types

## Global Rules

- You may find code that references blocks or `@devvit/public-api` while building a feature. Do NOT use this code as this project is configured to use Devvit web only.
- Whenever you add an endpoint for a new menu item action, ensure that you've added the corresponding mapping to `devvit.json` so that it is properly registered

## Platform Docs First

Devvit docs are the source of truth for platform behavior. This file and the codebase are the source of truth for project conventions.

Before editing or diagnosing anything on the Devvit surface — `@devvit/*` imports, `devvit.json`, post entrypoints, menu actions, forms, toasts, navigation, triggers, scheduler, Reddit API, Redis, or settings — consult the docs index first: https://developers.reddit.com/docs/llms.txt.

1. Use the map below. If the task is not mapped, read `llms.txt` and pick the closest page.
2. Fetch that specific `.md` page. Never fetch `llms-full.txt` (~681 KB).
3. Verify signatures and behavior against the installed `@devvit/*` types.
4. If docs and installed types disagree, write code that compiles against the installed version and flag the drift in the final reply.
5. If the docs are unreachable, continue from installed types and say the docs were not checked.

Report only drift, missing doc pages, or an offline fallback; do not narrate routine doc reads.

| Task                        | Docs                                                                                                                                                                                                                                                   |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Launch screen, entry points | [overview](https://developers.reddit.com/docs/capabilities/server/launch_screen_and_entry_points/launch_overview.md), [view modes](https://developers.reddit.com/docs/capabilities/server/launch_screen_and_entry_points/view_modes_entry_points.md)   |
| Custom posts                | [creating a custom post](https://developers.reddit.com/docs/capabilities/creating_custom_post.md)                                                                                                                                                      |
| `devvit.json` config        | [configuration](https://developers.reddit.com/docs/capabilities/devvit-web/devvit_web_configuration.md)                                                                                                                                                |
| Menu actions                | [menu actions](https://developers.reddit.com/docs/capabilities/client/menu-actions.md)                                                                                                                                                                 |
| Forms, toasts, navigation   | [forms](https://developers.reddit.com/docs/capabilities/client/forms.md), [toasts](https://developers.reddit.com/docs/capabilities/client/toasts.md), [navigation](https://developers.reddit.com/docs/capabilities/client/navigation.md)               |
| Reddit API                  | [reddit-api](https://developers.reddit.com/docs/capabilities/server/reddit-api.md)                                                                                                                                                                     |
| Redis, post data, settings  | [redis](https://developers.reddit.com/docs/capabilities/server/redis.md), [post data](https://developers.reddit.com/docs/capabilities/server/post-data.md), [settings](https://developers.reddit.com/docs/capabilities/server/settings-and-secrets.md) |
| Triggers                    | [triggers](https://developers.reddit.com/docs/capabilities/server/triggers.md), [event catalog](https://developers.reddit.com/docs/capabilities/server/trigger-events.md)                                                                              |
| Scheduler                   | [scheduler](https://developers.reddit.com/docs/capabilities/server/scheduler.md)                                                                                                                                                                       |
| Vite, Devvit CLI            | [vite](https://developers.reddit.com/docs/guides/tools/vite.md), [cli](https://developers.reddit.com/docs/guides/tools/devvit_cli.md)                                                                                                                  |
