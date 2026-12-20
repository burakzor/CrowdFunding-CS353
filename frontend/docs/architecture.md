# Project Architecture

> **Scope:** Where files go, how layers may import from each other, and naming.
> Read this before creating, moving, or renaming any file in `src/`.

## 1. Core idea: domain-centric layers

The codebase is organized by **business domain** (campaigns, pledges, wallet…),
not by file type. There are three layers. Always place code in the **most
specific** layer that fits.

| Layer | Location | Contains |
| --- | --- | --- |
| **Global** | `src/components`, `src/lib`, `src/hooks`, `src/context`, `src/constants`, `src/services` | Code reused by unrelated domains |
| **Layout** | `src/app/(<name>-layout)/` | A shared UI frame (`layout.tsx`) for several related domains |
| **Domain** | `src/app/.../<domain>/` | Everything that belongs to one business domain |

`@/` is aliased to `src/` (see `tsconfig.json`), so `@/components/ui/Button`
resolves to `src/components/ui/Button.tsx`.

Backend feature modules (for naming domains consistently):
`analytics`, `campaign`, `category`, `comment`, `follow`, `fulfillment`,
`notification`, `pledge`, `reminder`, `reward`, `survey`, `user`, `wallet`.

### Example tree

```
src/
├─ components/
│  ├─ ui/                 # flat: Button.tsx, Input.tsx, Card.tsx …
│  ├─ features/           # CampaignCard/, NewsletterSignup/ …
│  └─ animations/         # FadeIn.tsx, SlideUp.tsx …
├─ lib/                   # framework-agnostic helpers (validators.ts, format.ts, http/)
├─ hooks/                 # useAuth.ts, useWindowSize.ts …
├─ context/               # AuthContext.tsx …
├─ constants/             # routes.ts …
├─ services/              # analytics / logging setup
└─ app/
   ├─ layout.tsx, globals.css, error.tsx, not-found.tsx
   ├─ (browse-layout)/              # LAYOUT LAYER → has layout.tsx
   │  ├─ layout.tsx
   │  ├─ loading.tsx, error.tsx
   │  ├─ _components/               # private to this layout
   │  ├─ campaigns/                 # DOMAIN
   │  │  ├─ page.tsx
   │  │  ├─ [id]/page.tsx
   │  │  ├─ _components/
   │  │  └─ _lib/
   │  └─ categories/                # DOMAIN
   └─ (account)/                    # ORGANIZATIONAL GROUP → no layout.tsx
      └─ account/
         ├─ wallet/                 # DOMAIN  → URL: /account/wallet
         └─ pledges/                # DOMAIN  → URL: /account/pledges
```

## 2. Import rules (consumption)

- ✅ A specific layer may import from a more general one (Domain → Layout → Global).
- ❌ Global code must **never** import from a layout or domain.
- ❌ A domain must **never** import from another domain's `_components/` or `_lib/`.
  If two domains need the same thing, move it up to the Layout or Global layer.

```tsx
// src/app/(browse-layout)/campaigns/page.tsx — domain consuming a global component ✅
import Button from '@/components/ui/Button';

export default function CampaignsPage() {
  return (
    <section>
      <h1>All campaigns</h1>
      <Button>Start a campaign</Button>
    </section>
  );
}
```

```tsx
// src/app/(account)/account/wallet/_components/AddFundsForm.tsx — domain consuming a global util ✅
import { isValidAmount } from '@/lib/validators';
```

```tsx
// src/app/(account)/account/pledges/_components/PledgeList.tsx ❌ cross-domain private import
import { formatGoal } from '@/app/(browse-layout)/campaigns/_lib/utils';
```

## 3. Global layer

| Folder | Put here |
| --- | --- |
| `src/components/ui` | Primitive design-system building blocks (`Button`, `Input`, `Card`, `Tooltip`). |
| `src/components/features` | Globally shared components with business logic or composed of several primitives (`CampaignCard`, `NewsletterSignup`). May use sub-folders. |
| `src/components/animations` | Reusable animation wrappers (`FadeIn`, `SlideUp`). |
| `src/lib` | Framework-agnostic, non-React utilities (formatters, `http/` with `basicFetch`, `AppError`, `parse-response`, `query-keys`). |
| `src/hooks` | React hooks reused across unrelated domains. |
| `src/context` | Global React context providers (`QueryProvider.tsx`, `AuthContext.tsx` …). |
| `src/constants` | App-wide constant values. |
| `src/services` | Configuration of cross-cutting services (logging, analytics). |
| `public/` (project root, not `src/`) | Static assets served from `/`. |

