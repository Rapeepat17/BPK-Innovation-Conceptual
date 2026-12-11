import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import bpkLogo from "../../assets/bpk-logo.png";
import { useAuth } from "../../hooks/useAuth";
import { getDashboardPathByRole } from "../../utils/roleRoutes";

const NAV_ITEMS = [
  { to: "/", label: "หน้าหลัก", end: true },
  { to: "/#pdca", label: "ขั้นตอน PDCA" },
  { to: "/#tracking", label: "เช็คสถานะผลงาน" },
  { to: "/portfolio", label: "คลังผลงานคุณภาพ" },
  { to: "/dashboard", label: "แดชบอร์ด" },
];

export default function PublicNavbar() {
  const { isAuthenticated, user } = useAuth();
  const { pathname, hash } = useLocation();
  const [lang, setLang] = useState<"TH" | "EN">("TH");

  return (
    <header className="sticky top-0 z-30 border-t-[3px] border-t-red-600 border-b border-slate-100 bg-white shadow-xs">
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-6 px-6 py-4 lg:px-10">
        <Link to="/" className="flex shrink-0 items-center gap-3">
          <img
            src={bpkLogo}
            alt="Bangkok Hospital Phuket"
            className="h-11 w-auto shrink-0 object-contain mix-blend-multiply"
          />
          <span className="hidden h-7 w-px bg-slate-200 sm:inline-block" />
          <span className="hidden whitespace-nowrap text-sm font-semibold text-slate-800 sm:inline">
            BPK &amp; DPK Innovation Conceptual
          </span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {NAV_ITEMS.map((item) => {
            const isPdcaItem = item.to === "/#pdca";
            const isTrackingItem = item.to === "/#tracking";
            const isHomeItem = item.to === "/";

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={(e) => {
                  if (isPdcaItem && pathname === "/") {
                    e.preventDefault();
                    document
                      .getElementById("pdca")
                      ?.scrollIntoView({ behavior: "smooth" });
                  } else if (isTrackingItem && pathname === "/") {
                    e.preventDefault();
                    document
                      .getElementById("tracking")
                      ?.scrollIntoView({ behavior: "smooth" });
                  } else if (isHomeItem && pathname === "/") {
                    e.preventDefault();
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }
                }}
                className={({ isActive }) => {
                  const active = isPdcaItem
                    ? pathname === "/" && hash === "#pdca"
                    : isTrackingItem
                    ? (pathname === "/" && hash === "#tracking") ||
                      pathname === "/tracking"
                    : isHomeItem
                    ? pathname === "/" &&
                      hash !== "#pdca" &&
                      hash !== "#tracking"
                    : isActive;

                  return `whitespace-nowrap text-[14px] font-semibold transition-colors ${
                    active
                      ? "text-red-500"
                      : "text-slate-700 hover:text-slate-950"
                  }`;
                }}
              >
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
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
              className="whitespace-nowrap rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-sm shadow-blue-600/25 transition hover:bg-blue-700"
            >
              แดชบอร์ดของฉัน
            </Link>
          ) : (
            <Link
              to="/login"
              className="whitespace-nowrap rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-sm shadow-blue-600/25 transition hover:bg-blue-700"
            >
              เข้าสู่ระบบ
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
