# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

The Next.js 16 (App Router) frontend for **Staxis**, by Zionstand Digital Technologies. It talks to the NestJS API in the sibling `staxis-backend/` repo.

**Naming reality:** the product is Staxis, but this repo is named `zdt` and some copy/metadata still references Zionstand or older branding. They are the same thing.

It owns: marketing pages, auth screens, onboarding, the client dashboard, the admin dashboard, support tickets, billing, the audit questionnaire, blog (public + admin), and the notification sheet.

This file is the single source of truth for the repo. It supersedes the former `codebase.md`, whose content was folded in here and which was then deleted to stop the two from drifting. `AGENTS.md` is a thin pointer to this file for Codex and other agents.

**`README.md` is untouched create-next-app boilerplate. Ignore it entirely.**

**Frontend redesign (STAXIS editorial style).** The marketing home, `/solutions/*`, `/on-demand`, `/auth`, and both client/admin dashboards use the STAXIS design system documented in **`DESIGN.md`** (warm cream/ink, signal red, Fraunces display + Inter body + JetBrains Mono). Redesign CSS is scoped per page-type (`.staxis-marketing`, `.solution-page`, `.ondemand-page`, `.staxis-auth`, and `.staxis-app` for both dashboards) and the scoping is load-bearing — never merge scopes; marketing uses `.mk-container`, not shadcn's `.container`.

## Commands

Use **pnpm**, never npm or yarn.

```bash
pnpm install
pnpm dev                    # next dev (expects the backend on :8000 — see Local dev wiring)
pnpm run build              # next build (primary CI gate)
pnpm start                  # next start
pnpm run lint               # eslint . (see lint debt note below)
pnpm run test:payments      # Paystack checkout URL & reference safety checks
pnpm run test:dependencies  # braces@3.0.3 patch verification
pnpm run test:hardening     # open-redirect, auth-gate, DOMPurify, typography/proxy checks
node scripts/check-homepage-motion.cjs # verifies built SSR hero is ungated
```

**`pnpm run build` + the security/payment/motion scripts are the CI gates** (enforced in `.github/workflows/ci.yml`).

**Lint debt caveat:** `pnpm run lint` (`eslint .`) still reports pre-existing repo-wide issues (`no-explicit-any`, `set-state-in-effect`, unused vars). Don't treat a noisy repo-wide lint run as proof your targeted edit broke something, and avoid unrelated repo-wide lint refactors during feature work.

## Local dev wiring

The frontend and backend must agree on ports:

- `zdt/.env` → `NEXT_PUBLIC_BACKEND_URL=http://localhost:8000` (see `.env.example` for all required and optional variables)
- `staxis-backend/.env` → `PORT=8000` and `FRONTEND_URL=http://localhost:3000`

The backend's **code default is `10000`**, not 8000 (`main.ts`: `process.env.PORT || 10000`) — it only lands on 8000 because its `.env` says so.

## Architecture

### Repo shape

```
app/          App Router routes, layouts, error/not-found boundaries, and Route Handlers
components/   reusable UI + feature components (components/ui/* pruned to actively used primitives)
hooks/        auth guards, admin position guard, role redirect, signout, visibility-aware polling
lib/          api client, env parsing, SEO, DOMPurify sanitizer, safe-redirect, OAuth helpers, Sentry
store/        Zustand auth store
proxy.ts      Next.js 16 server-side cookie-presence gate for protected routes
public/       brand assets and static images
scripts/      security, payment checkout, dependency patch, and SSR motion verification scripts
```

`app/layout.tsx` sets metadata, loads `Fraunces` (`--font-display`), `Inter` (`--font-body`), and `JetBrains_Mono` (`--font-mono`) on `<html>`/`<body>`, and mounts theme/toaster providers. `JotformAgent` is scoped strictly to `app/(marketing)/layout.tsx` and `app/(root)/layout.tsx` (never mounted in admin, client dashboard, auth, or checkout). `app/robots.ts` and `app/sitemap.ts` handle SEO surfaces; `app/error.tsx`, `app/global-error.tsx`, and `app/not-found.tsx` handle resilience.

