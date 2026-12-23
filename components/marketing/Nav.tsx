"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/store/useAuth";
import { NavProfile } from "./NavProfile";
import { getDashboardPath } from "@/hooks/use-role-redirect";
import { Logo } from "../Logo";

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
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const pathname = usePathname();
  const { user, _hasHydrated } = useAuth();
  const loggedIn = _hasHydrated && !!user;
  // The reference marks the current section's nav-item active per page.
  const solutionsActive = pathname?.startsWith("/solutions");
  const ondemandActive = pathname?.startsWith("/on-demand");
  const caseStudiesActive = pathname === "/case-studies";

  const navRef = useRef<HTMLElement>(null);
  const solutionsRef = useRef<HTMLDivElement>(null);
  // The drawer is a fixed-position overlay that must start exactly under the
  // nav bar. It can't be `top: <nav height>`, because the PromoBar sits above
  // the nav until the page is scrolled — so the nav's own bottom edge is
  // measured when the drawer opens. Body scroll is locked while it's open, so
  // that measurement can't go stale except on resize.
  const [drawerTop, setDrawerTop] = useState(68);

  useEffect(() => {
    if (!solutionsOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        solutionsRef.current &&
        !solutionsRef.current.contains(e.target as Node)
      ) {
        setSolutionsOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSolutionsOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [solutionsOpen]);

  useEffect(() => {
    if (!open) return;
    const measure = () => {
      // The drawer is display:none above 900px, so a rotate/resize past the
      // breakpoint would otherwise leave body scroll locked with no visible
      // menu to close.
      if (window.innerWidth > 900) {
        setOpen(false);
        return;
      }
      const rect = navRef.current?.getBoundingClientRect();
      if (rect) setDrawerTop(Math.max(0, Math.round(rect.bottom)));
    };
    measure();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("resize", measure);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("resize", measure);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Close on navigation — hash links inside the drawer don't unmount it, and a
  // drawer left open over the destination page would look like a broken route.
  useEffect(() => {
    setOpen(false);
    setSolutionsOpen(false);
  }, [pathname]);

  return (
    <>
      <nav className="nav" ref={navRef}>
        <div className="mk-container nav-inner">
          <Logo className="nav-brand" />

          <div className="nav-links">
            <div
              ref={solutionsRef}
              className={`nav-item${solutionsActive ? " active" : ""}${solutionsOpen ? " open" : ""}`}
              onMouseEnter={() => setSolutionsOpen(true)}
              onMouseLeave={() => setSolutionsOpen(false)}
            >
              <button
                type="button"
                aria-haspopup="true"
                aria-expanded={solutionsOpen}
                aria-controls="solutions-mega"
                onClick={() => setSolutionsOpen((v) => !v)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setSolutionsOpen(false);
                }}
                style={{
                  background: "none",
                  border: "none",
                  color: "inherit",
                  font: "inherit",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  padding: 0,
                }}
              >
                Solutions <span className="chev" aria-hidden="true">▾</span>
              </button>
              <div id="solutions-mega" className="mega" role="menu">
                {/* Fragment, not a wrapper div: .mega is a 2-col grid and
                    .mega-heading spans it with `grid-column: 1 / -1`. An element
                    in between would make the headings children of the wrapper
                    instead of the grid, and the span would stop working. */}
                {SOLUTIONS.map((group) => (
                  <Fragment key={group.heading}>
                    <div className="mega-heading">{group.heading}</div>
                    {group.items.map((item) => (
                      <Link
                        key={item.href}
                        className="mega-item"
                        role="menuitem"
                        href={item.href}
                        prefetch={false}
                        onClick={() => setSolutionsOpen(false)}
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
            <Link className="nav-item" href="/#pricing">
              Pricing
            </Link>
            <Link
              className={`nav-item${caseStudiesActive ? " active" : ""}`}
              href="/case-studies"
            >
              Case studies
            </Link>
            <Link className="nav-item" href="/#faq">
              Resources
            </Link>
          </div>

          <div className="nav-cta">
            {loggedIn ? (
              <NavProfile />
            ) : (
              <>
                <Link href="/auth" className="btn btn-ghost">
                  Client login
                </Link>
                <Link href="/audit" className="btn btn-primary nav-primary">
                  Book free audit
                </Link>
              </>
            )}
            <button
              type="button"
              className="nav-toggle"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="nav-drawer"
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
      </nav>

      {/* Rendered as a sibling of <nav>, not a child: `.nav` sets
          `backdrop-filter`, which makes it a containing block for
          fixed-position descendants — a drawer nested inside it would be
          clipped to the 60px bar instead of filling the viewport. */}
      <div
        id="nav-drawer"
        className={`nav-drawer${open ? " open" : ""}`}
        style={{ top: drawerTop }}
        aria-hidden={!open}
      >
        <div className="nav-drawer-scroll">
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
          <Link href="/#pricing" onClick={() => setOpen(false)}>
            Pricing
          </Link>
          <Link href="/case-studies" onClick={() => setOpen(false)}>
            Case studies
          </Link>
          <Link href="/#faq" onClick={() => setOpen(false)}>
            Resources
          </Link>
        </div>

        {/* Pinned outside the scroll area — these were previously the last
            thing in a page-length list, so they were unreachable without
            scrolling all the way down. */}
        <div className="drawer-cta">
          {loggedIn ? (
            <Link
              href={getDashboardPath(user)}
              className="btn btn-primary"
              onClick={() => setOpen(false)}
              prefetch={false}
            >
              Go to dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/audit"
                className="btn btn-primary"
                onClick={() => setOpen(false)}
              >
                Book free audit
              </Link>
              <Link
                href="/auth"
                className="btn btn-ghost"
                onClick={() => setOpen(false)}
              >
                Client login
              </Link>
            </>
          )}
        </div>
      </div>
    </>
  );
}
