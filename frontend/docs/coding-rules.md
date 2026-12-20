# React & Next.js Coding Rules

> **Scope:** How to write components, hooks, styles, and data access in this repo.
> Every rule has an ID (e.g. `R-3.1`) so reviews and agents can cite it.
>
> **Stack these rules assume** (see `package.json` / `next.config.ts`):
> Next.js 16 App Router · React 19 · **React Compiler on** (`reactCompiler: true`) ·
> **Cache Components on** (`cacheComponents: true`) · TanStack Query v5 · Zod v4 ·
> Tailwind CSS v4 · TypeScript `strict` · pnpm.
> Next.js 16 differs from older versions — check `node_modules/next/dist/docs/`
> before using any Next.js API you are not sure about.

---

## 1. Component design

### R-1.1 Server Components by default

Every component is a Server Component unless it **needs** the client. Add
`'use client'` only when the component uses:

- state or context hooks (`useState`, `useReducer`, `useContext`, …)
- effects (`useEffect`, `useLayoutEffect`)
- browser APIs (`window`, `localStorage`, `navigator`)
- event handlers (`onClick`, `onChange`, `onSubmit`)
- inherently client-only features (portals, animation libraries, media-query hooks)

Push `'use client'` as far down the tree as possible: make the small interactive
leaf a client component, not the whole page or feature.

❌ `'use client'` without one of the reasons above · ❌ `'use client'` on a
`layout.tsx` or `page.tsx` · ❌ fetching on the client what a Server Component
could fetch.

### R-1.2 Break the UI into a component hierarchy first

Before coding, split the UI into boxes, one responsibility each. If a Figma design
exists, reuse its component names.

- One responsibility per component; isolate interactive parts from static ones.
- Build the static structure first, then add interactivity.
- Split even when the split is logical rather than visual — but don't over-fragment.

❌ Everything in one `page.tsx` · ❌ "It's small for now, I'll split later".

### R-1.3 Function components only

Class components are forbidden. Refactor any class component you touch.

---

## 2. Props and state

### R-2.1 Don't pass props that duplicate or override context

If a component can read a value from context, it reads it from context. Passing the
same value down as a prop as well leads to the prop silently overriding the context.

```tsx
// ✅ Each component that needs campaignType reads it from context
function CampaignHeader() {
  const { campaignType } = useCampaignContext();
  return <h2>{campaignTypes[campaignType].label}</h2>;
}
```

Exception: you may pass context-derived values as props to a **purely
presentational** component (one that reads no context and passes nothing further down).

```tsx
// ✅ StatusBadge is presentational
function CampaignStatus() {
  const { campaignType } = useCampaignContext();
  const { label, tone } = campaignTypes[campaignType];
  return <StatusBadge label={label} tone={tone} />;
}
```

Also: don't spread `{...props}` unless the component is a generic wrapper; don't mix
controlled and uncontrolled inputs.

### R-2.2 Pass intent callbacks, not `setState`

Children receive callbacks that describe **what happened**, never the parent's setter.

```tsx
// ✅
<Modal isOpen={isOpen} onClose={() => setIsOpen(false)} />
<Toggle onToggle={() => setIsOpen((o) => !o)} />

// ❌ leaks the parent's state shape into the child
<Modal setIsOpen={setIsOpen} />
```

Name callbacks after the intent: `onClose`, `onToggle`, `onSelect(option)`,
`onChange(value)`. The parent can later add tracking, validation, or confirmation
inside the callback without touching the child.

Only fully controlled, reusable form primitives may receive raw value/setter pairs,
and even then prefer `value` + `onChange`.

### R-2.3 Keep state local until it must be shared

Lift state only when siblings or parent/child genuinely need to share it.

---

## 3. Component structure

### R-3.1 Never define a component inside another component

Nested definitions are re-created on every render (state resets, identity breaks)
and can't be reused. Put each component at module level, usually in its own file.

```tsx
// ❌
function Parent() {
  function Child() { return <div /> }
  return <Child />;
}
```

### R-3.2 Keep constants and pure helpers outside the component body

Anything that doesn't depend on props/state goes at module level (or in `_lib/`).
This keeps the component body about rendering and makes helpers testable.

