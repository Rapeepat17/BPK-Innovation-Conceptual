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
      to: "/admin/working-teams",
      label: "จัดการ Working Team",
      icon: "users",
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
}

export default function Sidebar({ isOpen }: SidebarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!isOpen || !user) {
    return null;
  }

  const menuItems = ROLE_MENUS[user.role];
  const bottomItems = ROLE_BOTTOM_MENUS[user.role] ?? [];

  function handleLogout() {
    logout();
    navigate("/", { replace: true });
  }

  return (
    <aside className="flex w-68 shrink-0 flex-col justify-between overflow-hidden border-r border-slate-200 bg-white px-4 py-5">
      <nav className="min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-1">
        {menuItems.map((item) => (
          <SidebarNavItem key={item.to} item={item} />
        ))}
      </nav>

      <div className="space-y-2 border-t border-slate-100 pt-4">
        {bottomItems.map((item) => (
          <SidebarNavItem key={item.to} item={item} />
        ))}

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50/70 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100/80"
        >
          <svg
            className="h-4 w-4"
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
          <span>ออกจากระบบ</span>
        </button>
      </div>
    </aside>
  );
}

function SidebarNavItem({ item }: { item: SidebarItem }) {
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        `flex w-full items-center justify-between rounded-2xl px-4 py-3 text-sm font-semibold transition ${
          isActive
            ? "bg-gradient-to-r from-[#071c3a] to-[#12396b] text-white shadow-md shadow-[#071c3a]/25"
            : "text-slate-700 hover:bg-slate-100"
        }`
      }
    >
      {({ isActive }) => (
        <>
          <span className="flex items-center gap-3">
            <MenuIcon
              icon={item.icon}
              className={`h-5 w-5 ${isActive ? "text-white" : "text-slate-500"}`}
            />
            <span>{item.label}</span>
          </span>

          {typeof item.badge === "number" && item.badge > 0 && (
            <span
              className={`text-xs font-bold ${
                isActive ? "text-white" : "text-red-500"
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