### Route inventory

**Marketing** — `app/(marketing)/`
`/` (home) · `/solutions/{business-it,digital-systems,data-analytics,ai-operations}` · `/on-demand` · `/on-demand/checkout` · `/on-demand/quote/[token]` · `/on-demand/track/[token]` · and `(company)`: `/about` · `/careers` · `/careers/[slug]` · `/case-studies` · `/contact` · `/ndpr` · `/sla`

The `[token]` routes are guest magic-link surfaces — a lead approves a quote or pays for an order with no account (disallowed in `robots.ts`).

**Public** — `app/(root)/`
`/blog` · `/blog/[slug]` · `/audit` (public questionnaire; Make.com forwarding happens server-side on `staxis-backend`) · `/privacy` · `/terms`

**Auth** — `app/(auth)/`
`/auth` · `/forgot-password` · `/verify-code` · `/verify-email` · `/new-password` · `/new-password/success` · `/auth/google/complete`

**Onboarding** — `app/(onboarding)/`
`/onboarding` — 3-step stepper under `onboarding/_components/*`

**Client dashboard** — `app/(user)/`
`/dashboard` · `/billing` · `/billing/renew` · `/support` · `/support/[id]` · `/services` (On-Demand) · `/services/new` · `/services/[id]` · `/services/orders/[id]` · `/it-manager` · `/settings` (`/analytics` currently redirects to `/dashboard` until real analytics ship)

**Admin dashboard** — `app/(a)/`, namespaced under `/a/*`
`/a/dashboard` · `/a/subscribers` · `/a/subscribers/[id]` · `/a/plans` · `/a/plans/manage` · `/a/services` · `/a/requests` · `/a/requests/[id]` · `/a/orders` · `/a/orders/[id]` · `/a/payments` · `/a/tickets` · `/a/tickets/[id]` · `/a/blog` · `/a/blog/new` · `/a/blog/[id]` · `/a/seo` · `/a/broadcast` · `/a/broadcast/new` · `/a/holidays` · `/a/careers` · `/a/data-requests` · `/a/audit` · `/a/audit/[id]` · `/a/audit/questions` · `/a/audit/thresholds` · `/a/contact` · `/a/contact/[id]` · `/a/team`

**Route Handlers** — `app/api/`
- `app/api/auth/google/start` — sets an HttpOnly CSRF `state` cookie (`_g_oauth_state`) and redirects to Google OAuth
- `app/api/auth/callback/google` — verifies `state`, exchanges `code` with backend `/auth/google/exchange`, sets `sameSite: "lax"` HttpOnly auth cookies + `_g_user` hydration cookie, redirects to `/auth/google/complete`
- `app/api/revalidate` — secret-authenticated (`x-revalidate-secret`, `timingSafeEqual`) on-demand ISR revalidation endpoint triggered by `staxis-backend` when admins edit plans, blog, SEO, or careers

### Ticket flows split by audience

| UI | Page | Backend routes |
|---|---|---|
| User | `app/(user)/support/[id]/page.tsx` | `/tickets/my/*` |
| Admin | `app/(a)/a/tickets/[id]/page.tsx` | `/tickets/admin/*` |

### Auth, Proxy Gate & Cookies

The backend sets HTTP-only `accessToken` / `refreshToken` cookies (`sameSite: "lax"` in production, scoped via `COOKIE_DOMAIN=.zionstand.com`). `lib/api.ts` exports the shared Axios instance with `withCredentials: true`, single-flight 401 refresh queueing, sanitized `/auth?why=...` reason codes (never raw API URLs), and `publicFetch` (600s ISR fallback + on-demand tag revalidation).

