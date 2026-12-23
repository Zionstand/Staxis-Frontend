# AGENTS.md

Guidance for AI coding agents (Codex, Cursor, and others) working in `zdt` — the Next.js frontend for Staxis.

> Replaces the former `Agent.md`, which used a filename agents don't look for. Also replaces `codebase.md`, whose content now lives in `CLAUDE.md`.

## Read CLAUDE.md first

**[CLAUDE.md](./CLAUDE.md) is the single source of truth** for this repo's commands, architecture, route inventory, and gotchas. This file is a thin pointer, deliberately short so the two don't drift. Put architecture notes in CLAUDE.md, not here.

## The rules that matter most

Full detail in CLAUDE.md; these cause the most wasted time:

1. **Use `pnpm`**, not npm or yarn.
2. **`README.md` is create-next-app boilerplate.** It describes nothing about this project — don't let it guide decisions.
3. **`pnpm run build` + the security/payment/motion scripts are the real gates** (enforced in `.github/workflows/ci.yml`). `pnpm run lint` (`eslint .`) still reports pre-existing repo-wide debt — a noisy lint run is not proof your change broke something.
4. **Auth is cookie-based** (`sameSite: "lax"` in prod via `COOKIE_DOMAIN`), never bearer tokens in localStorage. `proxy.ts` enforces server-side cookie presence on protected routes; `lib/api.ts` needs `withCredentials: true`. Session state lives in `store/useAuth.tsx`; wait for `_hasHydrated` before client redirect decisions.
5. **The dashboard shell is shared** by the client and admin layouts — a shell change hits both audiences.
6. **Notifications are sheet-only.** There is no `/a/notifications` page, by design. Ticket deep links differ by audience: users → `/support/[id]`, admins → `/a/tickets/[id]`.

## Traps that will cost you an afternoon

- **The live shell is `components/staxis-shell/StaxisShell.tsx`**, and `ADMIN_NAV` enforces `allowedPositions` matching backend RBAC (the old orphaned nav files have been deleted).
- **`hooks/use-admin-position-guard.ts` fails closed** — always gate page `useEffect` fetches on `if (!allowed) return;`. `hooks/use-role-redirect.ts` is live and handles `/auth` redirects (skipping `/auth/google/complete`).
- **The CSP in `next.config.ts` hardcodes the backend origin.** Changing `NEXT_PUBLIC_BACKEND_URL` without editing `connect-src` gets every request blocked by the browser with no server-side error.
- **Polling hooks must stay visibility-aware:** `use-unread-count.ts` and `use-attention-counts.ts` pause when `document.visibilityState === "hidden"`.
- **`testLogincredentials.txt`** is gitignored and untracked. Keep it that way.

## Before you commit

```bash
pnpm run build
pnpm run test:payments
pnpm run test:dependencies
pnpm run test:hardening
node scripts/check-homepage-motion.cjs
```
