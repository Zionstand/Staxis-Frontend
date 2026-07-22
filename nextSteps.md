# nextSteps.md — zdt (Staxis frontend redesign)

Continuation doc for the STAXIS frontend rebuild. Read this first when resuming.

**Last updated:** 2026-07-20 · **Branch:** `redesign/landing-page` (HEAD = `e992a96`, the merge; everything in the section below is UNCOMMITTED working-tree change) · **Dev preview:** `next start -p 3100` (see "Running it")

---

## 🟢 PRESENT SNAPSHOT (2026-07-20, session 3) — the migration is COMPLETE

**`app/` now contains ZERO shadcn imports.** Every route is on the STAXIS design
system. `pnpm exec tsc --noEmit` exits 0; `pnpm run build` exits 0 (55 static
pages, no CSS warnings).

### Why this session existed
The `e992a96` merge accepted incoming versions that **regressed** several
screens, and the previous `nextSteps.md` overstated what was done — it claimed
`/blog/[slug]` "needed nothing" because the check only grepped for hardcoded
Tailwind colour classes and never looked for shadcn *markup*. Same family of
false-positive as the `mk-container` trap. **When auditing design coverage,
grep for `@/components/ui/` imports, not just colours.**

### Converted this session
| What | Detail |
|---|---|
| `/blog/[slug]` | `PostContent.tsx` off shadcn `Badge`/`Button`/`PageHeader`/`.container`. The `.post-*` classes were already waiting in `blog.css`; added article prose (Fraunces headings, red dot list markers, signal links, ink code blocks) scoped to `.post-body` so shared `styles/tiptap.css` — which the ADMIN editor uses — stays untouched. |
| Onboarding step forms | All 5 (`ProfileForm`, `CompanyForm`, `PlanForm`, `PlanSummary`, `BundleSection`) → RHF `register` + STAXIS classes, following the `(user)/settings/_components` precedent. New form/plan/bundle/summary CSS in `onboarding.css`. |
| 8 merge-brought pages | admin `/a/orders`(+`[id]`), `/a/requests`(+`[id]`), `/a/services`; client `/services`(+`new`,`[id]`). New scoped CSS with prefixes **`ord-`, `req-`, `asvc-`, `csvc-`**. `svc-*` was NOT used — `on-demand/ondemand.css` owns it. |
| `/a/plans/manage` | **Fully rewritten natively** (was the deliberate hold-out). See the @dnd-kit note below. New prefix **`pmg-`**. |
| `/analytics` | Restyled, charts kept (founder's call). **Rebuilt off recharts** onto the app's hand-built idiom — reuses shared `.bar-chart`, plus a new SVG line chart in `analytics.css` (prefix **`an-`**). Data is still illustrative, now labelled "Sample data" on the page. |

### 🔑 @dnd-kit — read before touching `/a/plans/manage` again
Pinned: `@dnd-kit/core 6.3.1`, `sortable 10.0.0`, `utilities 3.2.2`. These are the
older-generation packages (a newer `@dnd-kit/react` exists) but their peerDep is
`react >=16.8.0`, so they are fine on React 19. **Deliberately NOT migrated** —
that's a separate change with its own risk.

There are TWO independent sortable systems on that page: tracks
(`PATCH /admin/plans/tracks/reorder`) and plans-within-a-track
(`PATCH /admin/plans/reorder`). **Four invariants — drop any one and dragging
breaks silently, with no error and no type error:**
1. `ref={setNodeRef}` on the OUTERMOST element of each sortable item.
2. Inline `style` keeping BOTH `CSS.Transform.toString(transform)` AND
   `transition`. A CSS class cannot replace this, and no stylesheet may set
   `transform`/`transition` on those elements or it fights the inline style.
3. `{...attributes} {...listeners}` on the handle **plus `touch-action: none`**.
   Without it, mouse drag works and TOUCH drag silently fails.
4. `SortableContext items` ids exactly matching `useSortable({id})`, stable keys.

All four verified by grep after the rewrite. `setActivatorNodeRef` is still
unused — left that way on purpose to preserve behaviour.

### Deleted this session — 37 files of old design (all verified 0 importers first)
- **`app/(root)/(home)/` — the entire old landing page** (20 components, no
  `page.tsx`, no route, zero external imports). The live landing is
  `app/(marketing)/page.tsx`. This orphan tree is the most likely reason the
  merge regressed the design; it is gone so it cannot come back.
- `app/(auth)/_components/{LoginForm,RegisterForm,Logo}.tsx`
- `app/(user)/dashboard/_components/DashboardDetails.tsx`,
  `app/(user)/support/_components/TicketCard.tsx`
- Old shadcn shell: `components/{app-sidebar,site-header,nav-main,nav-secondary,`
  `nav-user,sidebar-notification-trigger,MobileNavbar,DateSelector,ThemeToggle,`
  `TwoFactorVerifyModal,UserDropdown,PageHeader}.tsx`

### ⚠️ Awaiting founder verification (cannot be self-verified)
`/a/plans/manage` — founder to test: drag a track then reload; expand a track and
drag a plan then reload (separate endpoint, fails independently); **both on a
phone** (touch is the silent failure mode); and the bundle plan-picker, which had
to become a `createPortal` popover because `.modal` is a scrolling, transformed
container that would clip an in-flow one.

---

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
  - `app/(user)/staxis-app.css` — scoped `.staxis-app` (the DASHBOARD app surface). **Auto-ported** from `design-reference/staxis-app.css` via `scratchpad/scope-css.js` (prefixes every selector; `:root`/`html`/`body`→`.staxis-app`). Regenerate with that script if the reference changes — don't hand-edit.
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

## Dashboard build (2026-07-18) — CLIENT phase, in progress

Decisions locked with founder: client dashboard first; `/support/new` **deleted**,
use a ticket **modal**; app surface **switches to STAXIS fonts** (Fraunces/Inter/Mono,
not Outfit); `/analytics` stays **disabled** (nav "Soon"). Scope = **UI only**; the
data layer is already wired — reuse it, don't rewrite. Founder tests actual button
behaviour (ticket create, Paystack, etc.); agent only fixes what blocks the frontend.

### DONE — foundation (builds green; `/dashboard` serves 200)
- **Scoped app CSS**: `app/(user)/staxis-app.css` (`.staxis-app`), auto-ported (see scoped-CSS list).
- **New shell**: `components/staxis-shell/StaxisShell.tsx` — sidebar + topbar + mobile drawer,
  role-aware (`variant="client"|"admin"`), reuses `useAuth`, `useSignout`, `useUnreadCount`,
  and the existing `NotificationSheet`. Client nav hardcoded to match the mockup.
- **Client layout rewired**: `app/(user)/layout.tsx` now renders `<StaxisShell>` inside
  `.staxis-app` + the STAXIS font vars, keeping `useAuthGuard`. (Admin `(a)/layout.tsx`
  still on the OLD shadcn shell — untouched, so admin can't break.)
- **`/dashboard` rebuilt** to `client-dashboard.html` (greeting, past-due banner, quick
  actions, 4 metrics, billing-history card, plan-benefits + SLA), reusing `GET /user/dashboard`.

⚠️ **Verify limitation:** dashboard is auth-gated (layout returns null until hydrated) and
the browser/screenshot tools are down on this box — founder must **log in to eyeball it**.
Old shell files (`app-sidebar.tsx`, `site-header.tsx`, `nav-*`) still used by admin — keep
until admin migrates.

### DONE — client screens (2026-07-18, UI only; type-clean)
- **`/billing`** rebuilt to `client-billing.html` (amount-due hero, subscription summary, invoice
  history from `GET /user/dashboard` transactions). Honest: no fabricated saved cards — the
  hero's right panel is a Paystack panel. Scoped `billing.css` (pay-hero). The old plan-selector
  /renew flow (tracks + `react-paystack`) was **moved verbatim to `/billing/renew`**; "Change plan /
  Pay" link there.
- **`/support`** rebuilt to `client-support.html` (hero + contact-opts from env, metrics from
  `GET /tickets/my`, ticket table + status filter). Scoped `support.css`.
- **Shared `components/staxis-shell/TicketModal.tsx`** (reuses `POST /tickets`) replaces `/support/new`
  — mounted on `/support` AND the dashboard "Open a Ticket". **`/support/new` deleted**; it-manager
  link repointed to `/support`. (Stale `.next/types` ref to /support/new clears on dev recompile.)

### DONE — restyles (2026-07-18, founder flagged these as "looks bad")
- **Notifications** rebuilt as a `.staxis-app` slide-over (`components/notifications/notification-panel.css` +
  rewritten `notification-sheet.tsx`) — dropped the shadcn `Sheet`/portal so the scope applies; ALL
  data logic (fetch/mark-read/delete/tabs/load-more) preserved. Rendered by StaxisShell inside `.staxis-app`.
- **`/billing/renew`** restyled to `.staxis-app` (`renew.css`): cycle chips, track tabs, selectable plan
  cards, order summary. Dropped shadcn `PlanSummary` (kept onboarding untouched). ALL tracks +
  `react-paystack` + `/payment/verify` logic preserved.

### DONE — remaining client screens (2026-07-18, type-clean)
- **`/settings`** restyled: `.staxis-app` tabs (page.tsx) + all 3 forms rewritten to RHF `register` +
  `.staxis-app` form classes (dropped shadcn `Form`/`Input`/`Select`/`Card`). Scoped `settings.css`
  (tabs, `.form-error`, password toggle/`input-wrap`, `.pw-*` strength meter, avatar). ALL logic kept
  (profile+image upload → `/onboarding/profile` + `/upload/profile/:id`; company → `/user/me` +
  `/onboarding/company`; password strength + `/user/password`).
- **`/support/[id]`** rebuilt to `.staxis-app` (thread bubbles, support-vs-you, reply box). Reuses
  `GET /tickets/my/:id` + `POST /tickets/my/:id/reply`.
- **`/it-manager`** restyled to `.staxis-app` (manager cards, contact links, empty state). Reuses
  `GET /user/my-managers`.

### ✅ CLIENT DASHBOARD SURFACE COMPLETE
All client `(user)` routes now in the STAXIS system: shell, /dashboard, /billing (+/renew),
/support (+ modal, +/[id]), /settings, /it-manager, notifications. /analytics stays disabled.
Old shadcn shell files (`app-sidebar.tsx`, `site-header.tsx`, `nav-*`, `PageHeader`, ui/form etc.)
are now unused by `(user)` but STILL used by admin `(a)` — keep until admin migrates.

### ADMIN — in progress (2026-07-18, type-clean)
**DONE:**
- `StaxisShell` gained `ADMIN_NAV` (Dashboard, Subscribers, Plans, Tickets, Blog, SEO, Broadcast,
  Audit, Team + Settings/Get Help/Notifications) and switches on `variant`.
- **`app/(a)/layout.tsx` flipped** to `<StaxisShell variant="admin">` inside `.staxis-app` + STAXIS fonts
  (imports `../(user)/staxis-app.css`).
- **`/a/dashboard`** rebuilt to `admin-dashboard.html` — metrics, revenue bar chart, subscriber-health
  donut (computed from `statusBreakdown`), ticket breakdown, trial conversion, plan adoption, activity
  feed, audit pipeline. Reuses `GET /admin/stats` unchanged.
- **`/a/subscribers`** rebuilt to `admin-subscribers.html` (metrics + search + status filter + table).
  Reuses `GET /admin/subscribers` + `PATCH /admin/subscribers/:id/status`.
- **`/a/tickets`** rebuilt to `admin-tickets.html` (metrics + search + status/priority filters + table).
  Reuses `GET /tickets/admin` + `/tickets/admin/stats`.

⚠️ **Flipping `(a)/layout.tsx` means EVERY admin route now renders in `.staxis-app`.** The ones not yet
restyled still use shadcn and will look inconsistent (same issue the founder flagged for /settings):
`/a/plans`, `/a/blog`, `/a/seo`, `/a/broadcast`, `/a/audit`, `/a/team`, and all detail pages
(`/a/subscribers/[id]`, `/a/tickets/[id]`, `/a/audit/[id]`, `/a/blog/[id]`…).

🚧 **`/a/plans` needs a decision.** It is a ~900-line management tool (tracks, feature matrix with
per-plan values, bundles CRUD, drag reorder) — far richer than `admin-plans.html`, which only shows
plan cards. Restyling it faithfully ≠ reproducing the mockup. Options: (a) restyle in place keeping all
tooling, (b) build the mockup's card view as the landing screen and keep the matrix/bundles behind a
tab, (c) leave until last. **Ask the founder.**

## Admin build (2026-07-18) — in progress

**Shell:** `app/(a)/layout.tsx` now renders `<StaxisShell variant="admin">` (admin nav lives in
StaxisShell: Dashboard/Subscribers/Plans/Tickets/Blog/SEO/Broadcast/Audit/Team).
**CSS moved:** `app/(user)/staxis-app.css` → **`app/staxis-app.css`** (shared by `(user)` + `(a)`;
regenerate with `scratchpad/scope-css.js` to that path). New shared **`app/(a)/admin.css`**
(`.detail-grid`, `.kv-row`) imported by the admin layout.

### DONE (type-clean)
- `/a/dashboard`, `/a/subscribers`, `/a/tickets` — already rebuilt to the mockups.
- **`/a/plans`** → mockup card grid (`plans.css`, classes namespaced **`aplan-*`** because
  `.plan-card`/`.plan-grid` are already owned by `(user)/billing/renew/renew.css` — do NOT reuse
  those names). Data: `GET /plans` + `GET /admin/stats` (per-plan subscriber counts).
  ⚠️ The full editor (drag-reorder via @dnd-kit, feature matrix, create track/bundle) was **moved
  verbatim to `/a/plans/manage`** — founder chose "pretty cards + keep editor". Still shadcn-styled.
- **`/a/tickets/[id]`** rebuilt: thread, internal-note toggle (amber), status select + quick actions,
  customer/assignee sidebar. Reuses `/tickets/admin/:id` (+ `/reply`, `/status`).
- **`/a/subscribers/[id]`** rebuilt: metrics, plans/transactions/tickets/users tables, IT-manager
  assign+remove modal, company + Paystack sidebar. Reuses `/admin/subscribers/:id` (+ `/managers`,
  `/status`, `/admin/team`).

### DONE — no-mockup admin pages (built to design-reference layout/spacing/colors)
`/a/blog` (list) · `/a/broadcast` (list + view modal) · `/a/seo` · `/a/audit` (list + CSV export)
· `/a/audit/[id]` (score gauge, recommendations, answers by track, follow-up) · `/a/team`
(list + create-admin modal w/ password strength + change-role modal). All type-clean, all data
wiring reused. Shared form helpers (`.form-error`, `.input-wrap/.input-toggle`, `.pw-*`,
`.form-row-2`) added to `app/(a)/admin.css` for the admin area.

**`/a/seo` gained pages:** `KNOWN_PAGES` was stale (only home/privacy/terms). Now lists all 9 slugs
that actually call `fetchSeo()` — home, about, contact, on-demand, the 4 solution pages, privacy
(+ terms). Keep in sync when new marketing routes are added.

### DONE — admin editors restyled (all logic preserved, type-clean)
- **`/a/audit/thresholds`** — per-track score bands with a colour range bar, add/edit modal
  (track locked on edit), delete. Reuses `/audit/thresholds` GET/POST/PATCH/DELETE + `/plans`.
- **`/a/broadcast/new`** — TipTap composer (kept `Menubar` + `EditorContent`), audience track
  chips, searchable recipient picker with select-all, attachments (base64). Reuses
  `/broadcast/tracks`, `/broadcast/recipients`, `POST /broadcast`.
- **`/a/blog/new`** + **`/a/blog/[id]`** — kept `RichTextEditor` + `RenderDescription`; new
  two-column layout, preview modal, cover-image drop zone extracted to shared
  `app/(a)/a/blog/_components/CoverImageField.tsx`. Edit page adds status tag, slug/author info
  and a delete "danger zone". Reuses all `lib/blog-api` calls.

### DONE — the two deep editors
- **`/a/audit/questions`** fully rebuilt in `.staxis-app`: per-track cards with @dnd-kit
  drag-reorder, expandable option/score lists, edit modal with add/remove options, activate/
  deactivate, duplicate, delete, CSV template download + paste-import with a validated preview.
  Every handler ported verbatim (`/audit/questions` CRUD + `/reorder` + `/bulk` + `/duplicate` +
  per-option endpoints).
- **`/a/plans/manage`** — **deliberately NOT rewritten.** Its 1750 lines of @dnd-kit (tracks AND
  plans), feature matrix, bundle combobox and track/plan CRUD are the most intricate, least
  testable code in the app. Instead the shadcn design tokens are remapped to the STAXIS palette
  inside `.staxis-app` (see the "Legacy shadcn skin" block in `app/(a)/admin.css`), which re-skins
  every shadcn component with **zero JSX/logic changes**. Only its page header was swapped to the
  STAXIS one. Same trick also tidies the TipTap toolbars in the blog/broadcast composers.
  → If it's ever rewritten natively, just delete the skin block's dependence on it.

## ✅ ADMIN COMPLETE — whole app is on the STAXIS design system
Client area + admin area + marketing + auth. Remaining work is net-new, not restyling:

## DONE — parked marketing pages (2026-07-20)

All four built in `app/(marketing)/(company)/` (inherit the marketing shell + `company.css`):

| Route | Notes |
|---|---|
| `/case-studies` | Built from the **real** story data already in `components/marketing/solution/data/*.ts` — imports `businessIt`/`digitalSystems`/`dataAnalytics`/`aiOperations` so a story is never written twice or drifts. Each card links to its solution page. |
| `/careers` | Honest: **no fabricated vacancies.** States there are no listed openings, lists the 4 disciplines we hire into, routes to a real `mailto:` open application. |
| `/sla` | Uptime, response-times-by-severity table, maintenance, exclusions, service credits. **Marked DRAFT — pending legal review**, points to the executed schedule. |
| `/ndpr` | Controller/processor split, lawful basis, security, retention, data-subject rights, breach response, DPA offer. **Marked DRAFT — pending legal review.** |

**All `#` placeholder links in marketing are now gone** (verified by grep). Footer Company/Legal
columns and the solution-page "Read the full story"/"More case studies" CTAs all point at real
pages. The 4 new slugs were added to the admin SEO manager's `KNOWN_PAGES`.

## DONE — mobile design-system port (Staxis-App, Expo SDK 56)

⚠️ **Read `Staxis-App/AGENTS.md` first — it mandates the versioned docs at
docs.expo.dev/versions/v56.0.0/ before writing code.** SDK 56 / RN 0.85 differs from older Expo:
`ThemeProvider` comes from `expo-router`, `Stack.Protected guard={...}` handles auth gating, and
the app carries a `src/global.css` with CSS variables.

- **Fonts shipped** — `assets/fonts/` now holds 8 verified static TTFs (Fraunces Display +
  DisplayItalic at the **opsz-144 cut baked in**, Inter 400/500/600/700, JetBrains Mono 400/500).
  Variable-font axes are NOT documented as supported on RN, so static cuts are correct here
  (DESIGN.md §7 anticipated this).
- **Loaded two ways** (per the v56 docs): the `expo-font` **config plugin** in `app.json`
  (embeds at build time, recommended) *and* `useFonts` in `src/app/_layout.tsx` (keeps web +
  Expo Go working with no native rebuild). Splash is released even if a font errors, so a bad
  font can never leave a blank screen.
- **`src/constants/staxis-theme.ts`** — the design system as typed tokens: full palette,
  two-surface line tokens, fixed type scale (clamp() → fixed), radii (lg = 16 on app surfaces),
  RN `shadow*`/`elevation` (not box-shadow), motion durations.
- **`src/components/staxis/index.tsx`** — primitives mirroring DESIGN.md §5: `Display`,
  `Accent` (the italic signature), `Eyebrow`, `Body`, `Mono`, `Metric`, `Button`, `Card`,
  `Tag`, `Divider`, `Screen`.
- Type-checks clean.

### Mobile — what's left
1. **Verify Fraunces italic + the display cut on a real device** (DESIGN.md §7 flags this as the
   thing that most often breaks in RN).
2. Compose the actual screens from these primitives — `src/app/(auth)` and `src/app/(tabs)` are
   still on the Expo starter look.
3. Branding assets are still Expo defaults: `assets/images/splash-icon.png`, the android adaptive
   icons, `favicon.png`, and the splash `backgroundColor` is **#208AEF (blue)** — off-brand.
   Founder to supply STAXIS icons; then set splash to bone `#F5F2EC` or ink `#0A0A0F`.
4. Decide dark mode: the app still follows `useColorScheme`, but DESIGN.md's two-surface rule
   says the app surface is **light throughout**. Left as-is — that's a design call.

## DONE — everything else brought onto the design system (2026-07-20)

Founder's rule, applied everywhere: **no mockup → follow the design-reference HTML**
(forms, layout, colours). Type-clean throughout.

### Auth sub-flows — rebuilt
New shared **`components/auth/StaxisAuthShell.tsx`** renders the `login.html` split screen
(form side + the dark marketing panel with the stats strip). Every auth screen now uses it:
- `/forgot-password` → `StaxisForgotPasswordForm` (Turnstile + `/auth/forgot-password` preserved)
- `/verify-code` → `StaxisVerifyCodeForm` (mono OTP field, resend countdown preserved)
- `/new-password` → `StaxisNewPasswordForm` (show/hide + live `.pw-*` strength meter)
- `/new-password/success` → confirmation panel + continue-to-sign-in
- `/auth/google/complete` → brand-marked splash so the redirect doesn't flash off-brand

`app/(auth)/layout.tsx` no longer wraps anything — all auth screens are full-bleed, so the
centred container **and `PageGradient` are gone for good**.

### Onboarding — rebuilt
`/onboarding` now has a STAXIS shell: own top bar, eyebrow → Fraunces title with the italic
accent, and a real 3-step stepper (done ✓ / active / to-do) in `onboarding.css`. Its layout
no longer pulls in the old site Header/Footer — it's a focused full-screen flow. The three step
forms keep all their logic and now inherit the STAXIS palette (below).

### `(root)` pages — new shell
`app/(root)/layout.tsx` now renders the **STAXIS PromoBar + Nav + Footer** inside
`.staxis-marketing` with the design-system fonts, so `/blog`, `/blog/[slug]`, `/audit`,
`/privacy`, `/terms` no longer jump to a different-looking site.

### 🔑 shadcn tokens ARE the STAXIS palette
`app/globals.css` `:root` now maps every shadcn token (`--background`, `--card`, `--primary`,
`--border`, `--muted`, `--sidebar*`, `--radius: 12px`…) to the STAXIS hex values. shadcn is
entirely variable-driven, so **every remaining shadcn surface renders in cream/ink/signal red
with zero component changes** — the onboarding step forms, the plans editor, and the bodies of
blog/privacy/terms/audit. One source of truth; the duplicate block in `(a)/admin.css` was removed.

### Dead code removed (verified 0 imports)
`components/Header.tsx`, `components/Footer.tsx`, and `(auth)/_components/{AuthContainer,
ForgotPasswordForm, VerifyCodeForm, NewPasswordForm, PageGradient}.tsx`.
**No bare `#` links remain anywhere in `app/` or `components/`.**

## DONE — public `(root)` page bodies (2026-07-20)

The frames were already swapped; these were still generic grey inside. **Important gotcha
learned:** the global shadcn token map does NOT reach hardcoded Tailwind palette classes
(`text-slate-600`, `bg-slate-50`…) — only semantic ones (`bg-primary`, `text-muted-foreground`).
Those three pages had 19 / 38 / 26 hardcoded colour classes respectively.

- **`/audit`** — the public lead funnel every "Book free audit" CTA points at — fully rebuilt in
  the marketing system with a new scoped `app/(root)/audit/audit.css`. All four steps: intro
  (eyebrow → Fraunces headline → mono meta pills), questions (thin signal progress bar, mono
  counter, selectable option cards with the tick marker), lead capture, and results (huge Fraunces
  score with ember `%`, coloured band chip, per-track bars tinted by band, recommendation rows,
  dark CTA card). **Every API call, the scoring, the localStorage plan pre-fill and the Make.com
  webhook are untouched.**
- **`/privacy`** and **`/terms`** — converted to the shared `.legal-body` prose treatment already
  used by `/sla` and `/ndpr`, so all four legal pages now read identically. Styling was isolated in
  four helper components + the hero, so **not a word of the legal copy changed**. Added `.subhead`,
  `.callout` and `.contact-box` to `company.css` for their inline patterns, and removed the
  Tailwind `list-disc` classes that would have double-bulleted against `.legal-body`'s red markers.
- `(root)/layout.tsx` now also imports `company.css` so `.legal-body`/`.about-page` resolve there.
- `/blog` + `/blog/[slug]` needed nothing — 0 hardcoded colours; they inherit cleanly.

**All five public `(root)` pages are now at 0 hardcoded colour classes.**

## ⬜ FUTURE SNAPSHOT — what's actually left

**The web design migration is done.** Nothing in `app/` is on the old design.
Everything below is net-new work, not restyling.

### 1. Commit this work
It is all uncommitted working-tree change on top of `e992a96`. Build + types are
green. Commit before starting anything else.

### 2. Mobile port (the real next project)
`Staxis-App` (Expo SDK 56). **Read `Staxis-App/AGENTS.md` FIRST** — it mandates
the versioned docs at docs.expo.dev/versions/v56.0.0/. Fonts, `staxis-theme.ts`
tokens and the `components/staxis` primitives are already in place; the screens
(`src/app/(auth)`, `src/app/(tabs)`) are still the Expo starter look. Also still
open there: verify Fraunces italic on a real device, replace the Expo-default
branding assets (splash `backgroundColor` is still **#208AEF blue** — off-brand),
and decide dark mode (DESIGN.md's two-surface rule says the app surface is light
throughout, but the app still follows `useColorScheme`).

### 3. Pre-existing LOGIC bugs found while converting — reported, none fixed
Deliberately untouched: this was a design pass, and each needs founder testing.
Onboarding:
- **Closing the Paystack modal without paying still routes to `/dashboard`** as if
  setup succeeded (`onPaymentClose` calls `onFinish()`); only `/onboarding/plan`
  has POSTed, `/onboarding/complete` never fires.
- Buttons stay enabled while Paystack is open (`pending` cleared too early) → a
  second click re-POSTs `/onboarding/plan`.
- Avatar upload wipes unsaved typed input (ProfileForm `useEffect` on `[user]`).
- `discountAmount` sent to `/payment/verify` double-counts the bundle discount
  relative to `finalAmount` — worth a backend reconciliation check.

Services/orders/requests:
- **All 8 pages `.catch(() => {})` their fetches** — a 500 renders an empty list
  with no toast, unlike the tickets/subscribers precedents.
- `/services` `checkout()` POSTs the order *before* opening Paystack but only
  regenerates `paystackRef` in `onPaid` → cancel + retry creates a duplicate
  pending order against a reused reference.
- `onPaid` refetches `/services/orders` but not `/services/requests`.

Plans editor:
- Feature-matrix checkbox is a **no-op for any cell containing text**
  (`checked={!!(fv?.value ? false : fv?.included)}`) — pre-existing.
- `PlanCombobox` can't display a plan that `allPlans` filters out (custom/
  inactive), so an existing bundle referencing one shows blank and would save blank.

### 4. Smaller cleanups
- `components/ui/chart.tsx` now has **zero importers** (analytics left recharts).
  Deleting it would let `recharts` come out of `package.json` entirely.
- `components/TicketMarkdown.tsx` came in with the merge and is imported by
  nothing.
- `hooks/use-role-redirect.ts` is still called by `app/(auth)/layout.tsx` but is a
  **guaranteed no-op** — it early-returns on `schoolId`, a field from a
  school-management template that isn't on the `User` type. Net effect: a
  logged-in user visiting `/auth` is never redirected to their dashboard.
- `lib/ondemand.ts` `STATUS_CONFIG.className` (Tailwind strings) is now dead in
  every consumer — each page maps status → STAXIS `tag-*` locally.
- Track `color` in the plans editor is still an arbitrary Tailwind class string
  from the API; Tailwind's scanner can never emit those, so it has always been
  inert. Needs a token/enum → `tag-*` mapping to actually work.
- STAXIS modals have **no focus trap and no body-scroll lock** (shadcn `Dialog`
  had both). Worth fixing once, shared, rather than per page.
- Role-enum drift (`CLIENT | ADMIN` backend vs `roleNavMap`'s four keys) is still
  unfixed — see CLAUDE.md. Do it as one deliberate pass.

## Remaining work

1. ~~Fix the `/auth` full-bleed bug~~ — DONE (2026-07-18).
2. ~~Wire placeholder CTAs + build /about, /contact~~ — DONE (2026-07-18, see audit above).
3. **Client dashboard** — foundation DONE; remaining screens listed in "Dashboard build" above. ⚠️ Correction: mockups **DO** now exist in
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
