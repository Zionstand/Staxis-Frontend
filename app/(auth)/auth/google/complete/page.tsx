"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/store/useAuth";
import { Loader } from "@/components/Loader";
import { sanitizeInternalRedirect } from "@/lib/safe-redirect";

function Splash() {
  return (
    <div className="staxis-auth">
      <div
        style={{
          minHeight: "100vh",
          background: "var(--bg-app)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 20,
        }}
      >
        <span
          className="brand-mark"
          style={{ width: 44, height: 44, borderRadius: 10, fontSize: 18 }}
        >
          S
        </span>
        <Loader text="Signing you in..." />
      </div>
    </div>
  );
}

function GoogleCompleteInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useAuth();

  useEffect(() => {
    const dest = sanitizeInternalRedirect(
      searchParams.get("dest"),
      "/dashboard",
    );

    const match = document.cookie
      .split("; ")
      .find((row) => row.startsWith("_g_user="));

    if (match) {
      try {
        const user = JSON.parse(
          decodeURIComponent(match.split("=").slice(1).join("=")),
        );
        setUser(user);
      } catch {}
      document.cookie = "_g_user=; path=/; max-age=0";
    }

    router.replace(dest);
  }, [searchParams, setUser, router]);

  return <Splash />;
}

export default function GoogleCompletePage() {
  return (
    <Suspense fallback={<Splash />}>
      <GoogleCompleteInner />
    </Suspense>
  );
}
