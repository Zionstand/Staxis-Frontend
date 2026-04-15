"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { IconBell, IconCheck, IconTrash, IconLoader2 } from "@tabler/icons-react";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/utils";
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
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent
                side="right"
                className="w-full sm:max-w-md p-0 flex flex-col gap-0"
            >
                {/* Header */}
                <SheetHeader className="px-5 py-4 border-b shrink-0">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                            <SheetTitle className="text-base font-semibold">
                                Notifications
                            </SheetTitle>
                            {unreadInList > 0 && (
                                <Badge className="bg-red-100 text-red-600 hover:bg-red-100 border-none text-[11px] font-bold px-2 py-0">
                                    {unreadInList} unread
                                </Badge>
                            )}
                        </div>
                        {unreadInList > 0 && (
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 text-xs gap-1.5 text-muted-foreground hover:text-foreground"
                                onClick={handleMarkAll}
                            >
                                <IconCheck size={13} />
                                Mark all read
                            </Button>
                        )}
                    </div>

                    {/* Tabs */}
                    <div className="flex gap-1 mt-3">
                        {(["all", "unread"] as Tab[]).map((t) => (
                            <button
                                key={t}
                                onClick={() => setTab(t)}
                                className={cn(
                                    "px-3 py-1.5 text-xs font-medium rounded-md transition-colors capitalize",
                                    tab === t
                                        ? "bg-primary text-white"
                                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                                )}
                            >
                                {t === "all" ? "All" : "Unread"}
                            </button>
                        ))}
                    </div>
                </SheetHeader>

                {/* List */}
                <div className="flex-1 overflow-y-auto">
                    {loading ? (
                        <div className="flex items-center justify-center py-20 text-muted-foreground">
                            <IconLoader2 size={22} className="animate-spin" />
                        </div>
                    ) : notifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center gap-3 py-20 text-muted-foreground">
                            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
                                <IconBell size={24} className="opacity-40" />
                            </div>
                            <div className="text-center">
                                <p className="text-sm font-medium">
                                    {tab === "unread" ? "All caught up!" : "No notifications yet"}
                                </p>
                                <p className="text-xs text-muted-foreground mt-0.5">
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
                                        className={cn(
                                            "group relative flex items-start gap-3 px-5 py-4 border-b transition-colors last:border-0",
                                            !n.isRead && "bg-muted/40",
                                            link && "cursor-pointer hover:bg-muted/60",
                                        )}
                                        onClick={() => link && handleClick(n)}
                                    >
                                        {/* Unread indicator */}
                                        {!n.isRead && (
                                            <span className="absolute left-1.5 top-1/2 -translate-y-1/2 h-1.5 w-1.5 rounded-full bg-blue-500" />
                                        )}

                                        {/* Icon */}
                                        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-lg">
                                            {config?.icon ?? "🔔"}
                                        </div>

                                        {/* Content */}
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-start justify-between gap-2">
                                                <p className={cn("text-sm leading-snug", !n.isRead && "font-semibold")}>
                                                    {n.title}
                                                </p>
                                                {config?.label && (
                                                    <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                                                        {config.label}
                                                    </span>
                                                )}
                                            </div>
                                            <p className="mt-1 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                                                {n.message}
                                            </p>
                                            <p className="mt-1.5 text-[11px] text-muted-foreground/70">
                                                {formatDate(n.createdAt, true)}
                                            </p>
                                        </div>

                                        {/* Hover actions */}
                                        <div className="flex shrink-0 flex-col gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                                            {!n.isRead && (
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); handleMarkOne(n.id); }}
                                                    title="Mark as read"
                                                    className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-green-100 hover:text-green-600"
                                                >
                                                    <IconCheck size={14} />
                                                </button>
                                            )}
                                            <button
                                                onClick={(e) => { e.stopPropagation(); handleDelete(n.id); }}
                                                title="Delete"
                                                className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-red-100 hover:text-red-500"
                                            >
                                                <IconTrash size={14} />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}

                            {/* Load more */}
                            {hasMore && (
                                <div className="p-4 flex justify-center">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="text-xs w-full"
                                        disabled={loadingMore}
                                        onClick={() => fetchPage(page + 1, tab, false)}
                                    >
                                        {loadingMore ? (
                                            <IconLoader2 size={14} className="animate-spin mr-1.5" />
                                        ) : null}
                                        {loadingMore ? "Loading..." : `Load more (${total - notifications.length} remaining)`}
                                    </Button>
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* Footer */}
                <div className="px-5 py-3 border-t shrink-0 bg-muted/30">
                    <p className="text-[11px] text-muted-foreground text-center">
                        Notifications are kept for 90 days
                    </p>
                </div>
            </SheetContent>
        </Sheet>
    );
}
