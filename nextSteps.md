# nextSteps.md — zdt (Staxis frontend redesign)

Continuation doc for the STAXIS frontend rebuild. Read this first when resuming.

**Last updated:** 2026-07-18 · **Branch:** `redesign/landing-page` (NOT committed — all work is uncommitted on the working tree) · **Dev preview:** `next start -p 3100` (see "Running it")

---

## What this project is

Rebuilding the `zdt` (Staxis) Next.js frontend to match 14 static HTML mockups in
`../design-reference/`. Warm editorial aesthetic (cream/ink, signal red, Fraunces
serif + italic, JetBrains Mono labels). The full spec is in **`DESIGN.md`** (repo
root) — the source of truth for tokens, type, components, breakpoints.

Approach agreed with the founder:
1. Reproduce each mockup pixel-accurately in Next + Tailwind, reusing the real backend.
2. A formal design system baked into zdt (tokens + components + DESIGN.md).
3. Screens with no mockup are built in the NEW style, not the old convention.
4. Later: port the design system into the **Staxis-App** (React Native / Expo).

---

## Present snapshot — what's LIVE (8 of 14 screens)

All build static, console-clean, verified pixel-accurate vs the reference:

| Route | Source | Notes |
|---|---|---|
| `/` (landing) | index.html | + founder's fixes (below) |
| `/solutions/business-it` | solution-business-it.html | template for the 4 |
| `/solutions/digital-systems` | solution-digital-systems.html | uptime-gauge hero |
| `/solutions/data-analytics` | solution-data-analytics.html | insight+chart hero |
| `/solutions/ai-operations` | solution-ai-operations.html | workflow hero |
| `/on-demand` | ondemand.html | category-filter catalog |
| `/auth` | login.html | split screen, login + onboarding toggle — **HAS A BUG, see below** |

### Founder's landing fixes applied this session (all verified)
- Display type made **heavier + larger than the reference** (Fraunces 400→500, italic accent 300→400, sizes +8%) — the reference read too light. Body (Inter) unchanged.
- **Sticky nav fixed** — `.staxis-marketing` was `overflow-x: hidden` (creates a scroll container, breaks `position: sticky`); changed to `overflow-x: clip`.
- **Logos**: Brandfetch's Logo Link is NOT authorized for this key (redirects to their docs), so real logos use **local SVGs** in `public/logos/` (microsoft.svg = the 4-square, authored; google/zoho/cpanel from Simple Icons). Enlarged. "Governed by" trust strip kept its exact text + got logos/glyphs, moved directly below the hero. Suite strip ("Suites we run") also below hero with real logos.
- **Plan modal**: `PlanPrompt` auto-opens ~3s after load (once per session via sessionStorage), X to close, then the sticky bar takes over on scroll.

---

## ⚠️ ACTIVE BUG — fix this first next session

**`/auth` split screen is not full-bleed** — it renders centered with white/gradient
margins around it. Cause: `app/(auth)/layout.tsx` (lines ~35-42) wraps ALL auth
pages in `<div className="relative"><PageGradient /><div className="container flex
items-center justify-center min-h-screen py-16">{children}</div></div>`. The
`container` utility (95% width, centered) + `py-16` + `PageGradient` box in the
full-bleed split.

**Fix:** make `/auth` (and probably `/auth/google/complete`) bypass that wrapper.
Add a pathname check in the layout:
```tsx
"use client";
import { usePathname } from "next/navigation";
// ...
const pathname = usePathname();
if (pathname === "/auth") return <>{children}</>;   // full-bleed
// else keep the existing centered container for forgot-password/verify-code/etc.
```
(The discarded WIP stash had this `isSplitScreen` check — it was lost when that
stash was dropped.) After fixing, re-verify `/auth` fills edge-to-edge at desktop
+ mobile.

---

## Design system — how it's structured