Global styles live only in `src/app/globals.css` (Tailwind entry + theme tokens).
See [coding-rules.md §5](coding-rules.md#5-styling-tailwind-css-v4).

### Rules for `src/components/ui`

- **Litmus test:** "Could a completely unrelated component also need this?"
  If yes → `ui/`. If it carries business logic → `features/` or a domain.
- **`ui/` must stay flat.** No sub-folders. Needing one means the component is
  too complex for `ui/`.
- **Compose, don't nest.** A spinner used inside a card is still its own primitive:
  - ✅ `src/components/ui/LoadingSpinner.tsx`
  - ❌ `src/components/ui/card/components/LoadingSpinner.tsx`

## 4. Inside `src/app`: layout layers, groups, domains

| Type | Folder name | `layout.tsx` | May contain |
| --- | --- | --- | --- |
| **Layout layer** | Route group ending in `-layout`, e.g. `(browse-layout)` | **Required** | `loading.tsx`, `error.tsx`, `_components/`, parallel-route slots |
| **Organizational group** | Route group **not** ending in `-layout`, e.g. `(account)` | **Forbidden** | Domains only |
| **Domain** | Plain kebab-case segment, e.g. `campaigns` | Optional | `page.tsx`, dynamic segments, `_components/`, `_lib/` |

Route groups `( )` never appear in the URL. Folders prefixed with `_` are private
and are never routable.

**Parallel routes** (`@slot`) are used sparingly — only for supplementary content
that needs its own independent loading/error state (e.g. `@faq`). Ask before
introducing a new slot.

### A domain's `_lib/` folder

| File | Content |
| --- | --- |
| `schemas.ts` | Zod schemas for form/request validation and API response parsing. |
| `api.ts` | Data-fetching functions for this domain built on `basicFetch` (see [error-handling.md §2](error-handling.md#2-data-fetching-basicfetch--apperror)). |
| `constants.ts` | Constants used only in this domain. |
| `types.ts` | Interfaces/types used only in this domain (prefer `z.infer<typeof ...>` when backed by a Zod schema). |
| `utils.ts` | Pure helper functions used only in this domain. |
| `hooks/` | Custom React & TanStack Query hooks used only in this domain (`useCampaign.ts`, `useCreateCampaign.ts`). |

Dynamic resource segments use numeric IDs matching the backend REST API (`/campaigns/[id]`, `/creators/[id]`). Build all links via `src/constants/routes.ts`.

Create a file only when there is something to put in it.

## 5. Decision tree: where does a new file go?

```
1. Used by only one domain?         → that domain's _components/ or _lib/
2. Used by domains under one layout? → that layout's _components/ or _lib/
3. Used by unrelated domains?        → global folder:
      React component      → src/components/{ui|features|animations}
      React hook           → src/hooks
      Context provider     → src/context
      Non-React utility    → src/lib
      Constant value       → src/constants
      Service config       → src/services
4. None of the above?               → rethink the split before writing code
```

Start at step 1 and move up only when necessary. Don't pre-emptively make
something global "in case it's reused".

## 6. Tests

No test runner is installed yet. When one is added, tests are **colocated** with
the code they cover:

- Component stories/tests: `Button.tsx` → `Button.stories.tsx` in the same folder.
- E2E tests: `account/wallet/page.tsx` → `account/wallet/wallet.cy.ts`.

Do not add a test framework without asking.

## 7. Naming conventions

| What | Convention | Example |
| --- | --- | --- |
| React component files & classes | PascalCase | `WalletHistory.tsx` |
| Hook files | camelCase, named after the hook | `useAuth.ts` |
| All other files (utils, configs, scripts) | kebab-case | `api.ts`, `basic-fetch.ts`, `generate-routes.js` |
| Route / domain folders | kebab-case | `campaigns`, `account-settings` |
| Component grouping folders | kebab-case | `wallet-history/` |
| Route groups | kebab-case inside `( )` | `(browse-layout)`, `(account)` |
| Parallel route slots | kebab-case after `@` | `@faq` |
| Private folders | `_` + kebab-case (single word preferred) | `_lib`, `_components` |

Next.js special files keep their required names (`page.tsx`, `layout.tsx`,
`error.tsx`, `loading.tsx`, `not-found.tsx`, `route.ts`).
