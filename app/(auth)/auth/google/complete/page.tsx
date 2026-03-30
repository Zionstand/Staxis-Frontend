// "use client";

// import { useEffect } from "react";
// import { useRouter, useSearchParams } from "next/navigation";
// import { useAuth } from "@/store/useAuth";
// import { Loader } from "@/components/Loader";

// // Reads the _g_user cookie that was set by the Google OAuth callback route,
// // hydrates the Zustand auth store, removes the cookie, then redirects.
// export default function GoogleCompletePage() {
//   const router = useRouter();
//   const searchParams = useSearchParams();
//   const { setUser } = useAuth();

//   useEffect(() => {
//     const dest = searchParams.get("dest") ?? "/dashboard";

//     // Parse the _g_user cookie
//     const match = document.cookie
//       .split("; ")
//       .find((row) => row.startsWith("_g_user="));

//     if (match) {
//       try {
//         const user = JSON.parse(decodeURIComponent(match.split("=").slice(1).join("=")));
//         setUser(user);
//       } catch {
//         // Corrupt cookie — silently ignore, user will hit auth guard
//       }

//       // Delete the temp cookie immediately
//       document.cookie = "_g_user=; path=/; max-age=0";
//     }

//     router.replace(dest);
//   }, [searchParams, setUser, router]);

//   return (
//     <div className="flex items-center justify-center min-h-screen">
//       <Loader text="Signing you in..." />
//     </div>
//   );
// }

"use client";
import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/store/useAuth";
import { Loader } from "@/components/Loader";

function GoogleCompleteInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useAuth();

  useEffect(() => {
    const dest = searchParams.get("dest") ?? "/dashboard";

    const match = document.cookie
      .split("; ")
      .find((row) => row.startsWith("_g_user="));

    if (match) {
      try {
        const user = JSON.parse(
          decodeURIComponent(match.split("=").slice(1).join("=")),
        );
        setUser(user);
      } catch {
        // Corrupt cookie — silently ignore, user will hit auth guard
      }
      document.cookie = "_g_user=; path=/; max-age=0";
    }

    router.replace(dest);
  }, [searchParams, setUser, router]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <Loader text="Signing you in..." />
    </div>
  );
}

export default function GoogleCompletePage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <Loader text="Signing you in..." />
        </div>
      }
    >
      <GoogleCompleteInner />
    </Suspense>
  );
}
