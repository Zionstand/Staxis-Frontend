# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

The Next.js 16 (App Router) frontend for **Staxis**, by Zionstand Digital Technologies. It talks to the NestJS API in the sibling `staxis-backend/` repo.

**Naming reality:** the product is Staxis, but this repo is named `zdt` and some copy/metadata still references Zionstand or older branding. They are the same thing.

It owns: marketing pages, auth screens, onboarding, the client dashboard, the admin dashboard, support tickets, billing, the audit questionnaire, blog (public + admin), and the notification sheet.

This file is the single source of truth for the repo. It supersedes the former `codebase.md`, whose content was folded in here and which was then deleted to stop the two from drifting. `AGENTS.md` is a thin pointer to this file for Codex and other agents.

**`README.md` is untouched create-next-app boilerplate. Ignore it entirely.**

**Frontend redesign in progress (STAXIS editorial style).** The marketing home, `/solutions/*`, `/on-demand`, and `/auth` have been rebuilt to match the static mockups in `../design-reference/` (warm cream/ink, signal red, Fraunces + JetBrains Mono) — committed as `266959e "UI Redesign"` on branch `redesign/landing-page`. The design system's source of truth is **`DESIGN.md`**; the running status + what's next is in **`nextSteps.md`** (read it first when resuming redesign work). Redesign CSS is scoped per page-type (`.staxis-marketing`, `.solution-page`, `.ondemand-page`, `.staxis-auth`) and the scoping is load-bearing — never merge scopes; marketing uses `.mk-container`, not shadcn's `.container`. The dashboards have NOT been redesigned yet.

## Commands

Use **pnpm**, never npm or yarn.

```bash
pnpm install
pnpm dev            # next dev  (expects the backend on :8000 — see Local dev wiring)
pnpm run build      # next build
pnpm start          # next start
pnpm exec eslint .  # see the lint caveat below
```

**`pnpm run build` passes** (verified 2026-07-17, including the in-progress `StaxisShell` changes in the working tree). Use it as the real gate.

**Lint is not a clean gate.** `pnpm exec eslint .` reports many pre-existing, repo-wide issues (`no-explicit-any`, `set-state-in-effect`, unused vars, purity warnings). This is existing debt — a noisy lint run does not mean your change broke something. Don't treat lint-clean as the current baseline, and don't get drawn into repo-wide lint cleanup while doing a feature change.

Note `package.json`'s `lint` script is bare `eslint` (no target), so `pnpm run lint` does nothing useful — use `pnpm exec eslint .`.

## Local dev wiring

The frontend and backend must agree on ports:

- `zdt/.env` → `NEXT_PUBLIC_BACKEND_URL=http://localhost:8000` (the production URL sits commented out above it)
- `staxis-backend/.env` → `PORT=8000` and `FRONTEND_URL=http://localhost:3000`

The backend's **code default is `10000`**, not 8000 (`main.ts`: `process.env.PORT || 10000`) — it only lands on 8000 because its `.env` says so. A backend started without that `.env` will bind 10000 and every frontend request will fail.

## Architecture

### Repo shape

```
app/          App Router routes and layouts
components/   reusable UI + feature components (components/ui/* = 56 shadcn/base-ui primitives)
constants/    nav config (nav-links.ts, roleNavMap.ts), plans.ts
hooks/        auth guards, signout, unread count, mobile
lib/          api client, env parsing, SEO, notification + blog helpers, zod schemas, utils
store/        Zustand auth store
public/       brand assets and static images
```

`app/layout.tsx` sets metadata, fonts, theme provider, toaster, and a Jotform script. `app/robots.ts` and `app/sitemap.ts` handle SEO surfaces; `lib/seo.ts` has the helpers.

### Route inventory

Verified against `next build` output on 2026-07-17.

**Public** — `app/(root)/`
`/` (marketing home) · `/blog` · `/blog/[slug]` · `/audit` (public questionnaire) · `/privacy` · `/terms`

**Auth** — `app/(auth)/`
`/auth` (login/register entry) · `/forgot-password` · `/verify-code` · `/new-password` · `/new-password/success` · `/auth/google/complete`

**Onboarding** — `app/(onboarding)/`
`/onboarding` — split into profile, company, plan, and summary components under `onboarding/_components/*`

**Client dashboard** — `app/(user)/`
`/dashboard` · `/billing` · `/support` · `/support/new` · `/support/[id]` · `/it-manager` · `/settings` · `/analytics` (partially placeholder)

**Admin dashboard** — `app/(a)/`, namespaced under `/a/*`
`/a/dashboard` · `/a/subscribers` · `/a/subscribers/[id]` · `/a/plans` · `/a/tickets` · `/a/tickets/[id]` · `/a/blog` · `/a/blog/new` · `/a/blog/[id]` · `/a/seo` · `/a/broadcast` · `/a/broadcast/new` · `/a/audit` · `/a/audit/[id]` · `/a/audit/questions` · `/a/audit/thresholds` · `/a/team`

