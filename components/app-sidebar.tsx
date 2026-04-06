"use client";

import * as React from "react";
import { IconSettings, IconHelp } from "@tabler/icons-react";

import { NavMain } from "@/components/nav-main";
import { NavSecondary } from "@/components/nav-secondary";
import { NavUser } from "@/components/nav-user";
import { SidebarNotificationTrigger } from "@/components/sidebar-notification-trigger"; // 👈
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Logo } from "./Logo";
import { useAuth } from "@/store/useAuth";
import { getNavByRole } from "@/lib/getNavByRole";

const sidebarData = {
  navSecondary: [
    { title: "Settings", url: "/settings", icon: IconSettings },
    { title: "Get Help", url: "/help", icon: IconHelp, comingSoon: true },
  ],
};

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const { user } = useAuth();

  const navItems = React.useMemo(
    () => getNavByRole(user?.role, user?.adminPosition ?? undefined),
    [user?.role, user?.adminPosition],
  );

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              asChild
              className="hover:bg-transparent"
            >
              <a href="/">
                <Logo type="red" size="h-10" />
                <span className="truncate font-medium text-xs text-muted-foreground block">
                  {user?.role === "ADMINISTRATOR" ||
                  user?.role === "ADMIN" ||
                  user?.role === "SUPER_ADMIN"
                    ? "Administrator"
                    : "User"}
                </span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <NavMain items={navItems} />
        {/* Settings + Get Help */}
        <NavSecondary items={sidebarData.navSecondary} className="mt-auto" />
        {/* Notifications directly below Settings  */}
        <SidebarNotificationTrigger />
      </SidebarContent>

      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  );
}