"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/store/useAuth";
import { useSignout } from "@/hooks/use-signout";
import { useUnreadCount } from "@/hooks/use-unread-count";
import { usePortalSso } from "@/hooks/use-portal-sso";
import {
  AttentionCounts,
  useAttentionCounts,
} from "@/hooks/use-attention-counts";
import { NotificationSheet } from "@/components/notifications/notification-sheet";
import { BrandLockup } from "@/components/Logo";

/**
 * StaxisShell — the new dashboard shell in the STAXIS app style, matching
 * design-reference/client-dashboard.html (`.app`/`.sidebar`/`.topbar`). Styles
 * come from the scoped `app/(user)/staxis-app.css` (`.staxis-app`). Reuses the
 * real wiring: auth store, signout, and the existing notification sheet.
 *
 * Role-aware so the admin `(a)` layout can adopt it next phase; only `client`
 * is wired this phase.
 */

type AdminPosition = "SUPER_ADMIN" | "ADMIN" | "MODERATOR";

const SUPER_ONLY: AdminPosition[] = ["SUPER_ADMIN"];
const ADMIN_OR_SUPER: AdminPosition[] = ["SUPER_ADMIN", "ADMIN"];

type NavItem = {
  label: string;
  href: string;
  icon: React.ReactNode;
  disabled?: boolean;
  badge?: string;
  /**
   * Which slice of the On-Demand "needs attention" counts this item owns.
   * `all` is for the client's single On-Demand entry, which covers both quotes
   * and orders. Omitted means no count badge.
   */
  attention?: keyof AttentionCounts;
  /**
   * Admin positions permitted to see this item. When declared, filtering fails
   * closed if `user?.adminPosition` is absent or not in the list.
   */
  allowedPositions?: readonly AdminPosition[];
};

