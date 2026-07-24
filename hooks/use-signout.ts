"use client";

import api, { clearAuthStorage } from "@/lib/api";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export const useSignout = () => {
  const router = useRouter();

  const handleSignout = async function signout() {
    try {
      const res = await api.post("/auth/logout");
      toast.success(res.data.message);
    } catch {
      toast.error("Oops! Failed to logout");
    } finally {
      clearAuthStorage();
      router.push("/auth?logout=true");
    }
  };

  return handleSignout;
};
