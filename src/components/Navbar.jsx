import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const PRIMARY_NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/progress", label: "Progress Intelligence" },
  { to: "/learning-centre", label: "Learning Centre" },
  { to: "/challenges", label: "Challenges" },
  { to: "/assessments", label: "Weekly Assessment" },
  { to: "/message-analyzer", label: "Message Analyzer" },
  { to: "/ai-assistant", label: "AI Assistant" },
  { to: "/leaderboard", label: "Leaderboard" },
];

function navLinkClass({ isActive }) {
  return [
    "whitespace-nowrap rounded-md px-2 py-2 text-[13px] font-medium transition-colors",
    isActive
      ? "bg-brand-soft text-brand"
      : "text-text-secondary hover:bg-surface-muted hover:text-text-primary",
  ].join(" ");
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, loading } = useAuth();

  const closeMenu = () => setMobileOpen(false);

  const accountItems = user
    ? [{ to: "/profile", label: "Profile" }]
    : [
        { to: "/login", label: "Login" },
        { to: "/register", label: "Register", isPrimary: true },
      ];

  function renderAccountLink(item) {
    return (
      <NavLink
        key={item.to}
        to={item.to}
        onClick={closeMenu}
        className={({ isActive }) =>
          item.isPrimary
            ? "whitespace-nowrap rounded-md bg-brand px-3 py-2 text-sm font-medium text-brand-contrast transition-colors hover:bg-brand-hover"
            : navLinkClass({ isActive })
        }
      >
        {item.label}
      </NavLink>
    );
  }

  return (
    <header className="relative z-20 border-b border-border bg-surface">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          to={user ? "/dashboard" : "/login"}
          onClick={closeMenu}
          className="flex shrink-0 items-center gap-2 text-sm font-semibold tracking-tight text-text-primary sm:text-base"
        >
          <span
            aria-hidden="true"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-brand text-xs font-bold text-brand-contrast"
          >
            DS
          </span>
          <span>DigitalSafetyEcosystem</span>
        </Link>

        {!loading && user && (
          <nav
            aria-label="Primary"
            className="hidden min-w-0 flex-1 items-center justify-center gap-0.5 lg:flex"
          >
            {PRIMARY_NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} className={navLinkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>
        )}

        {!loading && (
          <div className="hidden shrink-0 items-center gap-2 lg:flex">
            {accountItems.map(renderAccountLink)}
          </div>
        )}

        <button
          type="button"
          className="inline-flex shrink-0 items-center justify-center rounded-md border border-border px-3 py-2 text-sm font-medium text-text-primary hover:bg-surface-muted lg:hidden"
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label={
            mobileOpen ? "Close navigation menu" : "Open navigation menu"
          }
          onClick={() => setMobileOpen((previous) => !previous)}
        >
          {mobileOpen ? "Close" : "Menu"}
        </button>
      </div>

      {mobileOpen && !loading && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-border bg-surface px-4 py-3 lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {user &&
              PRIMARY_NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={closeMenu}
                  className={navLinkClass}
                >
                  {item.label}
                </NavLink>
              ))}
          </div>

          <div className="mt-3 flex flex-col gap-1 border-t border-border pt-3">
            {accountItems.map(renderAccountLink)}
          </div>
        </nav>
      )}
    </header>
  );
}
