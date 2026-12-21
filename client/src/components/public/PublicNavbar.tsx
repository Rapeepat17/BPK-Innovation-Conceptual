import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import logoBpk from "../../assets/logo-bpk.jpg";
import logoDpk from "../../assets/logo-dpk.webp";
import { useAuth } from "../../hooks/useAuth";
import { getDashboardPathByRole } from "../../utils/roleRoutes";

const NAV_ITEMS = [
  { to: "/", label: "หน้าหลัก", end: true },
  { to: "/#pdca", label: "ขั้นตอน PDCA" },
  { to: "/#awards", label: "รางวัลที่ได้รับ" },
  { to: "/#tracking", label: "เช็คสถานะผลงาน" },
  { to: "/#portfolio", label: "คลังผลงานคุณภาพ" },
  { to: "/#dashboard", label: "แดชบอร์ด" },
];

type HomeSectionId =
  | "home"
  | "pdca"
  | "tracking"
  | "portfolio"
  | "awards"
  | "dashboard";

export default function PublicNavbar() {
  const { isAuthenticated, user } = useAuth();
  const { pathname } = useLocation();
  const [lang, setLang] = useState<"TH" | "EN">("TH");
  const [activeSection, setActiveSection] = useState<HomeSectionId>("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const updateScrollState = () => {
      if (pathname !== "/") {
        return;
      }

      const dashboardEl = document.getElementById("dashboard");
      const awardsEl = document.getElementById("awards");
      const portfolioEl = document.getElementById("portfolio");
      const trackingEl = document.getElementById("tracking");
      const pdcaEl = document.getElementById("pdca");
      const offset = 160;

      if (dashboardEl && dashboardEl.getBoundingClientRect().top <= offset) {
        setActiveSection("dashboard");
      } else if (
        portfolioEl &&
        portfolioEl.getBoundingClientRect().top <= offset
      ) {
        setActiveSection("portfolio");
      } else if (trackingEl && trackingEl.getBoundingClientRect().top <= offset) {
        setActiveSection("tracking");
      } else if (awardsEl && awardsEl.getBoundingClientRect().top <= offset) {
        setActiveSection("awards");
      } else if (pdcaEl && pdcaEl.getBoundingClientRect().top <= offset) {
        setActiveSection("pdca");
      } else {
        setActiveSection("home");
      }
    };

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-30 border-t-[3px] border-t-[#C62845] border-b border-[#E2E8F0] bg-white/95 shadow-xs backdrop-blur-xs">
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-6 px-6 py-4 lg:px-10">
        <Link to="/" className="flex shrink-0 items-center gap-3">
          <div className="flex shrink-0 items-center gap-2.5">
            <img
              src={logoBpk}
              alt="Bangkok Hospital Phuket"
              className="h-11 w-auto object-contain mix-blend-multiply"
            />
            <img
              src={logoDpk}
              alt="Dibuk Hospital"
              className="-my-1 h-12 w-auto object-contain mix-blend-multiply"
            />
          </div>
          <span className="hidden h-7 w-px bg-[#E2E8F0] sm:inline-block" />
          <span className="hidden whitespace-nowrap text-sm font-bold text-[#142B49] sm:inline">
            BPK &amp; DPK Innovation Conceptual
          </span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {NAV_ITEMS.map((item) => {
            const isPdcaItem = item.to === "/#pdca";
            const isTrackingItem = item.to === "/#tracking";
            const isPortfolioItem = item.to === "/#portfolio";
            const isAwardsItem = item.to === "/#awards";
            const isDashboardItem = item.to === "/#dashboard";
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
                  } else if (isPortfolioItem && pathname === "/") {
                    e.preventDefault();
                    document
                      .getElementById("portfolio")
                      ?.scrollIntoView({ behavior: "smooth" });
                  } else if (isAwardsItem && pathname === "/") {
                    e.preventDefault();
                    document
                      .getElementById("awards")
                      ?.scrollIntoView({ behavior: "smooth" });
                  } else if (isDashboardItem && pathname === "/") {
                    e.preventDefault();
                    document
                      .getElementById("dashboard")
                      ?.scrollIntoView({ behavior: "smooth" });
                  } else if (isHomeItem && pathname === "/") {
                    e.preventDefault();
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }
                }}
                className={({ isActive }) => {
                  const active = isPdcaItem
                    ? (pathname === "/" && activeSection === "pdca") ||
                      pathname === "/pdca"
                    : isTrackingItem
                      ? (pathname === "/" && activeSection === "tracking") ||
                      pathname === "/tracking"
                      : isPortfolioItem
                        ? (pathname === "/" && activeSection === "portfolio") ||
                        pathname === "/portfolio"
                        : isAwardsItem
                          ? (pathname === "/" && activeSection === "awards") ||
                          pathname === "/awards"
                          : isDashboardItem
                            ? (pathname === "/" && activeSection === "dashboard") ||
                            pathname === "/dashboard"
                            : isHomeItem
                              ? pathname === "/" && activeSection === "home"
                              : isActive;

                  return `relative py-1 whitespace-nowrap text-[14px] font-semibold transition-colors ${active
                    ? "text-[#C62845] after:absolute after:inset-x-0 after:-bottom-1 after:h-[2.5px] after:rounded-full after:bg-[#C62845]"
                    : "text-[#142B49]/80 hover:text-[#142B49]"
                    }`;
                }}
              >
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <div
            role="group"
            aria-label="สลับภาษา"
            className="inline-flex items-center rounded-full bg-[#FCECEF] p-1 ring-1 ring-[#C62845]/20"
          >
            {(["TH", "EN"] as const).map((code) => {
              const isActive = lang === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  aria-pressed={isActive}
                  className={`cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition-all ${isActive
                    ? "bg-[#C62845] text-white shadow-xs"
                    : "text-[#C62845]/80 hover:text-[#A91F39]"
                    }`}
                >
                  {code}
                </button>
              );
            })}
          </div>

          {isAuthenticated && user ? (
            <Link
              to={getDashboardPathByRole(user.role)}
              className="whitespace-nowrap rounded-xl bg-[#142B49] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#1D3B60] sm:px-5 sm:text-sm"
            >
              แดชบอร์ดของฉัน
            </Link>
          ) : (
            <Link
              to="/login"
              className="whitespace-nowrap rounded-xl bg-[#142B49] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#1D3B60] sm:px-5 sm:text-sm"
            >
              เข้าสู่ระบบ
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "ปิดเมนู" : "เปิดเมนู"}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-[#142B49] transition hover:bg-slate-50 lg:hidden"
          >
            {mobileMenuOpen ? (
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            ) : (
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="4" x2="20" y1="6" y2="6" />
                <line x1="4" x2="20" y1="12" y2="12" />
                <line x1="4" x2="20" y1="18" y2="18" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="เมนูหลักบนมือถือ"
          className="border-t border-slate-200 bg-white px-6 py-4 shadow-md lg:hidden"
        >
          <div className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const targetId = item.to.startsWith("/#")
                ? item.to.slice(2)
                : null;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={(e) => {
                    setMobileMenuOpen(false);
                    if (targetId && pathname === "/") {
                      e.preventDefault();
                      document
                        .getElementById(targetId)
                        ?.scrollIntoView({ behavior: "smooth" });
                    } else if (item.to === "/" && pathname === "/") {
                      e.preventDefault();
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }
                  }}
                  className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#142B49] transition hover:bg-slate-50 hover:text-[#C62845]"
                >
                  {item.label}
                </NavLink>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
