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

  const activeYearLabel = toChristianYear(selectedFiscalYear);

  return (
    <div className="flex flex-col justify-between gap-5 pb-2 md:flex-row md:items-end">
      <div className="flex items-start gap-4">
        <div className="relative flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0A1B36] to-[#173A6E] text-white shadow-lg shadow-[#0A1B36]/20 ring-1 ring-[#C59B43]/30">
          <svg
            className="h-5 w-5 text-[#E2C275]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="3" width="7" height="9" rx="1.5" />
            <rect x="14" y="3" width="7" height="5" rx="1.5" />
            <rect x="14" y="12" width="7" height="9" rx="1.5" />
            <rect x="3" y="16" width="7" height="5" rx="1.5" />
          </svg>
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="h-[2px] w-4 rounded-full bg-[#C59B43]" />
            <p className="text-xs font-semibold tracking-wider text-[#9E7829] uppercase">
              ศูนย์พัฒนาคุณภาพโรงพยาบาล · PDCA Quality Center
            </p>
            <span className="inline-flex items-center rounded-full border border-[#C59B43]/30 bg-[#FBF6EC] px-2.5 py-0.5 text-[11px] font-bold text-[#8C691F] tabular-nums">
              FY {activeYearLabel}
            </span>
          </div>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#0F1C33] sm:text-[32px] sm:leading-tight">
            แดชบอร์ดภาพรวมผลงานคุณภาพ
          </h1>
          <p className="mt-1 text-sm text-[#5B6B82]">
            สรุปสถิติโครงการพัฒนาคุณภาพ ความคืบหน้าตามวงจร PDCA และผลการดำเนินงานรายหน่วยงาน
          </p>
        </div>
      </div>

      {/* Controls: Fiscal Year Selector + Refresh */}
      <div className="flex shrink-0 flex-wrap items-center gap-2.5 self-start md:self-end">
        <div ref={dropdownRef} className="relative">
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded={isYearMenuOpen}
            aria-label="เลือกปีงบประมาณ"
            onClick={() => setIsYearMenuOpen((prev) => !prev)}
            className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border bg-white px-4 text-xs font-semibold shadow-[0_4px_14px_-6px_rgba(10,27,54,0.12)] transition focus-visible:ring-2 focus-visible:ring-[#C59B43]/40 focus-visible:outline-none ${
              isYearMenuOpen
                ? "border-[#C59B43] text-[#0F1C33] ring-4 ring-[#C59B43]/15"
                : "border-[#102A50]/10 text-[#0F1C33] hover:border-[#C59B43]/50"
            }`}
          >
            <svg
              className="h-4 w-4 text-[#9E7829]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
              <line x1="16" x2="16" y1="2" y2="6" />
              <line x1="8" x2="8" y1="2" y2="6" />
              <line x1="3" x2="21" y1="10" y2="10" />
            </svg>
            <span className="text-[#5B6B82]">ปีงบประมาณ</span>
            <span className="font-bold text-[#102A50] tabular-nums">
              {activeYearLabel}
            </span>
            <svg
              className={`h-3.5 w-3.5 text-[#5B6B82] transition-transform duration-200 ${
                isYearMenuOpen ? "rotate-180 text-[#102A50]" : ""
              }`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          {isYearMenuOpen && (
            <div
              role="listbox"
              aria-label="รายการปีงบประมาณ"
              className="animate-pdca-enter absolute right-0 z-30 mt-2 w-40 overflow-hidden rounded-2xl border border-[#102A50]/10 bg-white p-1.5 shadow-xl shadow-[#0A1B36]/12"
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
                      className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2 text-xs font-semibold tabular-nums transition ${
                        isSelected
                          ? "bg-[#102A50] text-white"
                          : "text-[#0F1C33] hover:bg-[#F6F8FC]"
                      }`}
                    >
                      <span>ปี {toChristianYear(year)}</span>
                      {isSelected && (
                        <svg
                          className="h-3.5 w-3.5 text-[#E2C275]"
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
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#102A50]/10 bg-white px-4 text-xs font-semibold text-[#0F1C33] shadow-[0_4px_14px_-6px_rgba(10,27,54,0.12)] transition hover:border-[#C59B43]/50 hover:bg-[#FBF6EC]/40 focus-visible:ring-2 focus-visible:ring-[#C59B43]/40 focus-visible:outline-none active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <svg
            className={`h-4 w-4 text-[#5B6B82] ${
              isRefreshing ? "animate-spin text-[#2563EB]" : ""
            }`}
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
          <span className="hidden sm:inline">รีเฟรช</span>
        </button>
      </div>
    </div>
  );
}
