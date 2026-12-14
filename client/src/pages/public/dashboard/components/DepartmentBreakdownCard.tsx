import { useMemo, useState } from "react";
import type { DepartmentBreakdownItem } from "./dashboardTypes";

interface DepartmentBreakdownCardProps {
  departments: DepartmentBreakdownItem[];
}

const RANK_BADGE_CLASSES = [
  "bg-amber-100 text-amber-800 border-amber-200",
  "bg-slate-200 text-slate-700 border-slate-300",
  "bg-orange-100 text-orange-800 border-orange-200",
];

export default function DepartmentBreakdownCard({
  departments,
}: DepartmentBreakdownCardProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [onlyActive, setOnlyActive] = useState(false);

  const activeDepartmentCount = useMemo(
    () => departments.filter((d) => d.count > 0).length,
    [departments]
  );

  const filteredDepartments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return departments.filter((d) => {
      if (onlyActive && d.count === 0) return false;
      if (!q) return true;
      return (
        d.departmentName.toLowerCase().includes(q) ||
        d.departmentCode.toLowerCase().includes(q)
      );
    });
  }, [departments, onlyActive, searchQuery]);

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_6px_24px_-8px_rgba(15,23,42,0.06)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#071c3a]/5 text-[#0b1f3b] ring-1 ring-[#071c3a]/10">
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
              <path d="M9 22v-4h6v4" />
              <path d="M8 6h.01" />
              <path d="M16 6h.01" />
              <path d="M12 6h.01" />
              <path d="M12 10h.01" />
              <path d="M12 14h.01" />
              <path d="M16 10h.01" />
              <path d="M16 14h.01" />
              <path d="M8 10h.01" />
              <path d="M8 14h.01" />
            </svg>
          </span>
          <h2 className="text-base font-bold tracking-tight text-slate-900">
            แยกผลงานตามแผนก / หน่วยงาน
          </h2>
        </div>

        <div className="inline-flex rounded-xl bg-slate-100/90 p-0.5 text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => setOnlyActive(false)}
            className={`cursor-pointer rounded-lg px-2.5 py-1 transition ${
              !onlyActive
                ? "bg-white text-slate-900 shadow-2xs"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            ทั้งหมด ({departments.length})
          </button>
          <button
            type="button"
            onClick={() => setOnlyActive(true)}
            className={`cursor-pointer rounded-lg px-2.5 py-1 transition ${
              onlyActive
                ? "bg-white text-[#0b1f3b] shadow-2xs"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            ที่มีผลงาน ({activeDepartmentCount})
          </button>
        </div>
      </div>

      {/* Quick Filter */}
      <div className="relative mt-4">
        <svg
          className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="ค้นหาชื่อแผนก หรือรหัสหน่วยงาน..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-8 pl-9 text-xs text-slate-800 placeholder-slate-400 transition focus:border-[#0b1f3b] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0b1f3b]/10"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            aria-label="ล้างคำค้นหาแผนก"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-xs text-slate-400 hover:text-slate-700"
          >
            ✕
          </button>
        )}
      </div>

      {/* Scrollable Department Progress Bars */}
      <div className="mt-4 max-h-[290px] space-y-3 overflow-y-auto pr-2">
        {filteredDepartments.length === 0 ? (
          <p className="py-8 text-center text-xs text-slate-400">
            {onlyActive && activeDepartmentCount === 0
              ? "ยังไม่มีแผนกที่ส่งผลงานในปีนี้"
              : `ไม่พบแผนกที่ตรงกับ "${searchQuery}"`}
          </p>
        ) : (
          filteredDepartments.map((dept, index) => {
            const showRankBadge = dept.count > 0 && index < 3;
            return (
              <div
                key={dept.departmentId}
                className="group rounded-xl border border-transparent px-2 py-1.5 transition hover:border-slate-100 hover:bg-slate-50/70"
              >
                <div className="flex items-center justify-between gap-3 text-xs">
                  <div className="flex min-w-0 items-center gap-2">
                    {showRankBadge && (
                      <span
                        className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-[10px] font-bold ${RANK_BADGE_CLASSES[index]}`}
                      >
                        #{index + 1}
                      </span>
                    )}
                    <span className="truncate font-semibold text-slate-800 group-hover:text-[#0b1f3b]">
                      {dept.departmentName}
                    </span>
                  </div>
                  <span className="shrink-0 tabular-nums text-slate-500">
                    <strong className="font-bold text-slate-900">
                      {dept.count}
                    </strong>{" "}
                    ({dept.percentage}%)
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#071c3a] to-[#1d4ed8] transition-all duration-500"
                    style={{
                      width:
                        dept.count > 0
                          ? `${Math.max(4, dept.percentage)}%`
                          : "0%",
                    }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
