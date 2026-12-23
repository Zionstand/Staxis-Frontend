"use client";

import { useEffect, useState } from "react";
import { getUnreadCount } from "@/lib/notification-api";

const POLL_INTERVAL = 30_000;

export function useUnreadCount() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval> | null = null;
    let active = true;

    const poll = async () => {
      try {
        const c = await getUnreadCount();
        if (active) setCount(c);
      } catch {}
    };

    const startPolling = () => {
      if (intervalId !== null) return;
      intervalId = setInterval(poll, POLL_INTERVAL);
    };

    const stopPolling = () => {
      if (intervalId !== null) {
        clearInterval(intervalId);
        intervalId = null;
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void poll();
        startPolling();
      } else {
        stopPolling();
      }
    };

    if (document.visibilityState === "visible") {
      void poll();
      startPolling();
    }

    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      active = false;
      stopPolling();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return { count, setCount };
}