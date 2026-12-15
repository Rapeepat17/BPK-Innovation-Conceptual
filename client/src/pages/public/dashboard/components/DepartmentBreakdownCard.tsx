import { useMemo, useState } from "react";
import type { DepartmentBreakdownItem } from "./dashboardTypes";

interface DepartmentBreakdownCardProps {
  departments: DepartmentBreakdownItem[];
}

const RANK_BADGE_CLASSES = [
  "bg-[#FBF6EC] text-[#8C691F] ring-1 ring-[#C59B43]/35",
  "bg-slate-100 text-[#0F1C33] ring-1 ring-slate-200",
  "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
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
    <div className="bpk-card p-6 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#102A50]/[0.07] text-[#102A50]">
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
          <div>
            <h2 className="text-base font-bold tracking-tight text-[#0F1C33]">
              แยกผลงานตามแผนก / หน่วยงาน
            </h2>
            <p className="text-xs text-[#5B6B82]">
              จำนวนโครงการจำแนกตามหน่วยงานเจ้าของผลงาน
            </p>
          </div>
        </div>

        <div className="inline-flex rounded-full bg-[#F6F8FC] p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setOnlyActive(false)}
            className={`cursor-pointer rounded-full px-3 py-1 transition ${
              !onlyActive
                ? "bg-white text-[#102A50] shadow-xs"
                : "text-[#5B6B82] hover:text-[#0F1C33]"
            }`}
          >
            ทั้งหมด ({departments.length})
          </button>
          <button
            type="button"
            onClick={() => setOnlyActive(true)}
            className={`cursor-pointer rounded-full px-3 py-1 transition ${
              onlyActive
                ? "bg-white text-[#102A50] shadow-xs"
                : "text-[#5B6B82] hover:text-[#0F1C33]"
            }`}
          >
            ที่มีผลงาน ({activeDepartmentCount})
          </button>
        </div>
      </div>

      {/* Quick Filter */}
      <div className="relative mt-5">
        <svg
          className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#5B6B82]"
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
          className="w-full rounded-full border border-[#102A50]/10 bg-[#F6F8FC] py-2.5 pr-10 pl-10 text-xs text-[#0F1C33] placeholder-[#5B6B82] transition focus:border-[#C59B43]/60 focus:bg-white focus:ring-3 focus:ring-[#C59B43]/15 focus:outline-none"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            aria-label="ล้างคำค้นหาแผนก"
            className="absolute top-1/2 right-3.5 -translate-y-1/2 cursor-pointer text-xs text-[#5B6B82] hover:text-[#0F1C33]"
          >
            ✕
          </button>
        )}
      </div>

      {/* Scrollable Department Progress Bars */}
      <div className="mt-5 max-h-[290px] space-y-2.5 overflow-y-auto pr-1.5">
        {filteredDepartments.length === 0 ? (
          <p className="py-8 text-center text-xs text-[#5B6B82]">
            {onlyActive && activeDepartmentCount === 0
              ? "ยังไม่มีแผนกที่ส่งผลงานในปีงบประมาณนี้"
              : `ไม่พบแผนกที่ตรงกับ "${searchQuery}"`}
          </p>
        ) : (
          filteredDepartments.map((dept, index) => {
            const showRankBadge = dept.count > 0 && index < 3;
            return (
              <div
                key={dept.departmentId}
                className="group rounded-2xl px-3 py-2.5 transition hover:bg-[#F6F8FC]"
              >
                <div className="flex items-center justify-between gap-3 text-xs">
                  <div className="flex min-w-0 items-center gap-2.5">
                    {showRankBadge && (
                      <span
                        className={`inline-flex h-5 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${RANK_BADGE_CLASSES[index]}`}
                      >
                        #{index + 1}
                      </span>
                    )}
                    <span className="truncate font-semibold text-[#0F1C33] group-hover:text-[#102A50]">
                      {dept.departmentName}
                    </span>
                  </div>
                  <span className="shrink-0 text-[#5B6B82] tabular-nums">
                    <strong className="font-bold text-[#0F1C33]">
                      {dept.count}
                    </strong>{" "}
                    ({dept.percentage}%)
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#102A50] to-[#2563EB] transition-all duration-500"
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
