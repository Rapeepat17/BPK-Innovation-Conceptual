import { useEffect, useRef, useState } from "react";

interface DashboardHeaderProps {
  selectedFiscalYear: number;
  availableFiscalYears: number[];
  onChangeFiscalYear: (year: number) => void;
  onRefresh: () => void;
  isRefreshing: boolean;
}

function toChristianYear(year: number): number {
  return year > 2400 ? year - 543 : year;
}

export default function DashboardHeader({
  selectedFiscalYear,
  availableFiscalYears,
  onChangeFiscalYear,
  onRefresh,
  isRefreshing,
}: DashboardHeaderProps) {
  const [isYearMenuOpen, setIsYearMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isYearMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsYearMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsYearMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isYearMenuOpen]);

  return (
    <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-6 sm:flex-row sm:items-center">
      <div className="flex items-center gap-3.5">
        <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#071c3a] via-[#0d2a57] to-[#163f7d] text-white shadow-md shadow-[#071c3a]/25 ring-1 ring-white/15">
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="3" width="7" height="9" rx="1.5" />
            <rect x="14" y="3" width="7" height="5" rx="1.5" />
            <rect x="14" y="12" width="7" height="9" rx="1.5" />
            <rect x="3" y="16" width="7" height="5" rx="1.5" />
          </svg>
          <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#f4f7fb] bg-red-600" />
        </div>

        <div>
          <p className="text-xs font-semibold tracking-wide text-red-600">
            ศูนย์พัฒนาคุณภาพโรงพยาบาล · PDCA Quality Center
          </p>
          <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
            แดชบอร์ดภาพรวมผลงานคุณภาพ
          </h1>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
        {/* Custom Fiscal Year Dropdown (ค.ศ.) */}
        <div ref={dropdownRef} className="relative">
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded={isYearMenuOpen}
            aria-label="เลือกปีงบประมาณ"
            onClick={() => setIsYearMenuOpen((prev) => !prev)}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border bg-white px-3.5 py-2 text-xs font-semibold shadow-2xs transition ${
              isYearMenuOpen
                ? "border-[#0b1f3b] text-[#0b1f3b] ring-2 ring-[#0b1f3b]/10"
                : "border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50/60"
            }`}
          >
            <svg
              className="h-3.5 w-3.5 text-[#0b1f3b]/70"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
              <line x1="16" x2="16" y1="2" y2="6" />
              <line x1="8" x2="8" y1="2" y2="6" />
              <line x1="3" x2="21" y1="10" y2="10" />
            </svg>
            <span>{toChristianYear(selectedFiscalYear)}</span>
            <svg
              className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-200 ${
                isYearMenuOpen ? "rotate-180 text-[#0b1f3b]" : ""
              }`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          {isYearMenuOpen && (
            <div
              role="listbox"
              aria-label="รายการปี"
              className="animate-pdca-enter absolute right-0 z-30 mt-2 w-28 overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-xl shadow-slate-900/10"
            >
              <div className="space-y-0.5">
                {availableFiscalYears.map((year) => {
                  const isSelected = year === selectedFiscalYear;
                  return (
                    <button
                      key={year}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        onChangeFiscalYear(year);
                        setIsYearMenuOpen(false);
                      }}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold tabular-nums transition ${
                        isSelected
                          ? "bg-[#071c3a] text-white shadow-2xs"
                          : "text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <span>{toChristianYear(year)}</span>
                      {isSelected && (
                        <svg
                          className="h-3.5 w-3.5 text-emerald-400"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          title="รีเฟรชข้อมูล"
          aria-label="รีเฟรชข้อมูล"
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-2xs transition hover:border-slate-300 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <svg
            className={`h-4 w-4 ${isRefreshing ? "animate-spin text-blue-600" : ""}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 12a9 9 0 1 1-2.64-6.36" />
            <path d="M21 3v6h-6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