- **`DESIGN.md`** (root) — tokens, type scale (with heavier weights), breakpoints, component catalog, two-surface rule, RN/Expo port plan.
- **Tokens:** STAXIS palette is a global Tailwind v4 `@theme` in `app/globals.css` (`bg-signal`, `text-ember`, … — namespaced, doesn't collide with shadcn). Radii/fonts stay in the scoped CSS.
- **Scoped CSS (critical — collisions are real):**
  - `app/marketing.css` — base marketing system, scoped `.staxis-marketing`. Uses `.mk-container` (NOT `.container`, which shadcn's globals.css owns as a 95%-width `@utility`).
  - `app/(marketing)/solutions/solution.css` — scoped `.solution-page`.
  - `app/(marketing)/on-demand/ondemand.css` — scoped `.ondemand-page`.
  - `app/(auth)/auth.css` — scoped `.staxis-auth`.
  - Scoping is load-bearing: `.faq`, `.trust-strip`, `.hero`, bare `section {}`, `--line` all differ per page-type. Never merge into one global scope.
- **Fonts:** `app/fonts.ts` (Fraunces with `axes:['opsz']` + italic, Inter, JetBrains Mono). Loaded per-layout so they preload only where used; the app/dashboard still uses Outfit.
- **Components:** `components/marketing/*`, `components/marketing/solution/*` (data-driven `SolutionPage` template + per-page data files), `components/marketing/OnDemandCatalog.tsx`, `components/auth/*` (StaxisAuth + StaxisLoginForm + StaxisRegisterForm), `components/ui-staxis/Button.tsx`.

### Auth specifics
- `/auth` = split screen with login ⟷ onboarding(register) toggle (deep-link `?view=register`), reusing the EXACT existing auth logic (schemas in `lib/zodSchema.tsx`, `POST /auth/login` & `/auth/register`, Turnstile, `setUser`, role/onboarding routing). Only the UI was rebuilt. Role tabs dropped. Google OAuth preserved.
- Register form ("onboarding") lives at `/auth?view=register`, NOT `/onboarding` — because the existing `/onboarding` route is the post-signup profile→company→plan flow that registration pushes into. **Open question: founder may want a distinct URL** (`/auth/register` or `/get-started`).
- The old `AuthContainer`/`LoginForm`/`RegisterForm` (shadcn) still exist unused — kept as the reference logic that was copied.

---

## Remaining work

1. **Fix the `/auth` full-bleed bug** (above) — first thing.
2. **App/dashboard screens** (6, no mockups exist — build in new style): client dashboard/billing/support, admin dashboard/subscribers/plans/tickets. Need a NEW dashboard shell in the STAXIS style (the current one is shadcn + old `staxis-app.css`).
3. **Mobile port (Task):** translate tokens/type into the Staxis-App (Expo) theme (NativeWind or StyleSheet); verify Fraunces italic/opsz on device.
4. Screens still needing designs from the founder: see `../design-reference/MISSING-DESIGNS.md` (29 uncovered routes; admin detail pages, onboarding flow, legal, auth sub-flows, blog).

## Open decisions for the founder
- `/auth` register route naming (keep `?view=register`, or `/auth/register` / `/get-started`).
- Two logo strips below the hero (Governed-by + Suites) — one may be redundant; founder to trim.
- Official Microsoft 365 / Google Workspace lockups — mine use Microsoft 4-square + Google "G" (exact product lockups aren't in open icon sets). Founder to supply SVGs into `public/logos/` if wanted.
- Whether to commit this branch (currently all uncommitted working-tree changes).

---

## Running it / gotchas

- **Preview:** `pnpm exec next start -p 3100` after `pnpm run build`. Port 3000 is often taken by an unrelated project (`TheMercyOfGod/backend`).
- **STALE-SERVER TRAP:** a lingering `next start` on 3100 serves an OLD `.next` and 404s new routes. If new routes 404, kill it: `powershell "(Get-NetTCPConnection -LocalPort 3100 -State Listen).OwningProcess" | ...taskkill /F`, then restart. Also stop any `next start` before `pnpm run build` (Windows `.next` file contention slows builds).
- **`pnpm run build` is the gate** (passes). `eslint` is noisy pre-existing debt — not a gate.
- Real backend URL is hardcoded in `next.config.ts` CSP `connect-src` — changing `NEXT_PUBLIC_BACKEND_URL` alone won't work (CSP gotcha, see CLAUDE.md).
- Backend role enum is only `CLIENT | ADMIN`; `roleNavMap` drift + the dead `use-role-redirect.ts` hook are documented in CLAUDE.md.