**Route Handler** — `app/api/auth/callback/google` (the only one; see below)

### Ticket flows split by audience

The user and admin ticket UIs hit **different backend routes**, and notification deep links must respect that split:

| UI | Page | Backend routes |
|---|---|---|
| User | `app/(user)/support/[id]/page.tsx` | `/tickets/my/*` |
| Admin | `app/(a)/a/tickets/[id]/page.tsx` | `/tickets/admin/*` |

### API helpers

- `lib/api.ts` — core Axios client: `fetchData`, `postData`, `updateData`, `deleteData`, `uploadFile`, plus `publicFetch`.
- `lib/notification-api.ts` — notification types, helpers, deep-link logic.
- `lib/blog-api.ts` — blog fetching.
- `lib/seo.ts` — SEO helpers. `lib/utils.ts` — shared formatting. `lib/zodSchema.tsx` — form schemas.

The notification contract from the backend carries: `id`, `type`, `title`, `message`, `isRead`, `readAt`, `metadata`, `userId`, `companyId`, `recipientType`, `createdAt`.

### Auth is cookie-based, not bearer-token

The backend sets HTTP-only `accessToken` / `refreshToken` cookies. The frontend never reads them and never stores tokens in localStorage.

`lib/api.ts` exports a shared Axios instance with `baseURL = NEXT_PUBLIC_BACKEND_URL` and **`withCredentials: true`** — that flag is essential; without it the browser won't send cookies to the backend origin and every authenticated request 401s.

The response interceptor:
- On **401**, attempts `POST /auth/refresh` once (`_retry` flag), queueing concurrent failures behind a single refresh (`isRefreshing` + `failedQueue`) so a burst of 401s triggers one refresh, not N.
- If refresh fails → clears the Zustand store and hard-redirects to `/auth`.
- Skips all of this for `PUBLIC_ROUTES` (login/register/forgot-password/refresh), so a bad password doesn't trigger a refresh loop.
- Also clears the session when the message is **exactly** `"Unauthorized"` or `"Forbidden"` — deliberately narrow, because business-logic 403s carry custom messages and must *not* log the user out.

Helpers: `fetchData`, `postData`, `updateData`, `deleteData`, `uploadFile`, plus **`publicFetch`** — a plain `fetch` (with `revalidate: 60`) used for public data so it never trips the auth interceptor or redirect.

### Google OAuth is the one server-side route

`app/api/auth/callback/google/route.ts` is the **only** Route Handler in the app. It exchanges the OAuth `code` with the backend's `/auth/google/exchange`, then sets the auth cookies itself and redirects to `/auth/google/complete`, an intermediate client page that hydrates the Zustand store before forwarding to the final destination.

In production it sets `Domain=.zionstand.com` on the cookies, because the frontend (`staxis.zionstand.com`) and backend (`api-staxis.zionstand.com`) are different subdomains and the cookies must be visible to both. It also drops a **readable, 60-second `_g_user` cookie** purely so the completion page can hydrate the store — that one is intentionally not HTTP-only.

### Session state

`store/useAuth.tsx` — a Zustand store persisted under the `auth-user` key, holding the current `User` (including `role` and `adminPosition`).

It tracks **`_hasHydrated`**, and this matters: guards must wait for it before deciding anything, or they'll redirect authenticated users to `/auth` on every refresh while the persisted state is still loading. `useAuthGuard` returns `isReady: _hasHydrated && !!user`, and layouts render `null` until then.

### Guards

- `hooks/use-auth-guard.ts` — protects both dashboard layouts. Detects the admin area with `pathname.startsWith("/a")`, pushes clients out of admin routes and admins out of client routes. `/settings` is a deliberate shared exemption.
- `hooks/use-admin-position-guard.ts` — enforces `adminPosition` (`SUPER_ADMIN | ADMIN | MODERATOR`) separately from role.

### The dashboard shell

Both `app/(user)/layout.tsx` and `app/(a)/layout.tsx` are byte-identical and render one shared shell, so **any shell change hits both audiences**.

The **live shell is the shadcn one**: `SidebarProvider` + `components/app-sidebar.tsx` + `components/site-header.tsx`. An earlier WIP `components/staxis-shell.tsx` refactor was NOT kept — that file no longer exists, and the layouts import the old shell (verified 2026-07-18, working tree clean). Building a NEW dashboard shell in the STAXIS editorial style is planned future work (see `nextSteps.md`); marketing/auth/solutions/on-demand were redesigned, the dashboards were not.

### Navigation

`lib/getNavByRole.ts` resolves sidebar items from `constants/nav-links.ts` via `constants/roleNavMap.ts`, then filters admin links by `adminPosition` against each link's `allowedRoles`. See the role-drift gotcha below before touching this.

