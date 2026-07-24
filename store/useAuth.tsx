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
      currentRole: null,
      setUser: (user) => set({ user }),
      clearUser: () => set({ user: null }),
      _hasHydrated: false,
      setHasHydrated: (hasHydrated) => set({ _hasHydrated: hasHydrated }),
    }),
    {
      name: "auth-user",
      onRehydrateStorage: () => (state, error) => {
        // On a rehydration error (corrupt/unparseable persisted blob) zustand
        // calls this with `state` undefined. The old `state?.setHasHydrated`
        // then silently no-opped, leaving `_hasHydrated` false forever — every
        // guarded layout renders its loading state and never resolves, with no
        // way out but clearing site data. Flag hydration as done regardless and
        // let the auth guard do its job: no user → /auth, which is recoverable.
        if (error) {
          localStorage.removeItem("auth-user");
        }
        useAuth.getState().setHasHydrated(true);
      },
    },
  ),
);
