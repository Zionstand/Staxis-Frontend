"use client";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MobileNavbar } from "./MobileNavbar";
import { Logo } from "./Logo";
import { WHATSAPP_LINK } from "@/constants";
import { homeNavLinks } from "@/constants/nav-links";

export const Header = () => {
  const pathname = usePathname();

  const isActive = (slug: string) =>
    pathname === slug || pathname.startsWith(`${slug}/`);

  return (
    <header className="fixed top-0 z-50 w-full bg-red-950 overflow-hidden border-b border-white/10">
      {/* <div className="absolute inset-0 bg-gradient-to-r from-white/20 via-white/10 to-transparent pointer-events-none" /> */}

      <div className="container h-20 flex items-center justify-between">
        <Link href={"/"} className="flex items-center">
          <Logo type="white" />
        </Link>

        <nav className="hidden lg:flex items-center text-white gap-1 font-medium text-muted-foreground text-sm">
          {homeNavLinks.map(({ slug, label }, index) => (
            <Button
              size={"sm"}
              key={index}
              asChild
              className={isActive(slug) ? "text-primary" : ""}
              variant={isActive(slug) ? "secondary" : "ghost"}
            >
              <Link
                href={slug}
                className="hover:text-primary transition-colors"
              >
                {label}
              </Link>
            </Button>
          ))}
        </nav>

        <div className="flex items-center space-x-1">
          <Button
            variant="ghost"
            size="md"
            className="hidden md:inline-flex text-white"
            asChild
          >
            <a target="_blank" href={WHATSAPP_LINK}>
              Whatsapp
            </a>
          </Button>

          <Button variant={"white"} asChild size="md">
            <Link href="/auth">Log in</Link>
          </Button>
          <MobileNavbar />
        </div>
      </div>
    </header>
  );
};
