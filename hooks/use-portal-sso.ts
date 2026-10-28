"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { fetchData, postData } from "@/lib/api";

/**
 * Single sign-in to the Staxis portal (domains, hosting, SSL, email).
 *
 * The menu item shows only when the API says the link is switched on
 * (`/portal/sso/status`). Opening it asks the API for a one-minute handoff
 * address and sends the browser there; the portal signs the person in from it.
 * Nothing is stored here, and the handoff goes in the address fragment so it
 * never reaches a server log.
 */
export function usePortalSso() {
  const [enabled, setEnabled] = useState(false);
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    let alive = true;
    fetchData<{ enabled: boolean }>("/portal/sso/status")
      .then((res) => alive && setEnabled(res.enabled === true))
      // Off, or an older API without the route: no menu item, no error.
      .catch(() => alive && setEnabled(false));
    return () => {
      alive = false;
    };
  }, []);

  const open = useCallback(async () => {
    if (opening) return;
    setOpening(true);
    try {
      const { url } = await postData<{ url: string }>("/portal/sso/handoff", {});
      window.location.assign(url);
    } catch (err) {
      const data = (err as { response?: { data?: { code?: string; message?: string } } })
        ?.response?.data;
      if (data?.code === "email_not_verified") {
        toast.error("Verify your email to open Domains and hosting.", {
          action: {
            label: "Send verification email",
            onClick: () => {
              postData("/auth/resend-verification", {})
                .then(() => toast.success("Check your inbox for the link."))
                .catch(() =>
                  toast.error("Could not send the email. Please try again."),
                );
            },
          },
        });
      } else if (data?.code === "company_required") {
        toast.error("Finish setting up your company first, then try again.");
      } else {
        toast.error("Could not open Domains and hosting. Please try again.");
      }
      setOpening(false);
    }
  }, [opening]);

  return { enabled, opening, open };
}
