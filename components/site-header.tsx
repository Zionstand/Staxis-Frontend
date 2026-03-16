"use client";

import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useAuth } from "@/store/useAuth";
import { ThemeToggle } from "./ThemeToggle";
import { Logo } from "./Logo";

// const roleTitles: Record<string, string> = {
//   ADMINISTRATOR: "Admin Panel",
//   BRAND: "Brand Management Center",
//   PROFESSIONAL: "Professional Dashboard",
//   ARTISAN: "Artisan Dashboard",
// };

export function SiteHeader() {
  const { user } = useAuth();
  // const title = roleTitles[user?.role || ""] || "Dashboard";

  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b backdrop-blur-md sticky top-0 z-10 transition-[width,height] ease-linear">
      <div className="flex w-full items-center gap-2 px-4 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="h-4" />
        <div className="md:hidden">
          <Logo size="h-8" type="red" />
        </div>
        {/* <h1 className="text-sm font-semibold text-neutral-600 uppercase tracking-wider">
          {title}
        </h1> */}
        <div className="ml-auto flex items-center gap-4">
          <ThemeToggle className="text-dark dark:text-white" />
        </div>
      </div>
    </header>
  );
}
