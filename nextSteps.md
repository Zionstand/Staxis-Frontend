# nextSteps.md — zdt (Staxis frontend redesign)

Continuation doc for the STAXIS frontend rebuild. Read this first when resuming.

**Last updated:** 2026-07-18 · **Branch:** `redesign/landing-page` (redesign work is COMMITTED as `266959e "UI Redesign"`; the `/auth` full-bleed fix below is applied but not yet committed) · **Dev preview:** `next start -p 3100` (see "Running it")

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

## Present snapshot — what's LIVE (8 of 14 reference screens + 2 new pages)

All build static, console-clean, verified pixel-accurate vs the reference:

| Route | Source | Notes |
|---|---|---|
| `/` (landing) | index.html | + founder's fixes (below) |
| `/solutions/business-it` | solution-business-it.html | template for the 4 |
| `/solutions/digital-systems` | solution-digital-systems.html | uptime-gauge hero |
| `/solutions/data-analytics` | solution-data-analytics.html | insight+chart hero |
| `/solutions/ai-operations` | solution-ai-operations.html | workflow hero |
| `/on-demand` | ondemand.html | category-filter catalog |
| `/auth` | login.html | split screen, login + onboarding toggle — full-bleed bug FIXED (see below) |
| `/about` | *(no mockup — new style)* | company page; built 2026-07-18 in `.about-page` scope |
| `/contact` | *(no mockup — new style)* | contact methods + mailto form (`ContactForm`); `.contact-page` scope |

### Founder's landing fixes applied this session (all verified)
- Display type made **heavier + larger than the reference** (Fraunces 400→500, italic accent 300→400, sizes +8%) — the reference read too light. Body (Inter) unchanged.
- **Sticky nav fixed** — `.staxis-marketing` was `overflow-x: hidden` (creates a scroll container, breaks `position: sticky`); changed to `overflow-x: clip`.
- **Logos**: Brandfetch's Logo Link is NOT authorized for this key (redirects to their docs), so real logos use **local SVGs** in `public/logos/` (microsoft.svg = the 4-square, authored; google/zoho/cpanel from Simple Icons). Enlarged. "Governed by" trust strip kept its exact text + got logos/glyphs, moved directly below the hero. Suite strip ("Suites we run") also below hero with real logos.
- **Plan modal**: `PlanPrompt` auto-opens ~3s after load (once per session via sessionStorage), X to close, then the sticky bar takes over on scroll.

---

## ✅ RESOLVED — `/auth` full-bleed bug (2026-07-18)

**Was:** the `/auth` split screen rendered centered with white/gradient margins,
and `PageGradient`'s dashed **grid pattern** leaked around it (the "extra white
background grid" the founder reported). Cause: `app/(auth)/layout.tsx` wrapped ALL
auth pages in `<div className="relative"><PageGradient /><div className="container
… min-h-screen py-16">{children}</div></div>` — the `container` (95% width) + `py-16`
+ `PageGradient` (blue gradient + 20px dashed grid) boxed in the full-bleed split.

**Fix (applied):** the layout now early-returns `<>{children}</>` for
`pathname === "/auth"` so the split renders edge-to-edge, while the legacy sub-pages
(forgot-password, verify-code, new-password, /auth/google/complete) keep the
centered `container` + `PageGradient` they were designed for.

**Verified:** `pnpm run build` passes; SSR HTML for `/auth` has zero
`container`/`from-blue-50`/grid `linear-gradient` markers, while `/forgot-password`
still has all three. Live preview: `http://localhost:3100/auth`. NOTE: a live
visual screenshot is still pending — the Chrome extension was disconnected and the
gstack `browse.exe` is broken on this box, so the founder should eyeball it once.

---

## Design system — how it's structured

