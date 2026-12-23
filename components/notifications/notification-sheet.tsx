"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { IconBell, IconCheck, IconTrash, IconLoader2, IconX } from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/utils";
import "./notification-panel.css";
import {
    getNotifications,
    getUnreadCount,
    markOneRead,
    markAllRead,
    deleteNotification,
    NOTIFICATION_CONFIG,
    getNotificationLink,
    type Notification,
} from "@/lib/notification-api";

interface NotificationSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    /** Callback so NavUser can sync the badge after mutations */
    onUnreadCountChange: (count: number) => void;
}

const PAGE_LIMIT = 20;

type Tab = "all" | "unread";

export function NotificationSheet({
    open,
    onOpenChange,
    onUnreadCountChange,
}: NotificationSheetProps) {
    const router = useRouter();

    const [tab, setTab] = useState<Tab>("all");
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);

    const hasMore = notifications.length < total;

    // ── Fetch ──────────────────────────────────────────────────────────────────

    const fetchPage = useCallback(
        async (pageNum: number, currentTab: Tab, replace: boolean) => {
            try {
                if (pageNum === 1) {
                    setLoading(true);
                } else {
                    setLoadingMore(true);
                }
                const data = await getNotifications({
                    page: pageNum,
                    limit: PAGE_LIMIT,
                    unreadOnly: currentTab === "unread",
                });
                setNotifications((prev) =>
                    replace ? data.items : [...prev, ...data.items],
                );
                setTotal(data.total);
                setPage(pageNum);
            } catch {
                // Only show toast on user-triggered load more, not on initial open
                // This prevents false "failed" toasts when the list is simply empty
                if (pageNum > 1) {
                    toast.error("Failed to load more notifications.");
                }
                // On page 1 failure just show the empty state — no toast
            } finally {
                setLoading(false);
                setLoadingMore(false);
            }
        },
        [],
    );

    // Load on open or tab change
    useEffect(() => {
        if (!open) return;
        fetchPage(1, tab, true);
    }, [fetchPage, open, tab]);

    // Close on Escape while open
    useEffect(() => {
        if (!open) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onOpenChange(false);
        };
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [open, onOpenChange]);

    // ── Actions ────────────────────────────────────────────────────────────────

    const syncCount = useCallback(async () => {
        try {
            const count = await getUnreadCount();
            onUnreadCountChange(count);
        } catch { }
    }, [onUnreadCountChange]);

    const handleMarkOne = useCallback(
        async (id: string) => {
            // Optimistic
            setNotifications((prev) =>
                prev.map((n) =>
                    n.id === id ? { ...n, isRead: true, readAt: new Date().toISOString() } : n,
                ),
            );
            // If on unread tab, remove it from the list after a short delay
            if (tab === "unread") {
                setTimeout(() => {
                    setNotifications((prev) => prev.filter((n) => n.id !== id));
                    setTotal((t) => Math.max(0, t - 1));
                }, 400);
            }
            try {
                await markOneRead(id);
                syncCount();
            } catch {
                toast.error("Failed to mark as read.");
            }
        },
        [tab, syncCount],
    );

    const handleMarkAll = useCallback(async () => {
        setNotifications((prev) =>
            prev.map((n) => ({ ...n, isRead: true, readAt: n.readAt ?? new Date().toISOString() })),
        );
        if (tab === "unread") {
            setNotifications([]);
            setTotal(0);
        }
        try {
            await markAllRead();
            onUnreadCountChange(0);
        } catch {
            toast.error("Failed to mark all as read.");
        }
    }, [tab, onUnreadCountChange]);

    const handleDelete = useCallback(
        async (id: string) => {
            setNotifications((prev) => prev.filter((n) => n.id !== id));
            setTotal((t) => Math.max(0, t - 1));
            try {
                await deleteNotification(id);
                syncCount();
            } catch {
                toast.error("Failed to delete notification.");
            }
        },
        [syncCount],
    );

    const handleClick = useCallback(
        (n: Notification) => {
            if (!n.isRead) handleMarkOne(n.id);
            const link = getNotificationLink(n);
            if (link) {
                router.push(link);
                onOpenChange(false);
            }
        },
        [handleMarkOne, router, onOpenChange],
    );

    const unreadInList = notifications.filter((n) => !n.isRead).length;

    // ── Render ─────────────────────────────────────────────────────────────────

    return (
        <>
            {open && <div className="notif-overlay" onClick={() => onOpenChange(false)} aria-hidden="true" />}
            <aside
                className={cn("notif-panel", open && "open")}
                role="dialog"
                aria-modal="true"
                aria-label="Notifications"
                aria-hidden={!open}
                inert={!open}
            >
                {/* Header */}
                <div className="notif-head">
                    <div className="notif-head-row">
                        <div className="notif-title">
                            Notifications
                            {unreadInList > 0 && (
                                <span className="tag tag-danger">{unreadInList} unread</span>
                            )}
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                            {unreadInList > 0 && (
                                <button className="btn btn-ghost btn-sm" onClick={handleMarkAll} type="button">
                                    <IconCheck size={13} /> Mark all read
                                </button>
                            )}
                            <button
                                type="button"
                                className="icon-btn"
                                onClick={() => onOpenChange(false)}
                                aria-label="Close notifications"
                            >
                                <IconX size={16} aria-hidden="true" />
                            </button>
                        </div>
                    </div>
                    <div className="notif-tabs">
                        {(["all", "unread"] as Tab[]).map((t) => (
                            <button
                                key={t}
                                type="button"
                                onClick={() => setTab(t)}
                                className={cn("notif-tab", tab === t && "active")}
                            >
                                {t === "all" ? "All" : "Unread"}
                            </button>
                        ))}
                    </div>
                </div>

                {/* List */}
                <div className="notif-list">
                    {loading ? (
                        <div className="notif-empty">
                            <IconLoader2 size={22} className="animate-spin" />
                        </div>
                    ) : notifications.length === 0 ? (
                        <div className="notif-empty">
                            <div className="notif-icon"><IconBell size={20} /></div>
                            <div>
                                <p style={{ fontSize: 14, fontWeight: 500, color: "var(--text)" }}>
                                    {tab === "unread" ? "All caught up!" : "No notifications yet"}
                                </p>
                                <p style={{ fontSize: 12.5, marginTop: 2 }}>
                                    {tab === "unread"
                                        ? "You have no unread notifications."
                                        : "Activity will appear here."}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <>
                            {notifications.map((n) => {
                                const config = NOTIFICATION_CONFIG[n.type];
                                const link = getNotificationLink(n);
                                return (
                                    <div
                                        key={n.id}
                                        className={cn("notif-item", !n.isRead && "unread", link && "clickable")}
                                        onClick={() => link && handleClick(n)}
                                        role={link ? "button" : undefined}
                                        tabIndex={link ? 0 : undefined}
                                        onKeyDown={
                                            link
                                                ? (e) => {
                                                      if (e.key === "Enter" || e.key === " ") {
                                                          e.preventDefault();
                                                          handleClick(n);
                                                      }
                                                  }
                                                : undefined
                                        }
                                    >
                                        <div className="notif-icon">{config?.icon ?? "🔔"}</div>
                                        <div className="notif-body">
                                            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
                                                <p className="notif-item-title">{n.title}</p>
                                                {config?.label && <span className="tag tag-neutral">{config.label}</span>}
                                            </div>
                                            <p className="notif-item-msg">{n.message}</p>
                                            <p className="notif-item-time">{formatDate(n.createdAt, true)}</p>
                                        </div>
                                        <div className="notif-actions">
                                            {!n.isRead && (
                                                <button
                                                    type="button"
                                                    className="notif-act"
                                                    onClick={(e) => { e.stopPropagation(); handleMarkOne(n.id); }}
                                                    title="Mark as read"
                                                    aria-label="Mark notification as read"
                                                >
                                                    <IconCheck size={14} aria-hidden="true" />
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                className="notif-act"
                                                onClick={(e) => { e.stopPropagation(); handleDelete(n.id); }}
                                                title="Delete"
                                                aria-label="Delete notification"
                                            >
                                                <IconTrash size={14} aria-hidden="true" />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}

                            {hasMore && (
                                <div style={{ padding: 16 }}>
                                    <button
                                        type="button"
                                        className="btn btn-ghost btn-sm btn-block"
                                        disabled={loadingMore}
                                        onClick={() => fetchPage(page + 1, tab, false)}
                                    >
                                        {loadingMore ? "Loading..." : `Load more (${total - notifications.length} remaining)`}
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>

                <div className="notif-foot">Notifications are kept for 90 days</div>
            </aside>
        </>
    );
}
