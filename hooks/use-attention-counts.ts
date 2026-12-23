"use client";

import { useCallback, useEffect, useState } from "react";
import api from "@/lib/api";

/**
 * On-Demand work sitting unattended, for the sidebar badges.
 *
 * Admin: quotes to price/invoice/start, and paid orders not yet in fulfilment.
 * Client: quotes awaiting their approval, and orders/invoices awaiting payment.
 *
 * The backend decides which lifecycle states count (see ondemand.service.ts) so
 * the two sides can't drift — this hook only renders what it's given.
 */

export interface AttentionCounts {
  requests: number;
  orders: number;
  total: number;
}

const ZERO: AttentionCounts = { requests: 0, orders: 0, total: 0 };

// Slower than the notification poll (30s) — an unfulfilled order is not a
// second-by-second concern, and this runs on every dashboard page.
const POLL_INTERVAL = 60_000;

export function useAttentionCounts(variant: "client" | "admin") {
  const [counts, setCounts] = useState<AttentionCounts>(ZERO);

  const endpoint =
    variant === "admin" ? "/admin/services/attention" : "/services/attention";

  const refresh = useCallback(async () => {
    try {
      const { data } = await api.get(endpoint);
      setCounts({
        requests: data?.requests ?? 0,
        orders: data?.orders ?? 0,
        total: data?.total ?? 0,
      });
    } catch {
      // A failed badge poll is not worth a toast — leave the last known counts.
    }
  }, [endpoint]);

  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval> | null = null;

    const startPolling = () => {
      if (intervalId !== null) return;
      intervalId = setInterval(refresh, POLL_INTERVAL);
    };

    const stopPolling = () => {
      if (intervalId !== null) {
        clearInterval(intervalId);
        intervalId = null;
      }
    };

    // Pause polling completely while hidden so backgrounded tabs don't wake the
    // database, then re-check immediately on return so badges stay fresh.
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void refresh();
        startPolling();
      } else {
        stopPolling();
      }
    };

    if (document.visibilityState === "visible") {
      void refresh();
      startPolling();
    }

    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      stopPolling();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [refresh]);

  return { counts, refresh };
}