- **`proxy.ts` (Next.js 16 middleware):** Checks `accessToken`/`refreshToken` cookie presence on protected routes (`/dashboard`, `/a/*`, `/onboarding`, `/billing/*`, `/support/*`, `/services/*`, `/it-manager`, `/settings`, `/analytics`) and redirects unauthenticated requests to `/auth?next=...` before client bundles mount.
- **`app/api/auth/callback/google/route.ts` & `/auth/google/complete`:** `COOKIE_DOMAIN` must match `staxis-backend`'s `COOKIE_DOMAIN` exactly. `dest` is strictly validated via `lib/safe-redirect.ts` (relative `/` path only; blocks `//`, protocol URLs, backslashes). `useRoleRedirect` skips `/auth/google/complete` to avoid redirect races.
- **Session state:** `store/useAuth.tsx` (persisted Zustand store under `auth-user`). Always wait for `_hasHydrated` before client redirect decisions.
- **Guards:** `hooks/use-auth-guard.ts` protects client/admin layouts; `hooks/use-admin-position-guard.ts` **fails closed** when `adminPosition` is missing and returns `{ allowed }` — every guarded admin page must gate `useEffect` fetches on `if (!allowed) return;`. `hooks/use-role-redirect.ts` is live and handles authenticated redirects from `/auth`.

### The dashboard shell, Navigation & Notifications

The live shell is **`components/staxis-shell/StaxisShell.tsx`** (shared by `app/(user)/layout.tsx` and `app/(a)/layout.tsx`). `ADMIN_NAV` enforces `allowedPositions` matching backend RBAC (including `/a/contact` and `SUPER_ADMIN`-only `/a/team`). The old orphaned nav files (`lib/getNavByRole.ts`, `constants/roleNavMap.ts`, `constants/nav-links.ts`, `constants/plans.ts`) have been deleted.

- **Notifications are sheet-only** (`components/notifications/notification-sheet.tsx`, with `inert`, Escape handling, keyboard-accessible rows, and touch-visible actions).
- **Visibility-aware polling:** Both `hooks/use-unread-count.ts` (30s) and `hooks/use-attention-counts.ts` (60s) **pause completely when `document.visibilityState === "hidden"`** and refresh immediately when returning to visible, avoiding idle database wakeups on background tabs.
- **HTML sanitization:** Broadcast preview HTML uses DOMPurify via `lib/sanitize-html.ts` (blocking `data:image/svg+xml`, `javascript:`, and unsafe CSS `url()`).

### Environment & Observability

See `.env.example` for the full variable list. `lib/env.ts` validates required client env vars (`NEXT_PUBLIC_BACKEND_URL`, `NEXT_PUBLIC_FRONTEND_URL`, `NEXT_PUBLIC_SUPPORT_EMAIL_ADDRESS`, `NEXT_PUBLIC_SUPPORT_PHONE_NUMBER`, `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`; `NEXT_PUBLIC_PAYSTACK_KEY` has been removed). Optional Sentry scaffolding lives in `instrumentation.ts`, `instrumentation-client.ts`, and `lib/sentry.ts` (strictly no-op when `NEXT_PUBLIC_SENTRY_DSN` / `SENTRY_DSN` is unset).

## Gotchas

- **The CSP in `next.config.ts` hardcodes the backend origin (`connect-src`).** Changing `NEXT_PUBLIC_BACKEND_URL` without updating `next.config.ts` causes the browser to block API requests silently.
- **`testLogincredentials.txt`** is gitignored and untracked — keep it that way.
- **Cross-Platform Roadmap (Phase 3 Merge):** The long-term architecture merges `staxis-portal-frontend` into this Next.js app (with TanStack Query + unified shell) backed by a unified NestJS/Prisma `staxis-backend` on a single NeonDB. Coordinate any new Portal-overlapping work (tickets, billing, managed services) with `staxis-backend` and `staxis-portal-*` before duplicating models.

