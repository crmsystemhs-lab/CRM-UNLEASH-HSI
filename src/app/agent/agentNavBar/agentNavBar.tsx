import { useState } from "react";
import { useTheme } from "@/components/ThemeProvider";
import { Button } from "@/components/ui/button";
import {
  DashboardIcon,
  MyCasesIcon,
  AllCasesIcon,
} from "@/components/ui/AgentNavIcons";
import { AgentBadge } from "@/components/ui/AgentBadge";
import { useAgent } from "../AgentContext/AgentContext";
import AgentNotif from "../AgentNotif/AgentNotif";

export const AGENT_NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", icon: (a: boolean) => <DashboardIcon active={a} /> },
  { key: "my-cases", label: "My Cases", icon: (a: boolean) => <MyCasesIcon active={a} /> },
  { key: "all-cases", label: "All Cases", icon: (a: boolean) => <AllCasesIcon active={a} /> },
];

export type AgentNavbarProps = {
  activePage?: string;
  onNavigate?: (key: string) => void;
  agentName?: string;
  onProfileClick?: () => void;
  role?: string;
  department?: string;
};

export default function AgentNavbar({
  activePage = "my-cases",
  onNavigate = (_key: string) => { },
  agentName = "Agent",
  onProfileClick,
}: AgentNavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [agentBadgeHovered, setAgentBadgeHovered] = useState(false);
  const [logoHovered, setLogoHovered] = useState(false);

  const { agent } = useAgent();
  const { darkMode, toggleTheme } = useTheme();

  const isProfileActive = activePage === "agent-profile";
  const displayName = agent?.firstName ?? agentName;
  const subtitle = agent?.department ?? "";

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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-14">

          {/* Logo */}
          <Button
            variant="ghost"
            onClick={onProfileClick}
            onMouseEnter={() => setLogoHovered(true)}
            onMouseLeave={() => setLogoHovered(false)}
            className="flex items-center gap-2.5 shrink-0 text-left rounded-lg px-2 sm:px-3 py-2 min-w-0"
            aria-label="Go to profile"
            style={{
              background: logoHovered ? "rgba(108,61,232,0.10)" : "transparent",
              border: "none",
              cursor: "pointer",
              transition: "background 0.15s ease",
            }}
          >
            <div className="leading-tight min-w-0">
              <p
                className="text-[11px] sm:text-[13px] font-bold tracking-wide"
                style={{ color: logoHovered ? "#e2d4ff" : "white", transition: "color 0.15s ease" }}
              >
                <span className="sm:hidden">CRM</span>
                <span className="hidden sm:inline">Customer Relationship Management</span>
              </p>
              {subtitle && (
                <p
                  className="text-[10px] sm:text-[11px] font-bold tracking-wide truncate"
                  style={{ color: logoHovered ? "#c4a8ff" : "#9b7fe8", transition: "color 0.15s ease" }}
                >
                  {subtitle}
                </p>
              )}
            </div>
          </Button>

          {/* Desktop Nav Items */}
          <div className="hidden md:flex items-center gap-1">
            {AGENT_NAV_ITEMS.map((item) => {
              const isActive = activePage === item.key;
              const isHovered = hoveredKey === item.key;
              return (
                <Button
                  key={item.key}
                  variant={isActive ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => onNavigate(item.key)}
                  onMouseEnter={() => setHoveredKey(item.key)}
                  onMouseLeave={() => setHoveredKey(null)}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all duration-150 relative"
                  style={{
                    color: isActive || isHovered ? "#c4a8ff" : "#9d8fc4",
                    background: isActive
                      ? "rgba(108,61,232,0.18)"
                      : isHovered
                      ? "rgba(108,61,232,0.10)"
                      : "transparent",
                    boxShadow: isActive ? "0 0 0 2px #c4a8ff33" : undefined,
                    transition: "color 0.15s ease, background 0.15s ease, box-shadow 0.15s ease",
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
                </Button>
              );
            })}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-1 sm:gap-3">
            <div className="hidden sm:block">
              <AgentBadge
                isProfileActive={isProfileActive}
                agentBadgeHovered={agentBadgeHovered}
                setAgentBadgeHovered={setAgentBadgeHovered}
                agentName={displayName}
                onProfileClick={onProfileClick}
              />
            </div>

            <Button
              onClick={toggleTheme}
              variant="outline"
              className="hidden sm:flex px-3 py-1.5 rounded-lg font-semibold shadow bg-gray-100 text-[#18122B] dark:bg-[#393053] dark:text-white border border-[#d3d3d3] dark:border-[#393053] transition-colors text-xs"
              style={{ minWidth: 80 }}
              aria-label="Toggle theme"
            >
              {darkMode ? 'Light' : 'Dark'}
            </Button>

            <AgentNotif />

            {/* Mobile Hamburger */}
            <Button
              variant="ghost"
              className="flex md:hidden items-center justify-center w-8 h-8 rounded-lg text-[#9d8fc4]"
              style={{ background: "rgba(108,61,232,0.12)" }}
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {menuOpen ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              )}
            </Button>
          </div>
        </div>
      </nav>

      {/* Mobile Fullscreen Overlay */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 md:hidden flex flex-col"
          style={{
            background: "linear-gradient(180deg, #0e0320 0%, #1a0530 100%)",
            fontFamily: "'Nunito', 'Poppins', sans-serif",
          }}
        >
          {/* Overlay Header */}
          <div className="flex items-center justify-between px-4 h-14 border-b border-[rgba(108,61,232,0.25)]">
            <div className="leading-tight">
              <p className="text-[13px] font-bold tracking-wide text-white">
                Customer Relationship Management
              </p>
              {subtitle && (
                <p className="text-[11px] font-bold tracking-wide text-[#9b7fe8]">{subtitle}</p>
              )}
            </div>
            <button
              onClick={() => setMenuOpen(false)}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-[#9d8fc4]"
              style={{ background: "rgba(108,61,232,0.12)" }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* Agent info */}
          <div className="px-5 py-4 border-b border-[rgba(108,61,232,0.15)]">
            <p className="text-sm font-bold text-white">{displayName}</p>
            {subtitle && <p className="text-xs text-[#9d8fc4] mt-0.5">{subtitle}</p>}
          </div>

          {/* Nav Items */}
          <div className="flex flex-col gap-1 px-4 py-4 flex-1">
            {AGENT_NAV_ITEMS.map((item) => {
              const isActive = activePage === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => { onNavigate(item.key); setMenuOpen(false); }}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-150 text-left"
                  style={{
                    color: isActive ? "#c4a8ff" : "#9d8fc4",
                    background: isActive ? "rgba(108,61,232,0.18)" : "transparent",
                  }}
                >
                  {item.icon(isActive)}
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Bottom actions */}
          <div className="px-4 pb-6 flex flex-col gap-2 border-t border-[rgba(108,61,232,0.15)] pt-4">
            <button
              onClick={toggleTheme}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-left"
              style={{ color: "#9d8fc4" }}
            >
              {darkMode ? 'Light Mode' : 'Dark Mode'}
            </button>
            <button
              onClick={() => { onProfileClick?.(); setMenuOpen(false); }}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-left"
              style={{
                color: isProfileActive ? "#c4a8ff" : "#9d8fc4",
                background: isProfileActive ? "rgba(108,61,232,0.18)" : "transparent",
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