"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/store/useAuth";
import { useSignout } from "@/hooks/use-signout";
import { getDashboardPath } from "@/hooks/use-role-redirect";

function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// Shown in the nav's CTA slot in place of "Client login" / "Book free audit"
// once a user is authenticated — mirrors the profile-icon pattern from the
// old design. `_hasHydrated` gates rendering so a logged-out flash never
// shows for a second before the persisted session loads.
export function NavProfile() {
  const { user, _hasHydrated } = useAuth();
  const handleSignout = useSignout();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!_hasHydrated || !user) return null;

  const fullName =
    [user.firstName, user.lastName].filter(Boolean).join(" ") || user.email || "User";
  const isAdmin = user.role === "ADMIN";
  const dashboardHref = getDashboardPath(user);

  return (
    <div className="nav-profile" ref={ref}>
      <button
        type="button"
        className="nav-profile-trigger"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account menu for ${fullName}`}
      >
        <span className="nav-profile-avatar" aria-hidden="true">{initialsOf(fullName)}</span>
      </button>

      {open && (
        <div className="nav-profile-menu" role="menu">
          <div className="nav-profile-header">
            <span className="nav-profile-avatar lg">{initialsOf(fullName)}</span>
            <div>
              <div className="nav-profile-name">{fullName}</div>
              <div className="nav-profile-email">{user.email}</div>
            </div>
          </div>
          <Link
            href={dashboardHref}
            className="nav-profile-item"
            role="menuitem"
            onClick={() => setOpen(false)}
            prefetch={false}
          >
            Dashboard
          </Link>
          {!isAdmin && (
            <Link
              href="/settings"
              className="nav-profile-item"
              role="menuitem"
              onClick={() => setOpen(false)}
              prefetch={false}
            >
              Settings
            </Link>
          )}
          <button
            type="button"
            className="nav-profile-item danger"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              handleSignout();
            }}
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