```tsx
const EMPTY_TEXT = 'No campaigns yet';

function getActive(campaigns: Campaign[]) {
  return campaigns.filter((c) => c.status === 'ACTIVE');
}

export default function CampaignList({ campaigns }: CampaignListProps) {
  const active = getActive(campaigns);
  return active.length ? <ul>{/* … */}</ul> : <p>{EMPTY_TEXT}</p>;
}
```

### R-3.3 Use `key` correctly — and only where needed

- Required on every element produced by `.map()`/`.filter()` or in a manual JSX array.
- Use a stable unique id (`item.id`). Index keys only for static lists that never
  reorder, filter, or insert.
- A fragment in a list needs a key, so use `<Fragment key={…}>` (short `<>` can't take one).
- Don't put `key` on single, non-list elements "just in case".

```tsx
import { Fragment } from 'react';

backers.map((b) => (
  <Fragment key={b.id}>
    <dt>{b.name}</dt>
    <dd>{b.amount}</dd>
  </Fragment>
));
```

❌ `items.map((item) => <Card {...item} />)` (no key) · ❌ `key={index}` on a
dynamic list · ❌ `return <Card key={item.id} />` outside a list.

### R-3.4 Components use default exports

```tsx
// ✅
export default function CampaignCard() { … }
// ❌
export const CampaignCard = () => { … };
```

Use one export style per file. Everything that is **not** a component (utils, hooks,
constants, types) uses **named** exports (see R-7.1).

### R-3.5 File layout: imports → types → helpers → component

```tsx
import Link from 'next/link';

import Button from '@/components/ui/Button';

interface CampaignCardProps {
  id: string;
  title: string;
}

const MAX_TITLE = 60;

export default function CampaignCard({ id, title }: CampaignCardProps) {
  return <Link href={`/campaigns/${id}`}>{title.slice(0, MAX_TITLE)}</Link>;
}
```

### R-3.6 Typing components

- Type props with an `interface` named `<Component>Props`; destructure in the signature.
- Don't use `React.FC` or other wrapper generics.
- For `page.tsx`/`layout.tsx`, use the Next.js global helpers `PageProps<'/route'>`
  and `LayoutProps<'/route'>` (already used in `src/app/layout.tsx`). `params` and
  `searchParams` are Promises — `await` them.

```tsx
// ✅
interface ButtonProps { onClick: () => void }
export default function Button({ onClick }: ButtonProps) { … }

// ❌
const Button: React.FC<ButtonProps> = ({ onClick }) => { … };
```

### R-3.7 `<Link>` for internal routes, `<a>` for external URLs

- Internal navigation: `import Link from 'next/link'` → `<Link href="/campaigns">`.
- External URLs: plain `<a>`. If it opens a new tab, always add
  `target="_blank" rel="noopener noreferrer"`.

❌ `<Link href="https://…">` · ❌ `<a href="/campaigns">` (full reload, loses state)
· ❌ `target="_blank"` without `rel="noopener noreferrer"`.

---

## 4. Hooks and logic

### R-4.1 Custom hooks start with `use`

`useCampaignFilter` ✅ · `campaignFilterHook` ❌. Hook files are named after the hook
(`useCampaignFilter.ts`).

### R-4.2 No manual memoization by default (React Compiler is on)

The React Compiler memoizes components, values, and callbacks automatically.
**Do not** add `useMemo`, `useCallback`, or `React.memo` by default.

Allowed only when you can state the reason in a comment:

- a profiler shows a real bottleneck the compiler doesn't solve, or
- a third-party API requires a referentially stable value.

Prefer moving logic into a pure function outside the component (R-3.2) over memoizing it.

```tsx
// ❌ noise
const price = useMemo(() => formatPrice(amount), [amount]);
const open = useCallback(() => setOpen(true), []);

// ✅
<span>{formatPrice(amount)}</span>
```

### R-4.3 `useEffect` is only for synchronizing with external systems

Don't use effects to derive state, copy props into state, or read route params.

```tsx
// ❌
const [id, setId] = useState<string>();
useEffect(() => { setId(searchParams.get('id') ?? undefined); }, [searchParams]);

// ✅ derive during render
const id = searchParams.get('id');

// ✅ in a Server Component page, read params directly
export default async function Page({ params }: PageProps<'/campaigns/[id]'>) {
  const { id } = await params;
  …
}
```

A function used **only** inside one effect may be defined inside that effect.

### R-4.4 Keep hooks, utils, types, constants next to their code

Domain-only logic lives in the domain's `_lib/` (`api.ts`, `constants.ts`,
`types.ts`, `utils.ts`, `hooks/`). Promote to `src/hooks` / `src/lib` only when
unrelated domains reuse it. See [architecture.md §4](architecture.md#a-domains-_lib-folder).

---

## 5. Styling (Tailwind CSS v4)

### R-5.1 Tailwind utilities only

Style with Tailwind classes in `className`. No CSS Modules, no Sass/SCSS, no
styled-components. Inline `style` is allowed only for truly dynamic values that
can't be a class (e.g. ``style={{ width: `${percent}%` }}`` on a progress bar).

### R-5.2 Use design tokens; never hardcode values

- Colors, fonts, radii, shadows, and custom breakpoints are defined **once** as
  theme variables in the `@theme` block of `src/app/globals.css`
  (e.g. `--color-primary`), then used as utilities (`bg-primary`, `text-foreground`).
- Use Tailwind's spacing/type scale (`p-4`, `gap-6`, `text-lg`).
- ❌ Arbitrary values for design decisions: `text-[#333]`, `rounded-[12px]`,
  `p-[13px]`, `text-[14px]`. If a value is needed, add a token to `@theme`.

### R-5.3 Responsive and dark mode on the element

Mobile-first: base classes for mobile, then `sm:`/`md:`/`lg:` prefixes on the same
element. Dark mode via `dark:`. No separate media-query CSS.

### R-5.4 Parents own spacing between children

Lay out children with `gap-*`/`space-*` on the parent. Reusable components must
not set their own outer margin.

### R-5.5 Class names must be statically detectable

Tailwind only generates classes it can find as complete strings.

```tsx
// ❌ never generated
<span className={`bg-${tone}-500`} />

// ✅ map to full class names
const TONE_CLASS = { success: 'bg-green-500', danger: 'bg-red-500' } as const;
<span className={TONE_CLASS[tone]} />
```

For conditional classes use a small `cn()` helper in `src/lib/cn.ts`
(`classes.filter(Boolean).join(' ')`). Don't add `clsx`/`tailwind-merge` without asking.

### R-5.6 Reuse via components, not global classes

If a class combination repeats, extract a component (e.g. `ui/Heading.tsx`), not a
global class or `@apply` rule.

### R-5.7 What `globals.css` may contain

Only: the `@import "tailwindcss"` entry, `@theme` tokens, CSS variables for
theming, base element rules (`body`, `a`, …), and `@font-face`. **Never**
component classes (`.card`, `.btn`), layout helpers, or unscoped overrides of
third-party styles.

---

## 6. Data fetching (Server Components + Cache Components)

### R-6.1 Fetch with `basicFetch` & TanStack Query

- Public, non-personalized data may be fetched in async Server Components (wrapped in `<Suspense>` or `'use cache'` per Cache Components rules).
- Authenticated session data, interactive filters/mutations, and polled views (e.g. unread notification count) use **TanStack Query** (`useQuery` / `useInfiniteQuery` / `useMutation`) calling domain fetchers built on `basicFetch`.
- Cache Components is on: dynamic route segments (`[id]`) and request-specific data (`params`, `searchParams`, `cookies()`, `headers()`) must render inside a `<Suspense>` boundary. Read `node_modules/next/dist/docs/app/getting-started/caching.md` before changing caching code.

### R-6.2 Call fetchers directly where the data is used

Inside a Server Component, call the domain's fetch function (from `_lib/api.ts` or,
later, the generated client) **in the component that needs the data**. Don't fetch
high up only to drill the result through props. Two server components calling the
same fetcher is fine — that's encapsulation, not duplication; caching dedupes it.

