import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import type { UserRole } from "../../types/auth";

export type SidebarIconKey =
  | "home"
  | "dashboard"
  | "projects"
  | "submit"
  | "history"
  | "assigned"
  | "users"
  | "trophy"
  | "profile"
  | "settings";

export interface SidebarItem {
  to: string;
  label: string;
  icon: SidebarIconKey;
  badge?: number;
  end?: boolean;
}

const ROLE_MENUS: Record<UserRole, SidebarItem[]> = {
  USER: [
    { to: "/user/dashboard", label: "แดชบอร์ด", icon: "dashboard", end: true },
    { to: "/user/projects", label: "โครงการ", icon: "projects" },
    { to: "/user/submit", label: "ส่งแผนงาน / บทคัดย่อ", icon: "submit" },
    { to: "/user/contests", label: "ส่งผลงานเข้าประกวด", icon: "trophy" },
    { to: "/user/history", label: "ประวัติผลงานทั้งหมด", icon: "history" },
    { to: "/user/profile", label: "โปรไฟล์", icon: "profile" },
  ],
  WORKING_TEAM: [
    {
      to: "/working-team/dashboard",
      label: "แดชบอร์ด",
      icon: "dashboard",
      end: true,
    },
    {
      to: "/working-team/projects",
      label: "โครงการที่ดูแล",
      icon: "projects",
    },
    {
      to: "/working-team/assigned",
      label: "งานที่ได้รับมอบหมาย",
      icon: "assigned",
    },
    {
      to: "/working-team/history",
      label: "ประวัติการตรวจ",
      icon: "history",
    },
    { to: "/working-team/profile", label: "โปรไฟล์", icon: "profile" },
  ],
  ADMIN: [
    { to: "/admin/home", label: "หน้าหลัก", icon: "home", end: true },
    { to: "/admin/dashboard", label: "แดชบอร์ด", icon: "dashboard" },
    { to: "/admin/projects", label: "จัดการโครงการ", icon: "projects" },
    { to: "/admin/documents", label: "ตรวจสอบเอกสาร", icon: "assigned" },
    {
      to: "/admin/contests",
      label: "จัดการเวทีประกวด",
      icon: "trophy",
    },
    { to: "/admin/history", label: "ประวัติผลงานทั้งหมด", icon: "history" },
    { to: "/admin/profile", label: "โปรไฟล์", icon: "profile" },
  ],
};

const ROLE_BOTTOM_MENUS: Partial<Record<UserRole, SidebarItem[]>> = {
  ADMIN: [{ to: "/admin/settings", label: "ตั้งค่าระบบ", icon: "settings" }],
};

interface SidebarProps {
  isOpen: boolean;
  onCloseMobile?: () => void;
}

