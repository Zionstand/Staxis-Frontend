"use client";

import { useState } from "react";
import { IconBell } from "@tabler/icons-react";
import {
    SidebarGroup,
    SidebarGroupContent,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useUnreadCount } from "@/hooks/use-unread-count";
import { NotificationSheet } from "@/components/notifications/notification-sheet";

export function SidebarNotificationTrigger() {
    const { count: unreadCount, setCount: setUnreadCount } = useUnreadCount();
    const [sheetOpen, setSheetOpen] = useState(false);

    return (
        <>
            <NotificationSheet
                open={sheetOpen}
                onOpenChange={setSheetOpen}
                onUnreadCountChange={setUnreadCount}
            />

            <SidebarGroup>
                <SidebarGroupContent>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton
                                onClick={() => setSheetOpen(true)}
                                className="cursor-pointer"
                            >
                                <div className="relative flex items-center">
                                    <IconBell className="size-4" />
                                    {unreadCount > 0 && (
                                        <span className="absolute -right-1.5 -top-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-red-500 text-[8px] font-bold text-white ring-1 ring-background">
                                            {unreadCount > 9 ? "9+" : unreadCount}
                                        </span>
                                    )}
                                </div>
                                <span>Notifications</span>
                                {unreadCount > 0 && (
                                    <span className="ml-auto text-[10px] font-bold text-red-500">
                                        {unreadCount}
                                    </span>
                                )}
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarGroupContent>
            </SidebarGroup>
        </>
    );
}