import React from "react";

export type AdminBadgeProps = {
  activePage: string;
  adminBadgeHovered: boolean;
  setAdminBadgeHovered: (v: boolean) => void;
  adminName: string;
  onProfileClick?: () => void;
};

export const AdminBadge: React.FC<AdminBadgeProps> = ({
  activePage,
  adminBadgeHovered,
  setAdminBadgeHovered,
  adminName,
  onProfileClick,
}) => (
  <button
    type="button"
    className="flex items-center gap-2 rounded-lg focus:outline-none"
    onClick={onProfileClick}
    aria-label="Go to admin profile"
    onMouseEnter={() => setAdminBadgeHovered(true)}
    onMouseLeave={() => setAdminBadgeHovered(false)}
    style={{
      background:
        activePage === "admin-profile" || adminBadgeHovered
          ? "rgba(108,61,232,0.18)"
          : "transparent",
      border:
        activePage === "admin-profile"
          ? "1px solid rgba(196,168,255,0.4)"
          : adminBadgeHovered
          ? "1px solid rgba(196,168,255,0.25)"
          : "1px solid transparent",
      boxShadow:
        activePage === "admin-profile"
          ? "0 0 0 2px #c4a8ff33"
          : "none",
      padding: "5px 8px",
      cursor: "pointer",
      transition: "background 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease",
    }}
  >
    <span
      className="text-xs font-semibold hidden sm:block"
      style={{
        color:
          activePage === "admin-profile" || adminBadgeHovered
            ? "#c4a8ff"
            : "#b3a4d4",
        transition: "color 0.15s ease",
      }}
    >
      {adminName}
    </span>
    <div
      className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
      style={{
        background:
          activePage === "admin-profile" || adminBadgeHovered
            ? "linear-gradient(135deg, #6c3de8, #a078ff)"
            : "linear-gradient(135deg, #4c2fc7, #6c3de8)",
        boxShadow:
          activePage === "admin-profile"
            ? "0 0 0 2px #c4a8ff, 0 0 10px rgba(196,168,255,0.4)"
            : adminBadgeHovered
            ? "0 0 0 2px #c4a8ff, 0 0 12px rgba(196,168,255,0.45)"
            : "none",
        transition: "background 0.15s ease, box-shadow 0.15s ease",
      }}
    >
      <span
        style={{
          filter:
            activePage === "admin-profile" || adminBadgeHovered
              ? "drop-shadow(0 0 3px #c4a8ff)"
              : "none",
          transition: "filter 0.15s ease",
          fontSize: "12px",
          fontWeight: 700,
        }}
      >
        {adminName.charAt(0).toUpperCase()}
      </span>
    </div>
  </button>
);