Lift or share data only when several **client** components need the same data.

---

## 7. Utilities and exports

### R-7.1 Named exports for non-components

```ts
export function formatCurrency(amount: number) { … }
```

Use default exports only for React components and Next.js special files.

### R-7.2 One responsibility per file

`<CampaignList />` fetches and lists; `<CampaignCard />` renders one campaign.
Compose instead of growing one file.

---

## 8. DOM stability (hydration & browser translators)

These rules prevent `DOMException: Failed to execute 'removeChild' on 'Node'`.
That error means something (unstable keys, a hydration mismatch, direct DOM
manipulation, or a browser translator/extension) changed the DOM behind React's back.

### R-8.1 Wrap conditionally rendered text in an element

Translators split and wrap bare text nodes (e.g. in `<font>`), so React loses track
of them.

```tsx
// ✅
<p>
  {isLoading ? <LoadingDots /> : <span>{`${formatCurrency(raised)} raised`}</span>}
</p>

// ❌ bare text node switches with an element
<p>{isLoading ? <LoadingDots /> : formatCurrency(raised)} raised</p>
```

### R-8.2 One text node per element

Combine literals and dynamic values into one template string.

```tsx
// ✅
<span>{`${formatCurrency(raised)} raised`}</span>
// ❌ two adjacent text nodes
<span>{formatCurrency(raised)} raised</span>
```

