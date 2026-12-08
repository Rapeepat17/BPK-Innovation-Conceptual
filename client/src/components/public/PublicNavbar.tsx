import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { getDashboardPathByRole } from "../../utils/roleRoutes";

const NAV_ITEMS = [
  { to: "/", label: "หน้าหลัก", end: true },
  { to: "/pdca", label: "ขั้นตอน PDCA" },
  { to: "/evaluation", label: "มาตรฐานการพิจารณา" },
  { to: "/tracking", label: "เช็คสถานะผลงาน" },
  { to: "/portfolio", label: "คลังผลงานคุณภาพ" },
  { to: "/dashboard", label: "แดชบอร์ด" },
];

export default function PublicNavbar() {
  const { isAuthenticated, user } = useAuth();
  const [lang, setLang] = useState<"TH" | "EN">("TH");

  return (
    <header className="sticky top-0 z-30 border-b border-slate-100 bg-white shadow-xs">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3.5">
        <nav className="flex flex-wrap items-center gap-7">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `text-[15px] font-semibold transition-colors ${
                  isActive
                    ? "text-red-500"
                    : "text-slate-700 hover:text-slate-950"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setLang((prev) => (prev === "TH" ? "EN" : "TH"))}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-semibold text-red-500 transition hover:bg-red-50"
            title="สลับภาษา"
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
              <path d="m5 8 6 6" />
              <path d="m4 14 6-6 2-3" />
              <path d="M2 5h12" />
              <path d="M7 2h1" />
              <path d="m22 22-5-10-5 10" />
              <path d="M14 18h6" />
            </svg>
            <span>{lang}</span>
          </button>

          {isAuthenticated && user ? (
            <Link
              to={getDashboardPathByRole(user.role)}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/25 transition hover:bg-blue-700"
            >
              แดชบอร์ดของฉัน
            </Link>
          ) : (
            <Link
              to="/login"
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/25 transition hover:bg-blue-700"
            >
              เข้าสู่ระบบ
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
