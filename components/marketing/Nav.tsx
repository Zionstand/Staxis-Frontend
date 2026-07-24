"use client";

import { Fragment, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/store/useAuth";
import { NavProfile } from "./NavProfile";
import { Logo } from "../Logo";
import { Button } from "../ui/button";

// The four solution pages don't exist yet (they're part of this rebuild), so
// these point at the routes agreed in the route map rather than the mockup's
// flat .html filenames.
const SOLUTIONS = [
  {
    heading: "Infrastructure Layer",
    items: [
      {
        href: "/solutions/business-it",
        title: "Business IT Management",
        desc: "Managed email, users, and helpdesk under SLA",
      },
      {
        href: "/solutions/digital-systems",
        title: "Digital Systems Management",
        desc: "Security posture, availability, and continuity",
      },
    ],
  },
  {
    heading: "Intelligence Layer",
    items: [
      {
        href: "/solutions/data-analytics",
        title: "Data and Analytics",
        desc: "Managed analytics dashboards and monthly intelligence",
      },
      {
        href: "/solutions/ai-operations",
        title: "AI Operations and Automations",
        desc: "Production AI deployments with governance",
      },
    ],
  },
];

export function Nav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { user, _hasHydrated } = useAuth();
  const loggedIn = _hasHydrated && !!user;
  // The reference marks the current section's nav-item active per page.
  const solutionsActive = pathname?.startsWith("/solutions");
  const ondemandActive = pathname?.startsWith("/on-demand");

  return (
    <nav className="nav">
      <div className="mk-container nav-inner">
        <Link href={"/"} className="flex items-center">
          <Logo type="red" />
        </Link>

        <div className="nav-links">
          {/* Hover-driven in CSS, as in the reference; focus-within is added so
              it's reachable by keyboard. */}
          <div
            className={`nav-item${solutionsActive ? " active" : ""}`}
            tabIndex={0}
          >
            Solutions <span className="chev">▾</span>
            <div className="mega">
              {/* Fragment, not a wrapper div: .mega is a 2-col grid and
                  .mega-heading spans it with `grid-column: 1 / -1`. An element
                  in between would make the headings children of the wrapper
                  instead of the grid, and the span would stop working. */}
              {SOLUTIONS.map((group) => (
                <Fragment key={group.heading}>
                  <div className="mega-heading">{group.heading}</div>
                  {group.items.map((item) => (
                    // prefetch disabled: the /solutions/* pages aren't built yet
                    // (later in the rebuild). Without this, Next prefetches them
                    // on hover and 404s in the console. Href stays correct so
                    // they light up automatically once the pages exist.
                    <Link
                      key={item.href}
                      className="mega-item"
                      href={item.href}
                      prefetch={false}
                    >
                      <h5>{item.title}</h5>
                      <p>{item.desc}</p>
                    </Link>
                  ))}
                </Fragment>
              ))}
            </div>
          </div>
          <Link
            className={`nav-item${ondemandActive ? " active" : ""}`}
            href="/on-demand"
          >
            On-demand
          </Link>
          {/* Anchors target the landing page so they work from any route. */}
          <a className="nav-item" href="/#pricing">
            Pricing
          </a>
          <a className="nav-item" href="/#stories">
            Case studies
          </a>
          <a className="nav-item" href="/#faq">
            Resources
          </a>
        </div>

        <div className="nav-cta">
          {loggedIn ? (
            <NavProfile />
          ) : (
            <>
              <Button variant="outline" className="rounded-full">
                <Link href="/auth" className="btn btn-ghost text-center">
                  Client login
                </Link>
              </Button>
              <Button asChild className="rounded-full">
                <Link href="/audit">Book free audit</Link>
              </Button>
            </>
          )}
          <button
            className="nav-toggle"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <svg viewBox="0 0 20 20" fill="none" width="18" height="18">
              <path
                d={open ? "M5 5l10 10M15 5L5 15" : "M3 6h14M3 10h14M3 14h14"}
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* The reference ships a toggle button with no drawer behind it. Rather
          than leave a dead control, this is the same nav content as a panel. */}
      <div className={`nav-drawer${open ? " open" : ""}`}>
        {SOLUTIONS.map((group) => (
          <div key={group.heading}>
            <div className="drawer-heading">{group.heading}</div>
            {group.items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                prefetch={false}
                onClick={() => setOpen(false)}
              >
                {item.title}
              </Link>
            ))}
          </div>
        ))}
        <div className="drawer-heading">Explore</div>
        <Link href="/on-demand" onClick={() => setOpen(false)}>
          On-demand
        </Link>
        <a href="/#pricing" onClick={() => setOpen(false)}>
          Pricing
        </a>
        <a href="/#stories" onClick={() => setOpen(false)}>
          Case studies
        </a>
        <a href="/#faq" onClick={() => setOpen(false)}>
          Resources
        </a>
        <div className="drawer-cta">
          {loggedIn ? (
            <>
              <Link
                href={user?.role === "ADMIN" ? "/a/dashboard" : "/dashboard"}
                className="btn btn-primary"
                onClick={() => setOpen(false)}
                prefetch={false}
              >
                Go to dashboard
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/auth"
                className="btn btn-ghost"
                onClick={() => setOpen(false)}
              >
                Client login
              </Link>
              <Link
                href="/audit"
                className="btn btn-primary"
                onClick={() => setOpen(false)}
              >
                Book free audit
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