### R-8.3 `translate="no"` for critical numeric UI

Amounts, balances, and codes may opt out of translation with `translate="no"`.
R-8.1 and R-8.2 still apply.

### R-8.4 Keys on conditional structural branches

When a condition swaps between different structures, give each branch a stable key.

```tsx
{campaign ? (
  <div key={`campaign-${campaign.id}`}>{campaign.title}</div>
) : (
  <div key="campaign-empty">No campaign selected</div>
)}
```

### R-8.5 No direct DOM manipulation

Don't mutate React-owned DOM through refs or `document.*`. Refs are for reading,
focus, and measurements.

---

## 9. API layer (TanStack Query + Zod)

> **Status:** active. `@tanstack/react-query`, `@tanstack/react-query-devtools`, and
> `zod` are installed. Next.js rewrites `/api/:path*` to the Spring Boot backend
> (`API_BACKEND_URL`, defaulting to `http://localhost:8080`) so session cookies
> (`JSESSIONID`, `SameSite=Lax`) work seamlessly with `credentials: 'include'`.

### R-9.1 Domain fetchers & Zod validation

- Hand-written fetchers live in each domain's `_lib/api.ts` and **must** call
  `basicFetch` (`src/lib/http/basic-fetch.ts`) — never call raw `fetch` or install Axios.
- Request payloads, form inputs, and API responses are validated with **Zod** schemas
  defined in the domain's `_lib/schemas.ts`. Pass `schema` to `basicFetch` for response
  validation and validate form inputs with `safeParse` before firing mutations.
- If OpenAPI codegen is introduced later, generated clients will wrap the same
  `src/lib/http/` adapter.

### R-9.2 TanStack Query conventions

- Use **TanStack Query** exclusively for client data fetching and mutations (never SWR).
- One root `QueryProvider` (`src/context/QueryProvider.tsx`) is mounted in `src/app/layout.tsx`:
  - `staleTime: 30_000`
  - Never retries `4xx` responses (only 5xx/network up to 2 times; `429` single-retry lives in `basicFetch`).
  - `mutations.retry: false`.
  - Centralized `handleQueryError` clears cached session state on `401` ([error-handling.md §5](error-handling.md#5-hook-level-error-handler)).
- Always use the shared `queryKeys` factory (`src/lib/http/query-keys.ts`) for `queryKey`
  and `queryClient.invalidateQueries` so cross-domain mutations (e.g. confirming a pledge
  invalidating wallet, campaign detail, and pledges) stay consistent.

---

## 10. Pre-commit checklist

- [ ] `'use client'` only where required, as low in the tree as possible (R-1.1)
- [ ] No component defined inside another; constants/helpers outside the body (R-3.1, R-3.2)
- [ ] Keys stable and only on list items / swapped branches (R-3.3, R-8.4)
- [ ] Components: default export, `interface …Props`, no `React.FC` (R-3.4, R-3.6)
- [ ] No `useMemo`/`useCallback`/`React.memo` without a written reason (R-4.2)
- [ ] No `useEffect` for derived state (R-4.3)
- [ ] Tailwind tokens only; no arbitrary design values; no dynamic class strings (R-5.x)
- [ ] Files placed and named per [architecture.md](architecture.md)
- [ ] Errors handled per [error-handling.md](error-handling.md)
- [ ] `pnpm lint` and `pnpm build` pass
