"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";

export interface Subscription {
  /** May create general tickets / use paid features. */
  allowed: boolean;
  /** PAST_DUE but still within the 7-day grace window. */
  inGrace: boolean;
  status: string | null;
  /** Reason the user is locked out (shown in the gate banner). */
  message: string | null;
  gracePeriodEndsAt: string | null;
  /** Billing/payment tickets stay reachable even when locked out. */
  billingSupportAllowed: boolean;
}

/**
 * Shares a single in-flight request between everything that mounts at once.
 * A page can hold several gated controls plus the ticket modal, which would
 * otherwise each fire their own `/user/subscription` call on mount.
 *
 * Deliberately NOT a persistent cache — the promise is released as soon as it
 * settles, so navigating back after paying re-fetches and the UI unlocks.
 */
let inflight: Promise<Subscription> | null = null;

function fetchSubscription(): Promise<Subscription> {
  if (!inflight) {
    inflight = api
      .get<Subscription>("/user/subscription")
      .then((res) => res.data)
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}

/**
 * Mirrors the backend SubscriptionGuard so the UI can gate paid actions (e.g.
 * ticket creation) before a user fills out a form. Source of truth is the API —
 * this is only for UX; the server still enforces the 402.
 */
export function useSubscription() {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchSubscription()
      .then((data) => {
        if (active) setSubscription(data);
      })
      .catch(() => {
        // On failure, fail closed for general access but keep billing reachable,
        // so a transient error never fully traps a locked-out customer.
        if (active)
          setSubscription({
            allowed: false,
            inGrace: false,
            status: null,
            message: null,
            gracePeriodEndsAt: null,
            billingSupportAllowed: true,
          });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { subscription, loading };
}
