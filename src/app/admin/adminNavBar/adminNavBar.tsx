import { useState } from "react";
import { useTheme } from "@/components/ThemeProvider";
import {
  DashboardIcon,
  AgentsIcon,
  CustomerProfileIcon,
  CasesIcon,
  SLAIcon,
} from "@/components/ui/AdminNavIcons";
import { AdminBadge } from "@/components/ui/AdminBadge";

export type NavItem = {
  key: string;
  label: string;
  icon: (active: boolean) => React.ReactNode;
};

export type NavbarProps = {
  activePage: string;
  onNavigate: (key: string) => void;
  adminName?: string;
  onProfileClick?: () => void;
};

export const NAV_ITEMS: NavItem[] = [
  { key: "dashboard",      label: "Dashboard",        icon: (a) => <DashboardIcon active={a} /> },
  { key: "agents",         label: "Manage User",      icon: (a) => <AgentsIcon active={a} /> },
  { key: "customer",       label: "Customer Profile", icon: (a) => <CustomerProfileIcon active={a} /> },
  { key: "cases",          label: "Cases",            icon: (a) => <CasesIcon active={a} /> },
  { key: "sla-escalation", label: "SLA & Escalation", icon: (a) => <SLAIcon active={a} /> },
];

export default function Navbar({
  activePage,
  onNavigate,
  adminName = "Admin",
  onProfileClick,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [adminBadgeHovered, setAdminBadgeHovered] = useState(false);
  const [logoHovered, setLogoHovered] = useState(false);
  const { darkMode, toggleTheme } = useTheme();

  const isProfileActive = activePage === "admin-profile";

  return (
    <>
      <nav
        className="w-full z-50 sticky top-0"
        style={{
          background: "linear-gradient(90deg, #0e0320 0%, #1a0530 50%, #0f0720 100%)",
          borderBottom: "1px solid rgba(108,61,232,0.25)",
          boxShadow: "0 2px 24px rgba(76,47,199,0.15)",
          fontFamily: "'Nunito', 'Poppins', sans-serif",
        }}
      >
        <div className="w-full max-w-7xl mx-auto px-4 flex items-center justify-between h-14 overflow-hidden">

          {/* Logo */}
          <button
            onClick={onProfileClick}
            onMouseEnter={() => setLogoHovered(true)}
            onMouseLeave={() => setLogoHovered(false)}
            className="flex items-center gap-2 shrink-0 rounded-lg px-2 py-1.5 border-none outline-none"
            aria-label="Go to admin profile"
            style={{
              background: logoHovered ? "rgba(108,61,232,0.10)" : "transparent",
              cursor: "pointer",
              transition: "background 0.15s ease",
              flexShrink: 0,
            }}
          >
            <div className="leading-tight">
              {/* Mobile */}
              <p
                className="text-[11px] sm:text-[12px] font-bold tracking-wide whitespace-nowrap"
                style={{ color: logoHovered ? "#e2d4ff" : "white", transition: "color 0.15s ease" }}
              >
                <span className="md:hidden">CRM</span>
                <span className="hidden md:inline">Customer Relationship Management</span>
              </p>
              <p
                className="text-[10px] font-bold tracking-wide whitespace-nowrap"
                style={{ color: logoHovered ? "#c4a8ff" : "#9b7fe8", transition: "color 0.15s ease" }}
              >
                Admin Portal
              </p>
            </div>
          </button>

          {/* Desktop Version Nav Links */}
          <div className="hidden lg:flex items-center gap-0.5 flex-1 justify-center px-2 min-w-0">
            {NAV_ITEMS.map((item) => {
              const isManageUser = item.key === "agents";
              const isActive = isManageUser
                ? activePage === "agents" || activePage === "manage-user"
                : activePage === item.key;
              const isHovered = hoveredKey === item.key;

              return (
                <button
                  key={item.key}
                  onClick={() => onNavigate(item.key)}
                  onMouseEnter={() => setHoveredKey(item.key)}
                  onMouseLeave={() => setHoveredKey(null)}
                  className="relative flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150"
                  style={{
                    color: isActive || isHovered ? "#c4a8ff" : "#9d8fc4",
                    background: isActive
                      ? "rgba(108,61,232,0.18)"
                      : isHovered
                      ? "rgba(108,61,232,0.10)"
                      : "transparent",
                    boxShadow: isActive ? "0 0 0 1.5px #c4a8ff33" : undefined,
                    transition: "color 0.15s ease, background 0.15s ease, box-shadow 0.15s ease",
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  {item.icon(isActive)}
                  {item.label}
                  {(isActive || isHovered) && (
                    <span
                      className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full"
                      style={{ background: "linear-gradient(90deg, #4c2fc7, #6c3de8)" }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden lg:block">
              <AdminBadge
                activePage={activePage}
                adminBadgeHovered={adminBadgeHovered}
                setAdminBadgeHovered={setAdminBadgeHovered}
                adminName={adminName}
                onProfileClick={onProfileClick}
              />
            </div>

            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="hidden sm:flex px-3 py-1.5 rounded-lg font-semibold text-xs whitespace-nowrap border transition-colors"
              style={{
                background: darkMode ? "#393053" : "#f3f0ff",
                color: darkMode ? "white" : "#18122B",
                borderColor: darkMode ? "#393053" : "#d3d3d3",
                cursor: "pointer",
                minWidth: 64,
              }}
              aria-label="Toggle theme"
            >
              {darkMode ? "Light" : "Dark"}
            </button>

            {/* Hamburger */}
            <button
              className="flex lg:hidden items-center justify-center w-8 h-8 rounded-lg border-none"
              style={{
                background: "rgba(108,61,232,0.15)",
                color: "#9d8fc4",
                cursor: "pointer",
              }}
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {menuOpen ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Fullscreen */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden flex flex-col"
          style={{
            background: "linear-gradient(180deg, #0e0320 0%, #1a0530 100%)",
            fontFamily: "'Nunito', 'Poppins', sans-serif",
          }}
        >
          <div className="flex items-center justify-between px-4 h-14 border-b border-[rgba(108,61,232,0.25)]">
            <div className="leading-tight">
              <p className="text-[13px] font-bold tracking-wide text-white">
                Customer Relationship Management
              </p>
              <p className="text-[11px] font-bold tracking-wide text-[#9b7fe8]">Admin Portal</p>
            </div>
            <button
              onClick={() => setMenuOpen(false)}
              className="w-8 h-8 flex items-center justify-center rounded-lg border-none"
              style={{ background: "rgba(108,61,232,0.15)", color: "#9d8fc4", cursor: "pointer" }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* Admin info */}
          <div className="px-5 py-4 border-b border-[rgba(108,61,232,0.15)]">
            <p className="text-sm font-bold text-white">{adminName}</p>
            <p className="text-xs text-[#9d8fc4] mt-0.5">Admin Portal</p>
          </div>

          {/* Nav Items */}
          <div className="flex flex-col gap-1 px-4 py-4 flex-1 overflow-y-auto">
            {NAV_ITEMS.map((item) => {
              const isManageUser = item.key === "agents";
              const isActive = isManageUser
                ? activePage === "agents" || activePage === "manage-user"
                : activePage === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => { onNavigate(item.key); setMenuOpen(false); }}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-150 text-left border-none w-full"
                  style={{
                    color: isActive ? "#c4a8ff" : "#9d8fc4",
                    background: isActive ? "rgba(108,61,232,0.18)" : "transparent",
                    cursor: "pointer",
                  }}
                >
                  {item.icon(isActive)}
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Bottom actions */}
          <div className="px-4 pb-8 flex flex-col gap-1 border-t border-[rgba(108,61,232,0.15)] pt-4">
            <button
              onClick={toggleTheme}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-left border-none w-full"
              style={{ color: "#9d8fc4", background: "transparent", cursor: "pointer" }}
            >
              {darkMode ? "Light Mode" : "Dark Mode"}
            </button>
            <button
              onClick={() => { onProfileClick?.(); setMenuOpen(false); }}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-left border-none w-full"
              style={{
                color: isProfileActive ? "#c4a8ff" : "#9d8fc4",
                background: isProfileActive ? "rgba(108,61,232,0.18)" : "transparent",
                cursor: "pointer",
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                stroke={isProfileActive ? "#c4a8ff" : "#9d8fc4"} strokeWidth="2"
                strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              View Profile
            </button>
          </div>
        </div>
      )}
    </>
  );
}