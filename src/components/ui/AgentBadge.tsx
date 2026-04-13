import React from "react";

export type AgentBadgeProps = {
  isProfileActive: boolean;
  agentBadgeHovered: boolean;
  setAgentBadgeHovered: (v: boolean) => void;
  agentName: string;
  onProfileClick?: () => void;
};

export const AgentBadge: React.FC<AgentBadgeProps> = ({
  isProfileActive,
  agentBadgeHovered,
  setAgentBadgeHovered,
  agentName,
  onProfileClick,
}) => (
  <button
    type="button"
    onClick={onProfileClick}
    onMouseEnter={() => setAgentBadgeHovered(true)}
    onMouseLeave={() => setAgentBadgeHovered(false)}
    className="flex items-center gap-2 rounded-lg focus:outline-none"
    aria-label="Go to profile"
    style={{
      background: isProfileActive || agentBadgeHovered
        ? "rgba(108,61,232,0.18)"
        : "transparent",
      border: isProfileActive
        ? "1px solid rgba(196,168,255,0.4)"
        : agentBadgeHovered
        ? "1px solid rgba(196,168,255,0.25)"
        : "1px solid transparent",
      boxShadow: isProfileActive ? "0 0 0 2px #c4a8ff33" : "none",
      padding: "5px 8px",
      cursor: "pointer",
      transition: "background 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease",
    }}
  >
    <span
      className="text-xs font-semibold hidden sm:block"
      style={{
        color: isProfileActive || agentBadgeHovered ? "#c4a8ff" : "#b3a4d4",
        transition: "color 0.15s ease",
      }}
    >
      {agentName}
    </span>
    <div
      className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
      style={{
        background: isProfileActive || agentBadgeHovered
          ? "linear-gradient(135deg, #6c3de8, #a078ff)"
          : "linear-gradient(135deg, #4c2fc7, #6c3de8)",
        boxShadow: isProfileActive
          ? "0 0 0 2px #c4a8ff, 0 0 10px rgba(196,168,255,0.4)"
          : agentBadgeHovered
          ? "0 0 0 2px #c4a8ff, 0 0 12px rgba(196,168,255,0.45)"
          : "none",
        transition: "background 0.15s ease, box-shadow 0.15s ease",
      }}
    >
      <span
        style={{
          filter: isProfileActive || agentBadgeHovered ? "drop-shadow(0 0 3px #c4a8ff)" : "none",
          transition: "filter 0.15s ease",
          fontSize: "12px",
          fontWeight: 700,
        }}
      >
        {agentName.charAt(0).toUpperCase()}
      </span>
    </div>
  </button>
);