// Inline SVGs mirror the mockup's nav icons.
const I = {
  dashboard: (
    <svg className="nav-icon" viewBox="0 0 20 20" fill="none">
      <path
        d="M3 10l7-7 7 7v8a1 1 0 01-1 1h-4v-6H8v6H4a1 1 0 01-1-1v-8z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  ),
  analytics: (
    <svg className="nav-icon" viewBox="0 0 20 20" fill="none">
      <path
        d="M3 15L7 10l3 3 7-8M17 10v7H3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
  billing: (
    <svg className="nav-icon" viewBox="0 0 20 20" fill="none">
      <rect
        x="2"
        y="5"
        width="16"
        height="11"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M2 9h16" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  ),
  support: (
    <svg className="nav-icon" viewBox="0 0 20 20" fill="none">
      <path
        d="M17 10a7 7 0 00-14 0v4a2 2 0 002 2h1v-6H4M17 10v4a2 2 0 01-2 2h-3v-2h3v-4h-2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
  itManager: (
    <svg className="nav-icon" viewBox="0 0 20 20" fill="none">
      <circle cx="10" cy="7" r="3" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M3 17c0-3.5 3-6 7-6s7 2.5 7 6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  ),
  settings: (
    <svg className="nav-icon" viewBox="0 0 20 20" fill="none">
      <circle cx="10" cy="10" r="3" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M10 2v2m0 12v2M2 10h2m12 0h2M4.2 4.2l1.4 1.4m8.8 8.8l1.4 1.4M4.2 15.8l1.4-1.4m8.8-8.8l1.4-1.4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  ),
  help: (
    <svg className="nav-icon" viewBox="0 0 20 20" fill="none">
      <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M8 8a2 2 0 114 0c0 1-2 1-2 3m0 2h.01"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  ),
  bell: (
    <svg className="nav-icon" viewBox="0 0 20 20" fill="none">
      <path
        d="M4 8a6 6 0 1112 0v4l2 3H2l2-3V8zm4 8a2 2 0 004 0"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
  subscribers: (
    <svg className="nav-icon" viewBox="0 0 20 20" fill="none">
      <path
        d="M13 7a3 3 0 11-6 0 3 3 0 016 0zM3 17a7 7 0 0114 0"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  ),
  plans: (
    <svg className="nav-icon" viewBox="0 0 20 20" fill="none">
      <path
        d="M4 5h12v10H4V5zm0-2v14M16 3v14"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  ),
  tickets: (
    <svg className="nav-icon" viewBox="0 0 20 20" fill="none">
      <path
        d="M3 7a2 2 0 012-2h10a2 2 0 012 2v2a2 2 0 100 4v2a2 2 0 01-2 2H5a2 2 0 01-2-2v-2a2 2 0 100-4V7z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  ),
  blog: (
    <svg className="nav-icon" viewBox="0 0 20 20" fill="none">
      <path
        d="M4 4h12v12H4V4zm3 4h6M7 12h6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  ),
  seo: (
    <svg className="nav-icon" viewBox="0 0 20 20" fill="none">
      <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M13.5 13.5L17 17"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  ),
  careers: (
    <svg className="nav-icon" viewBox="0 0 20 20" fill="none">
      <path
        d="M3.5 7h13v8.5h-13V7zm4.5 0V5a1 1 0 011-1h2a1 1 0 011 1v2M3.5 11h13"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
  holiday: (
    <svg className="nav-icon" viewBox="0 0 20 20" fill="none">
      <path
        d="M4 5.5h12v10.5H4V5.5zm0 3.5h12M7 3.5v3M13 3.5v3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
  broadcast: (
    <svg className="nav-icon" viewBox="0 0 20 20" fill="none">
      <path
        d="M4 5l7-3 5 5-3 7-9-9zm7 3a2 2 0 100 4 2 2 0 000-4z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  ),
  audit: (
    <svg className="nav-icon" viewBox="0 0 20 20" fill="none">
      <path
        d="M4 4h12v14H4V4zm3 4h6m-6 3h6m-6 3h4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  ),
  team: (
    <svg className="nav-icon" viewBox="0 0 20 20" fill="none">
      <circle cx="7" cy="7" r="3" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="14" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M2 17c0-2.5 2-4.5 5-4.5s5 2 5 4.5M12 17c0-1.8 1-3.2 3-3.2s3 1.4 3 3.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  ),
  services: (
    <svg className="nav-icon" viewBox="0 0 20 20" fill="none">
      <path
        d="M4 5h5v5H4V5zm7 0h5v5h-5V5zM4 12h5v3H4v-3zm7 0h5v3h-5v-3z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  ),
  requests: (
    <svg className="nav-icon" viewBox="0 0 20 20" fill="none">
      <path
        d="M4 4h12v9H8l-4 3V4z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M7 8h6M7 10.5h4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  ),
  orders: (
    <svg className="nav-icon" viewBox="0 0 20 20" fill="none">
      <path
        d="M4 6h12l-1 10H5L4 6zm3 0V5a3 3 0 016 0v1"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  ),
  portal: (
    <svg className="nav-icon" viewBox="0 0 20 20" fill="none">
      <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M3 10h14M10 3c2 2 3 4.5 3 7s-1 5-3 7c-2-2-3-4.5-3-7s1-5 3-7z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  ),
  contact: (
    <svg className="nav-icon" viewBox="0 0 20 20" fill="none">
      <rect
        x="2.5"
        y="4.5"
        width="15"
        height="11"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M3.5 6l6.5 4.5L16.5 6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
};

const CLIENT_NAV: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: I.dashboard },
  {
    label: "Analytics",
    href: "/analytics",
    icon: I.analytics,
    disabled: true,
    badge: "Soon",
  },
  // Badge covers both halves of On-Demand: quotes to approve, orders to pay.
  { label: "On-Demand", href: "/services", icon: I.services, attention: "total" },
  { label: "Billing", href: "/billing", icon: I.billing },
  { label: "Support", href: "/support", icon: I.support },
  { label: "IT Manager", href: "/it-manager", icon: I.itManager },
];

const CLIENT_NAV_SECONDARY: NavItem[] = [
  { label: "Settings", href: "/settings", icon: I.settings },
  { label: "Get Help", href: "/contact", icon: I.help },
];

const ADMIN_NAV: NavItem[] = [
  { label: "Dashboard", href: "/a/dashboard", icon: I.dashboard },
  { label: "Subscribers", href: "/a/subscribers", icon: I.subscribers, allowedPositions: ADMIN_OR_SUPER },
  { label: "Plans", href: "/a/plans", icon: I.plans, allowedPositions: ADMIN_OR_SUPER },
  { label: "Services", href: "/a/services", icon: I.services },
  { label: "Requests", href: "/a/requests", icon: I.requests, attention: "requests" },
  { label: "Orders", href: "/a/orders", icon: I.orders, attention: "orders" },
  { label: "Payments", href: "/a/payments", icon: I.audit, allowedPositions: ADMIN_OR_SUPER },
  { label: "Tickets", href: "/a/tickets", icon: I.tickets },
  { label: "Contact", href: "/a/contact", icon: I.contact },
  { label: "Blog", href: "/a/blog", icon: I.blog },
  { label: "SEO", href: "/a/seo", icon: I.seo, allowedPositions: ADMIN_OR_SUPER },
  { label: "Broadcast", href: "/a/broadcast", icon: I.broadcast, allowedPositions: ADMIN_OR_SUPER },
  { label: "Holidays", href: "/a/holidays", icon: I.holiday, allowedPositions: ADMIN_OR_SUPER },
  { label: "Careers", href: "/a/careers", icon: I.careers, allowedPositions: ADMIN_OR_SUPER },
  { label: "Data requests", href: "/a/data-requests", icon: I.audit, allowedPositions: ADMIN_OR_SUPER },
  { label: "Audit", href: "/a/audit", icon: I.audit, allowedPositions: ADMIN_OR_SUPER },
  { label: "Team", href: "/a/team", icon: I.team, allowedPositions: SUPER_ONLY },
];

const ADMIN_NAV_SECONDARY: NavItem[] = [
  { label: "Settings", href: "/settings", icon: I.settings },
  { label: "Get Help", href: "/contact", icon: I.help },
];

function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function StaxisShell({
  variant = "client",
  children,
}: {
  variant?: "client" | "admin";
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user } = useAuth();
  const handleSignout = useSignout();
  const { count: unreadCount, setCount: setUnreadCount } = useUnreadCount();
  const { counts: attention } = useAttentionCounts(variant);
  const portal = usePortalSso();

  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const isAdmin = variant === "admin";
  const adminPosition = user?.adminPosition as AdminPosition | undefined;
  const nav = isAdmin
    ? ADMIN_NAV.filter((item) => {
        if (!item.allowedPositions) return true;
        if (!adminPosition) return false;
        return item.allowedPositions.includes(adminPosition);
      })
    : CLIENT_NAV;
  const navSecondary = isAdmin ? ADMIN_NAV_SECONDARY : CLIENT_NAV_SECONDARY;

  const fullName =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
    user?.email ||
    "User";
  const email = user?.email ?? "";
  const roleLabel = variant === "admin" ? "Administrator" : "User";

  function toggleSidebar() {
    if (typeof window !== "undefined" && window.innerWidth <= 900) {
      setDrawerOpen((o) => !o);
    } else {
      setCollapsed((c) => !c);
    }
  }

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  function renderNavLink(item: NavItem) {
    const active = !item.disabled && isActive(item.href);
    const cls = `nav-link${active ? " active" : ""}${item.disabled ? " disabled" : ""}`;
    const count = item.attention ? attention[item.attention] : 0;
    const inner = (
      <>
        {item.icon}
        <span className="nav-label">{item.label}</span>
        {item.badge && <span className="nav-badge">{item.badge}</span>}
        {count > 0 && (
          <span
            className="nav-badge nav-badge-alert"
            aria-label={`${count} needing attention`}
          >
            {count > 99 ? "99+" : count}
          </span>
        )}
      </>
    );
    if (item.disabled) {
      return (
        <span key={item.label} className={cls} aria-disabled="true">
          {inner}
        </span>
      );
    }
    return (
      <Link
        key={item.label}
        href={item.href}
        className={cls}
        prefetch={false}
        onClick={() => setDrawerOpen(false)}
      >
        {inner}
      </Link>
    );
  }

  return (
    <>
      <NotificationSheet
        open={notifOpen}
        onOpenChange={setNotifOpen}
        onUnreadCountChange={setUnreadCount}
      />

      <div className={`app${collapsed ? " collapsed" : ""}`}>
        {/* Mobile drawer backdrop */}
        {drawerOpen && (
          <div
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(10,10,15,0.4)",
              zIndex: 49,
            }}
          />
        )}

        {/* SIDEBAR */}
        <aside className={`sidebar${drawerOpen ? " open" : ""}`}>
          <div className="sidebar-brand">
            <BrandLockup compact />
            <div className="brand-text">
              <span className="role">{roleLabel}</span>
            </div>
          </div>

          <nav className="sidebar-nav">
            {nav.map(renderNavLink)}
            <div className="sidebar-divider" />
            {navSecondary.map(renderNavLink)}
            {portal.enabled && (
              <button
                type="button"
                className="nav-link"
                onClick={() => {
                  setDrawerOpen(false);
                  void portal.open();
                }}
                disabled={portal.opening}
                style={{ width: "100%", textAlign: "left" }}
              >
                {I.portal}
                <span className="nav-label">
                  {portal.opening ? "Opening…" : "Domains and hosting"}
                </span>
              </button>
            )}
            <button
              type="button"
              className="nav-link"
              onClick={() => setNotifOpen(true)}
              style={{ width: "100%", textAlign: "left" }}
            >
              {I.bell}
              <span className="nav-label">Notifications</span>
              {unreadCount > 0 && (
                <span className="nav-badge nav-badge-alert">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>
          </nav>

          <div className="sidebar-foot" ref={profileRef}>
            <div
              className="sidebar-profile"
              onClick={() => setMenuOpen((o) => !o)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setMenuOpen((o) => !o);
                } else if (e.key === "Escape") {
                  setMenuOpen(false);
                }
              }}
              role="button"
              tabIndex={0}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label={`Account menu for ${fullName}`}
              style={{ position: "relative" }}
            >
              <div className="profile-avatar">{initialsOf(fullName)}</div>
              <div className="profile-info">
                <div className="profile-name">{fullName}</div>
                <div className="profile-email">{email}</div>
              </div>
              <svg
                className="profile-more"
                width="16"
                height="16"
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="10" cy="5" r="1.5" fill="currentColor" />
                <circle cx="10" cy="10" r="1.5" fill="currentColor" />
                <circle cx="10" cy="15" r="1.5" fill="currentColor" />
              </svg>

              {menuOpen && (
                <div
                  role="menu"
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    position: "absolute",
                    bottom: "calc(100% + 6px)",
                    left: 0,
                    right: 0,
                    background: "var(--bg-card)",
                    border: "1px solid var(--line-strong)",
                    borderRadius: "var(--r-md)",
                    boxShadow: "var(--shadow-lg)",
                    padding: 6,
                    zIndex: 20,
                  }}
                >
                  <Link
                    href="/settings"
                    role="menuitem"
                    prefetch={false}
                    onClick={() => setMenuOpen(false)}
                    style={{
                      display: "block",
                      padding: "9px 10px",
                      borderRadius: "var(--r-sm)",
                      fontSize: 13.5,
                    }}
                  >
                    Settings
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      handleSignout();
                    }}
                    style={{
                      display: "block",
                      width: "100%",
                      textAlign: "left",
                      padding: "9px 10px",
                      borderRadius: "var(--r-sm)",
                      fontSize: 13.5,
                      color: "var(--signal)",
                    }}
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* MAIN */}
        <main className="main">
          <div className="topbar">
            <div className="topbar-left">
              <button
                className="icon-btn"
                onClick={toggleSidebar}
                aria-label="Toggle sidebar"
                type="button"
              >
                <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                  <path
                    d="M3 5h14M3 10h14M3 15h14"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
            <div className="topbar-right">
              <button
                className="icon-btn"
                onClick={() => setNotifOpen(true)}
                aria-label="Notifications"
                type="button"
                style={{ position: "relative" }}
              >
                <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                  <path
                    d="M4 8a6 6 0 1112 0v4l2 3H2l2-3V8zm4 8a2 2 0 004 0"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {unreadCount > 0 && (
                  <span
                    style={{
                      position: "absolute",
                      top: 4,
                      right: 4,
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      background: "var(--signal)",
                    }}
                  />
                )}
              </button>
            </div>
          </div>

          <div className="content">{children}</div>
        </main>
      </div>
    </>
  );
}