- **`DESIGN.md`** (root) — tokens, type scale (with heavier weights), breakpoints, component catalog, two-surface rule, RN/Expo port plan.
- **Tokens:** STAXIS palette is a global Tailwind v4 `@theme` in `app/globals.css` (`bg-signal`, `text-ember`, … — namespaced, doesn't collide with shadcn). Radii/fonts stay in the scoped CSS.
- **Scoped CSS (critical — collisions are real):**
  - `app/marketing.css` — base marketing system, scoped `.staxis-marketing`. Uses `.mk-container` (NOT `.container`, which shadcn's globals.css owns as a 95%-width `@utility`).
  - `app/(marketing)/solutions/solution.css` — scoped `.solution-page`.
  - `app/(marketing)/on-demand/ondemand.css` — scoped `.ondemand-page`.
  - `app/(marketing)/(company)/company.css` — scoped `.about-page` / `.contact-page` (imported by the `(company)` group layout).
  - `app/(auth)/auth.css` — scoped `.staxis-auth`.
  - Scoping is load-bearing: `.faq`, `.trust-strip`, `.hero`, bare `section {}`, `--line` all differ per page-type. Never merge into one global scope.
- **Fonts:** `app/fonts.ts` (Fraunces with `axes:['opsz']` + italic, Inter, JetBrains Mono). Loaded per-layout so they preload only where used; the app/dashboard still uses Outfit.
- **Components:** `components/marketing/*`, `components/marketing/solution/*` (data-driven `SolutionPage` template + per-page data files), `components/marketing/OnDemandCatalog.tsx`, `components/auth/*` (StaxisAuth + StaxisLoginForm + StaxisRegisterForm), `components/ui-staxis/Button.tsx`.

### Auth specifics
- `/auth` = split screen with login ⟷ onboarding(register) toggle (deep-link `?view=register`), reusing the EXACT existing auth logic (schemas in `lib/zodSchema.tsx`, `POST /auth/login` & `/auth/register`, Turnstile, `setUser`, role/onboarding routing). Only the UI was rebuilt. Role tabs dropped. Google OAuth preserved.
- Register form ("onboarding") lives at `/auth?view=register`, NOT `/onboarding` — because the existing `/onboarding` route is the post-signup profile→company→plan flow that registration pushes into. **Open question: founder may want a distinct URL** (`/auth/register` or `/get-started`).
- The old `AuthContainer`/`LoginForm`/`RegisterForm` (shadcn) still exist unused — kept as the reference logic that was copied.

---

## Marketing link audit (2026-07-18)

Swept all 8 redesigned screens for dead/placeholder links. No 404s, no auth/no-go
leaks, no lorem/TODO copy. Fixed the placeholder (`#`) CTAs:

- **DONE — wired:** plan-tier "get this plan" CTAs (solution pages) + all add-on
  "Add" buttons (home + solution) → `/auth?view=register` (can't pay without an
  account). Footer on-demand column (6 links) → `/on-demand`. Solution "Chat with
  us first" → `/contact`. Footer About → `/about`, Contact → `/contact`. PromoBar
  "See details" → `/audit`.
- **DONE — built:** `/about` + `/contact` (new style, `(company)` group).

### ⏳ Parked punch-list — dead `#` links still needing their pages
Approach agreed: build in new style with **on-brand copy + clearly-marked DRAFT
legal** (no founder content dependency). Build after the dashboards.

| Dead link (location) | Page to build |
|---|---|
| Footer "Careers" (`#`) | `/careers` |
| Footer "Case studies" (`#stories`) + SolutionPage "Read the full story" / "More case studies" (`SolutionPage.tsx` ~242/245, `#`) | `/case-studies` (+ detail) |
| Footer "SLA agreement" (`#`) | `/sla` (DRAFT legal) |
| Footer "NDPR compliance" (`#`) | `/ndpr` (DRAFT legal) |
| Old `components/Footer.tsx:88` (`#`) | old footer on un-redesigned /blog,/privacy,/terms,/audit — low priority |

## Remaining work

1. ~~Fix the `/auth` full-bleed bug~~ — DONE (2026-07-18).
2. ~~Wire placeholder CTAs + build /about, /contact~~ — DONE (2026-07-18, see audit above).
3. **App/dashboard screens — NEXT.** ⚠️ Correction: mockups **DO** now exist in
   `design-reference/` (dated Jul 16): `client-dashboard.html`, `client-billing.html`,
   `client-support.html`, `admin-dashboard.html`, `admin-plans.html`,
   `admin-subscribers.html`, `admin-tickets.html` (+ detail pages listed in
   MISSING-DESIGNS Tier 1). Reproduce these, not "build in new style from scratch."
   Still need a NEW dashboard shell in the STAXIS style (current live shell is shadcn
   `SidebarProvider` + `app-sidebar.tsx` + `site-header.tsx`; the old `staxis-shell.tsx`
   WIP was dropped and no longer exists). Shell is shared by `(user)` + `(a)` layouts.
4. **Parked marketing pages** (careers / case-studies / sla / ndpr — see punch-list above).
5. **Mobile port (Task):** translate tokens/type into the Staxis-App (Expo) theme.
6. Other uncovered routes + founder-design needs: see `../design-reference/MISSING-DESIGNS.md`.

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
