import { Link } from "react-router-dom";
import type {
  PublicDashboardSummary,
  YearOverYearSummary,
} from "./dashboardTypes";
import { useCountUp } from "./useCountUp";

interface DashboardKpiGridProps {
  summary: PublicDashboardSummary;
  yoy: YearOverYearSummary;
}

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}

function YoyBadge({
  delta,
  previousYear,
  hasPreviousData,
  percent,
}: {
  delta: number;
  previousYear: number;
  hasPreviousData: boolean;
  percent?: number | null;
}) {
  const prevChristianYear =
    previousYear > 2400 ? previousYear - 543 : previousYear;

  if (!hasPreviousData) {
    return null;
  }

  const isPositive = delta > 0;
  const isNegative = delta < 0;
  const badgeColor = isPositive
    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70"
    : isNegative
    ? "bg-rose-50 text-rose-700 ring-1 ring-rose-200/70"
    : "bg-slate-100 text-slate-500";
  const sign = isPositive ? "+" : "";
  const pctText =
    typeof percent === "number" ? ` (${sign}${percent}%)` : "";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${badgeColor}`}
    >
      <span>
        {sign}
        {delta}
        {pctText}
      </span>
      <span className="font-normal opacity-75">vs {prevChristianYear}</span>
    </span>
  );
}

export default function DashboardKpiGrid({
  summary,
  yoy,
}: DashboardKpiGridProps) {
  const totalAnim = Math.round(useCountUp(summary.totalProjects));
  const inProgressAnim = Math.round(useCountUp(summary.inProgressCount));
  const pendingAnim = Math.round(useCountUp(summary.pendingReviewCount));
  const closedAnim = Math.round(useCountUp(summary.closedCount));
  const closureRateAnim = useCountUp(summary.closureRate);

  return (
    <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      {/* Card 1: Total Projects */}
      <Link
        to="/#tracking"
        onClick={(e) => {
          if (document.getElementById("tracking")) {
            e.preventDefault();
            scrollToSection("tracking");
          }
        }}
        className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-[0_4px_16px_-6px_rgba(15,23,42,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
      >
        <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#071c3a] to-[#1d4ed8]" />
        <div className="flex items-center justify-between gap-2.5 pt-0.5">
          <p className="text-xs font-semibold text-slate-600">
            โครงการทั้งหมดในระบบ
          </p>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#071c3a] transition group-hover:bg-[#071c3a] group-hover:text-white">
            <svg
              className="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" />
            </svg>
          </span>
        </div>
        <div className="mt-2.5 flex items-end justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold tabular-nums tracking-tight text-slate-900">
              {totalAnim}
            </span>
            <YoyBadge
              delta={yoy.totalDelta}
              previousYear={yoy.previousFiscalYear}
              hasPreviousData={yoy.hasPreviousYearData}
              percent={yoy.totalGrowthPercent}
            />
          </div>
          <span className="text-[11px] font-semibold text-slate-400 transition group-hover:text-[#0b1f3b]">
            เช็คสถานะ
          </span>
        </div>
      </Link>

      {/* Card 2: In Progress */}
      <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-[0_4px_16px_-6px_rgba(15,23,42,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">
        <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-blue-600 to-sky-400" />
        <div className="flex items-center justify-between gap-2.5 pt-0.5">
          <p className="text-xs font-semibold text-slate-600">กำลังดำเนินการ</p>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
            <svg
              className="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <polygon points="10 8 16 12 10 16 10 8" />
            </svg>
          </span>
        </div>
        <div className="mt-2.5 flex items-end justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold tabular-nums tracking-tight text-blue-600">
              {inProgressAnim}
            </span>
            <YoyBadge
              delta={yoy.inProgressDelta}
              previousYear={yoy.previousFiscalYear}
              hasPreviousData={yoy.hasPreviousYearData}
            />
          </div>
          <span className="text-[10px] font-bold tracking-wider text-slate-400">
            PLAN · DO · STUDY
          </span>
        </div>
      </div>

      {/* Card 3: Pending Review */}
      <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-[0_4px_16px_-6px_rgba(15,23,42,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-200 hover:shadow-md">
        <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-amber-500 to-orange-400" />
        <div className="flex items-center justify-between gap-2.5 pt-0.5">
          <p className="text-xs font-semibold text-slate-600">รอการพิจารณา</p>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600 transition group-hover:bg-amber-500 group-hover:text-white">
            <svg
              className="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </span>
        </div>
        <div className="mt-2.5 flex items-end justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold tabular-nums tracking-tight text-amber-600">
              {pendingAnim}
            </span>
            <YoyBadge
              delta={yoy.pendingReviewDelta}
              previousYear={yoy.previousFiscalYear}
              hasPreviousData={yoy.hasPreviousYearData}
            />
          </div>
          <span className="text-[11px] font-medium text-slate-400">
            แก้ไข {summary.revisionRequiredCount}
          </span>
        </div>
      </div>

      {/* Card 4: Closed Projects */}
      <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-[0_4px_16px_-6px_rgba(15,23,42,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md">
        <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-emerald-600 to-teal-400" />
        <div className="flex items-center justify-between gap-2.5 pt-0.5">
          <p className="text-xs font-semibold text-slate-600">
            ปิดโครงการแล้ว
          </p>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 transition group-hover:bg-emerald-600 group-hover:text-white">
            <svg
              className="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          </span>
        </div>
        <div className="mt-2.5 flex items-end justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold tabular-nums tracking-tight text-emerald-600">
              {closedAnim}
            </span>
            <YoyBadge
              delta={yoy.closedDelta}
              previousYear={yoy.previousFiscalYear}
              hasPreviousData={yoy.hasPreviousYearData}
            />
          </div>
          <span className="text-[11px] font-semibold tabular-nums text-emerald-600">
            {closureRateAnim.toFixed(1)}%
          </span>
        </div>
      </div>
    </div>
  );
}
