# AGENTS.md

Guidance for AI coding agents (Codex, Cursor, and others) working in `zdt` — the Next.js frontend for Staxis.

> Replaces the former `Agent.md`, which used a filename agents don't look for. Also replaces `codebase.md`, whose content now lives in `CLAUDE.md`.

## Read CLAUDE.md first

**[CLAUDE.md](./CLAUDE.md) is the single source of truth** for this repo's commands, architecture, route inventory, and gotchas. This file is a thin pointer, deliberately short so the two don't drift. Put architecture notes in CLAUDE.md, not here.

## The rules that matter most

Full detail in CLAUDE.md; these cause the most wasted time:

1. **Use `pnpm`**, not npm or yarn.
2. **`README.md` is create-next-app boilerplate.** It describes nothing about this project — don't let it guide decisions.
3. **`pnpm run build` is the real gate and currently passes.** `pnpm exec eslint .` reports heavy pre-existing repo-wide debt — a noisy lint run is not proof your change broke something. (`pnpm run lint` is a bare `eslint` with no target and does nothing useful.)
4. **Auth is cookie-based**, never bearer tokens in localStorage. `lib/api.ts` needs `withCredentials: true` or every authenticated request 401s. Session state lives in the persisted Zustand store `store/useAuth.tsx`; wait for `_hasHydrated` before any redirect decision.
5. **The dashboard shell is shared** by the client and admin layouts — a shell change hits both audiences.
6. **Notifications are sheet-only.** There is no `/a/notifications` page, by design. Ticket deep links differ by audience: users → `/support/[id]`, admins → `/a/tickets/[id]`.

## Traps that will cost you an afternoon

- **A dashboard shell refactor is uncommitted.** `components/staxis-shell.tsx` is untracked while the layouts importing it are modified. Run `git status` before assuming which shell is live, and don't commit the layouts without the component.
- **`hooks/use-role-redirect.ts` is dead code from a school-management template** and is a guaranteed no-op (it early-returns on a `schoolId` field that doesn't exist). Don't reason about it as working code.
- **Role naming has drifted.** The backend's enum is only `CLIENT | ADMIN`, but `constants/roleNavMap.ts` has no `CLIENT` key — client nav works *only* via the `?? userNavLinks` fallback in `lib/getNavByRole.ts`. That fallback is load-bearing; removing it as "dead code" breaks nav for every non-admin.
- **The CSP in `next.config.ts` hardcodes the backend origin.** Changing `NEXT_PUBLIC_BACKEND_URL` without editing `connect-src` gets every request blocked by the browser with no server-side error.
- **`testLogincredentials.txt`** is gitignored and untracked. Keep it that way.

## Before you commit

```bash
pnpm run build
```
