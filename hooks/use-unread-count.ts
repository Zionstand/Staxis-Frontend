"use client";

import { useEffect, useState } from "react";
import { getUnreadCount } from "@/lib/notification-api";

const POLL_INTERVAL = 30_000;

export function useUnreadCount() {
    const [count, setCount] = useState(0);

    useEffect(() => {
        const fetch = async () => {
            try {
                const c = await getUnreadCount();
                setCount(c);
            } catch { }
        };
        fetch();
        const id = setInterval(fetch, POLL_INTERVAL);
        return () => clearInterval(id);
    }, []);

    return { count, setCount };
}