### Notifications are sheet-only

There is **no `/a/notifications` or `/notifications` page** — this is intentional, and still true. The sheet opens from the sidebar via `components/sidebar-notification-trigger.tsx` → `components/notifications/notification-sheet.tsx`. `hooks/use-unread-count.ts` polls the unread count every 30s. `lib/notification-api.ts` owns the types and deep-link logic.

Deep links differ by audience and must stay that way — the two audiences hit different backend routes (`/tickets/my/*` vs `/tickets/admin/*`):

| Notification | Destination |
|---|---|
| User ticket | `/support/[ticketId]` |
| Admin ticket | `/a/tickets/[ticketId]` |
| Billing types | `/billing` |

### Environment

`lib/env.ts` validates env at runtime with `@t3-oss/env-nextjs` + Zod. Every var is `NEXT_PUBLIC_*` (client-side): `NEXT_PUBLIC_BACKEND_URL`, `NEXT_PUBLIC_FRONTEND_URL`, `NEXT_PUBLIC_SUPPORT_EMAIL_ADDRESS`, `NEXT_PUBLIC_SUPPORT_PHONE_NUMBER`, `NEXT_PUBLIC_PAYSTACK_KEY`, `NEXT_PUBLIC_MAKE_AUDIT_WEBHOOK_URL` (optional), `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`.

Adding a var means updating **both** the `client` schema and the `experimental__runtimeEnv` map, or it won't be available at runtime.

### Stack

React 19 · TypeScript · Tailwind CSS 4 · shadcn/base-ui primitives in `components/ui/*` (56 of them) · Zustand · React Hook Form + Zod (`lib/zodSchema.tsx`) · Axios · Framer Motion · TipTap (rich text) · Recharts · Sonner · Tabler + Lucide icons · `react-paystack` · Turnstile. Path alias is `@/*` → repo root.

## Gotchas

### Role naming has drifted from the backend — and a fallback is load-bearing

The backend's `Role` enum is **only `CLIENT | ADMIN`**. The frontend disagrees:

- `constants/roleNavMap.ts` declares `ADMINISTRATOR | USER | SUPER_ADMIN | ADMIN` — **`CLIENT` is not a key**. Every real client user misses the map and lands on `getNavByRole`'s `?? userNavLinks` fallback. That fallback is the *only* reason client navigation works. Removing it as "dead code" would break nav for every non-admin user.
- `ADMINISTRATOR` and `USER` are dead keys that no live user can ever match.
- `components/app-sidebar.tsx` still checks `role === "ADMINISTRATOR"` (a dead key no live user matches).
- `useAuthGuard` and `components/UserDropdown.tsx` are the ones that get it right (`role === "ADMIN"`, with a `CLIENT` config key).

Fix this deliberately as one pass against the backend enum — don't half-migrate it while doing something else.

### `hooks/use-role-redirect.ts` is dead code from a different product

It is called in `app/(auth)/layout.tsx`, but it is a **guaranteed no-op**: it early-returns on `if (!user || !user.schoolId)`, and `schoolId` exists nowhere else in the codebase — it is not on the `User` type. It is leftover from a school-management template, mapping roles like `TEACHER`, `STUDENT`, `PARENT`, `BURSAR`, `EXAM_OFFICER` to routes (`/t/dashboard`, `/s/dashboard`, …) that don't exist here.

Consequence: **a logged-in user visiting `/auth` is never redirected to their dashboard**, which is what this hook was presumably meant to do. Even if `schoolId` existed, `getDashboardPath` has no `ADMIN` or `CLIENT` key and would return `"/"`. Rewrite it against the real roles or delete it — but don't assume it currently does anything.

### The CSP hardcodes the backend origin

`next.config.ts` ships a strict Content-Security-Policy. Its `connect-src` names `https://api-staxis.zionstand.com` literally (plus `http://localhost:8000` in dev only). **Changing `NEXT_PUBLIC_BACKEND_URL` is not enough** — point the API somewhere new without editing the CSP and every request is blocked by the browser, with no server-side error to show for it.

The same applies to new third-party embeds: Jotform, Paystack, Turnstile, Google Fonts, and the R2 bucket are each explicitly allow-listed. `frame-ancestors 'none'` and `X-Frame-Options: DENY` mean this app can never be iframed.

### Other

- The dashboard shell is shared by both admin and client layouts, so shell/notification changes hit both audiences at once.
- `testLogincredentials.txt` sits in the repo root. It is correctly gitignored and untracked — keep it that way; don't commit it.
- Images are restricted by `next.config.ts` `remotePatterns` to the R2 bucket and `lh3.googleusercontent.com`. A new image host needs an entry there *and* in the CSP `img-src`.
