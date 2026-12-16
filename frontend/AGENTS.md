<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# CrowdFunding frontend — agent instructions

Next.js 16 (App Router) · React 19 with React Compiler · Cache Components · Tailwind CSS v4 · TypeScript strict · **pnpm**.
Source lives in `src/` and `@/` maps to `src/`.

## Project guidelines (mandatory)

These docs are the team's coding standard. **Read the relevant one before you write, move, or review code**, and follow it unless the user explicitly asks otherwise:

| Doc | Read before… |
| --- | --- |
| [docs/architecture.md](docs/architecture.md) | creating, moving, or naming any file or folder |
| [docs/coding-rules.md](docs/coding-rules.md) | writing components, hooks, styles, or data fetching |
| [docs/error-handling.md](docs/error-handling.md) | calling the backend, adding error boundaries, route handlers, or server actions |

### Non-negotiables (summary; the docs have details and examples)

- Place code in the most specific layer: domain `_components/`/`_lib/` → layout layer → global `src/*`. Never import another domain's private folders.
- Server Components by default; `'use client'` only on the small interactive leaf that needs it.
- Function components with **default** exports and an `interface XxxProps`; no `React.FC`. Non-components use named exports.
- Never define a component inside another; keep constants and pure helpers outside the component body.
- No `useMemo` / `useCallback` / `React.memo` unless you write down why (the React Compiler already memoizes).
- No `useEffect` for derived state or reading route params.
- Style with Tailwind utilities and `@theme` tokens from `src/app/globals.css`; no CSS/SCSS modules, no hardcoded design values, no dynamically built class names.
- All backend calls go through `basicFetch` and fail with `AppError`; follow the status-code policy in error-handling.md.
- Don't assume the backend response shape; only `src/lib/http/parse-response.ts` knows it.
- Wrap conditionally rendered text in an element and keep one text node per element (prevents translator/hydration DOM crashes).

## Working rules for agents

- Do not add dependencies (Axios, React Query, SWR, Sentry, clsx, Sass, test frameworks, …) without asking. Several are planned in the docs but not chosen or installed yet.
- If a guideline conflicts with the user's request or with existing code, follow the user, and point out the conflict instead of silently breaking the rule.
- Don't edit generated code (`src/lib/generated-api/` once it exists).
- Before finishing, run `pnpm lint` and, for non-trivial changes, `pnpm build`. Report failures; don't hide them.
- When a rule here or in `docs/` turns out to be wrong or outdated, update the doc in the same change rather than working around it.