export default function Sidebar({ isOpen, onCloseMobile }: SidebarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);

  if (!user) {
    return null;
  }

  const collapsed = !isOpen;
  const menuItems = ROLE_MENUS[user.role];
  const bottomItems = ROLE_BOTTOM_MENUS[user.role] ?? [];

  function handleLogout() {
    setIsLogoutConfirmOpen(false);
    logout();
    navigate("/", { replace: true });
  }

  return (
    <>
      {isOpen && (
        <div
          aria-hidden="true"
          onClick={onCloseMobile}
          className="fixed inset-0 z-30 bg-slate-900/45 backdrop-blur-[1px] lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex shrink-0 flex-col justify-between overflow-hidden border-r border-white/10 bg-[#142B49] py-5 text-white transition-transform duration-200 lg:static lg:z-auto lg:translate-x-0 ${
          isOpen
            ? "w-68 translate-x-0 px-4"
            : "w-68 -translate-x-full px-4 lg:w-[72px] lg:px-2"
        }`}
      >
        <nav className="min-h-0 flex-1 space-y-1.5 overflow-y-auto">
          {menuItems.map((item) => (
            <SidebarNavItem key={item.to} item={item} collapsed={collapsed} />
          ))}
        </nav>

        <div className="space-y-2 border-t border-white/10 pt-4">
          {bottomItems.map((item) => (
            <SidebarNavItem key={item.to} item={item} collapsed={collapsed} />
          ))}

          <button
            type="button"
            onClick={() => setIsLogoutConfirmOpen(true)}
            title={collapsed ? "ออกจากระบบ" : undefined}
            className={`flex cursor-pointer items-center justify-center rounded-xl text-sm font-semibold text-[#FCECEF] transition ${collapsed
              ? "mx-auto h-11 w-11 gap-0 p-0 hover:bg-[#C62845]"
              : "w-full gap-2 border border-[#C62845]/45 bg-[#C62845]/20 px-4 py-2.5 hover:bg-[#C62845] hover:text-white"
              }`}
          >
            <svg
              className={`shrink-0 ${collapsed ? "h-5 w-5" : "h-4 w-4"}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            {!collapsed && (
              <span className="whitespace-nowrap">ออกจากระบบ</span>
            )}
          </button>
        </div>
      </aside>

      {isLogoutConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#142B49]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-confirm-title"
        >
          <div className="w-full max-w-sm rounded-2xl border border-[#E2E8F0] bg-white p-6 text-center shadow-xl">
            <div className="mx-auto mb-3.5 flex h-12 w-12 items-center justify-center rounded-full bg-[#FCECEF] text-[#C62845]">
              <svg
                className="h-6 w-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </div>

            <h2
              id="logout-confirm-title"
              className="text-base font-bold text-[#1B2D40]"
            >
              ยืนยันการออกจากระบบ
            </h2>
            <p className="mt-1.5 text-xs text-[#64748B]">
              คุณต้องการออกจากระบบใช่หรือไม่?
            </p>

            <div className="mt-5 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setIsLogoutConfirmOpen(false)}
                className="flex-1 cursor-pointer rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#1B2D40] transition hover:bg-[#F5F6F8]"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="flex-1 cursor-pointer rounded-xl bg-[#C62845] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#A91F39]"
              >
                ออกจากระบบ
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function SidebarNavItem({
  item,
  collapsed,
}: {
  item: SidebarItem;
  collapsed: boolean;
}) {
  return (
    <NavLink
      to={item.to}
      end={item.end}
      title={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        `relative flex items-center text-sm font-semibold transition ${collapsed
          ? "mx-auto h-11 w-11 justify-center rounded-xl p-0"
          : "w-full justify-between rounded-xl px-4 py-3"
        } ${isActive
          ? "bg-[#274766] text-white shadow-xs"
          : "text-white/80 hover:bg-white/10 hover:text-white"
        }`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && !collapsed && (
            <span
              aria-hidden="true"
              className="absolute top-2.5 bottom-2.5 left-1.5 w-[3px] rounded-full bg-[#D6294B]"
            />
          )}
          <span
            className={`flex items-center ${collapsed ? "gap-0" : "gap-3"}`}
          >
            <MenuIcon
              icon={item.icon}
              className={`h-5 w-5 shrink-0 ${isActive ? "text-white" : "text-white/70"
                }`}
            />
            {!collapsed && (
              <span className="whitespace-nowrap">{item.label}</span>
            )}
          </span>

          {!collapsed && typeof item.badge === "number" && item.badge > 0 && (
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-bold ${isActive
                ? "bg-[#C62845] text-white"
                : "bg-[#C62845]/90 text-white"
                }`}
            >
              {item.badge}
            </span>
          )}
        </>
      )}
    </NavLink>
  );
}

function MenuIcon({
  icon,
  className,
}: {
  icon: SidebarIconKey;
  className?: string;
}) {
  switch (icon) {
    case "home":
      return (
        <svg
          className={className}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 10.5 12 3l9 7.5" />
          <path d="M5 10v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V10" />
          <path d="M9 21v-6h6v6" />
        </svg>
      );
    case "dashboard":
      return (
        <svg
          className={className}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case "projects":
      return (
        <svg
          className={className}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
          <path d="M12 11v4" />
          <path d="M9 13v2" />
          <path d="M15 12v3" />
        </svg>
      );
    case "submit":
      return (
        <svg
          className={className}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
          <path d="M14 2v6h6" />
          <path d="M12 18v-6" />
          <path d="M9 15h6" />
        </svg>
      );
    case "assigned":
      return (
        <svg
          className={className}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="8" y="2" width="8" height="4" rx="1" />
          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
          <path d="m9 14 2 2 4-4" />
        </svg>
      );
    case "trophy":
      return (
        <svg
          className={className}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
          <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
          <path d="M4 22h16" />
          <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
          <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
          <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
        </svg>
      );
    case "users":
      return (
        <svg
          className={className}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "history":
      return (
        <svg
          className={className}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
          <path d="M3 3v5h5" />
          <path d="M12 7v5l3 2" />
        </svg>
      );
    case "profile":
      return (
        <svg
          className={className}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20a8 8 0 0 1 16 0" />
        </svg>
      );
    case "settings":
      return (
        <svg
          className={className}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
        </svg>
      );
  }
}
