"use client";

import { PageGradient } from "./_components/PageGradient";
import { useAuth } from "@/store/useAuth";
import { toast } from "sonner";
import { useEffect } from "react";
import { useRoleRedirect } from "@/hooks/use-role-redirect";
import { useRouter, usePathname } from "next/navigation";

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  useRoleRedirect(user);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const unauthenticated = params.get("unauthenticated");
      const logout = params.get("logout");

      if (unauthenticated === "true") {
        toast.error("Your session has expired. Please log in again.");
      }

      if (logout === "true") {
        toast.success("You've been logged out successfully.");
      }

      // remove query from URL
      // const cleanUrl = window.location.origin + window.location.pathname;
      // window.history.replaceState({}, "", cleanUrl);
    }
  }, []);

  // The /auth split screen is a full-bleed, edge-to-edge layout (its own
  // grid fills 100vw/100vh). Bypass the centered container + PageGradient
  // wrapper — those are for the legacy auth sub-pages (forgot-password,
  // verify-code, new-password), whose dashed-grid gradient must NOT leak
  // around the new split screen.
  if (pathname === "/auth") return <>{children}</>;

  return (
    <div className="relative">
      <PageGradient />
      <div className="container flex items-center justify-center min-h-screen py-16">
        {children}
      </div>
    </div>
  );
}
