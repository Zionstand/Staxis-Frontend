import { create } from "zustand";
import { persist } from "zustand/middleware";

export type User = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  otherName: string;
  username: string;
  phoneNumber: string;
  image: string | null;
  dob: string | null;
  createdAt: string | null;
  city: string | null;
  address: string | null;
  state: string | null;
  country: string | null;
  gender: string | null;
  role: string;
  adminPosition?: string | null; // SUPER_ADMIN | ADMIN | MODERATOR
  onboardingCompleted?: boolean;
} | null;

type StoredUser = Exclude<User, null>;

function isStoredUser(value: unknown): value is StoredUser {
  if (!value || typeof value !== "object") return false;

  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.email === "string" &&
    typeof candidate.firstName === "string" &&
    typeof candidate.lastName === "string" &&
    typeof candidate.username === "string" &&
    typeof candidate.phoneNumber === "string" &&
    (candidate.image === null || typeof candidate.image === "string") &&
    typeof candidate.role === "string"
  );
}

type AuthState = {
  user: User;
  setUser: (user: User) => void;
  clearUser: () => void;
  _hasHydrated: boolean; // ✅ added
  setHasHydrated: (hasHydrated: boolean) => void; // ✅ added
};

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
      clearUser: () => set({ user: null }),
      _hasHydrated: false,
      setHasHydrated: (hasHydrated) => set({ _hasHydrated: hasHydrated }),
    }),
    {
      name: "auth-user",
      version: 2,
      partialize: (state) => ({ user: state.user }),
      migrate: (persistedState) => {
        const savedUser = (persistedState as { user?: unknown } | null)?.user;
        return {
          user: isStoredUser(savedUser) ? savedUser : null,
        };
      },
      onRehydrateStorage: () => (state, error) => {
        // localStorage is synchronous, so this callback runs *inside* the
        // `create()` call above — `useAuth` is still in its TDZ here, and
        // touching it throws a ReferenceError that zustand's sync thenable
        // chain swallows without a console trace. That left `_hasHydrated`
        // false forever: signing in worked (cookies are set, the store holds
        // the user in memory) but every guarded layout sat on AppLoading, and
        // the auth guard early-returns on `!_hasHydrated` so there wasn't even
        // a redirect to /auth. Never reference `useAuth` from in here.
        if (error) {
          try {
            localStorage.removeItem("auth-user");
          } catch {
            // storage unavailable — the fallback below still unblocks the app
          }
        }
        if (state && !isStoredUser(state.user)) {
          state.clearUser();
        }
        // On a rehydration error zustand calls this with `state` undefined, so
        // this alone isn't enough; see the safety net below.
        state?.setHasHydrated(true);
      },
    },
  ),
);

// Safety net for every path that leaves `_hasHydrated` false: a rehydration
// error (`state` undefined above), or `window.localStorage` throwing on access
// (Firefox with site data blocked, hardened privacy modes), which makes persist
// a pass-through that never calls onRehydrateStorage at all. Either way the
// dashboards would hang on AppLoading with no way out but clearing site data.
// Deferring to a microtask puts us past the TDZ; flag hydration done and let
// the auth guard decide — no user → /auth, which is recoverable.
if (typeof window !== "undefined") {
  queueMicrotask(() => {
    if (!useAuth.getState()._hasHydrated) {
      useAuth.getState().setHasHydrated(true);
    }
  });
}
