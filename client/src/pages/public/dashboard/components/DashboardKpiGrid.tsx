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
    ? "bg-emerald-50 text-[#059669]"
    : isNegative
    ? "bg-rose-50 text-[#C62845]"
    : "bg-slate-100 text-[#64748B]";
  const sign = isPositive ? "+" : "";
  const pctText =
    typeof percent === "number" ? ` (${sign}${percent}%)` : "";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${badgeColor}`}
    >
      <span>
        {sign}
        {delta}
        {pctText}
      </span>
      <span className="font-normal opacity-80">vs {prevChristianYear}</span>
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
  const safeClosureRate =
    summary.totalProjects > 0 && Number.isFinite(summary.closureRate)
      ? summary.closureRate
      : 0;
  const closureRateAnim = useCountUp(safeClosureRate);

  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {/* Card 1: Total Projects */}
      <Link
        to="/#tracking"
        onClick={(e) => {
          if (document.getElementById("tracking")) {
            e.preventDefault();
            scrollToSection("tracking");
          }
        }}
        className="bpk-card-interactive group relative flex flex-col justify-between overflow-hidden p-6"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full bg-[radial-gradient(circle,rgba(197,155,67,0.12)_0%,rgba(255,255,255,0)_70%)]"
        />

        <div className="relative flex items-start justify-between gap-3">
          <div>
            <p className="text-[13px] font-semibold text-[#64748B]">
              โครงการทั้งหมดในระบบ
            </p>
            <div className="mt-3 flex flex-wrap items-baseline gap-2">
              <span className="text-[34px] leading-none font-bold tracking-tight text-[#1B2D40] tabular-nums">
                {totalAnim}
              </span>
              <YoyBadge
                delta={yoy.totalDelta}
                previousYear={yoy.previousFiscalYear}
                hasPreviousData={yoy.hasPreviousYearData}
                percent={yoy.totalGrowthPercent}
              />
            </div>
          </div>

          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#142B49] text-[#C5A46D] shadow-md shadow-[#142B49]/15 transition-transform duration-200 group-hover:scale-105">
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" />
            </svg>
          </span>
        </div>

        <div className="relative mt-5 flex items-center justify-between gap-2 text-xs">
          <span className="text-[#64748B]">รวมทุกขั้นตอน PDCA</span>
          <span className="shrink-0 font-semibold text-[#C62845] transition group-hover:translate-x-0.5 group-hover:text-[#142B49]">
            เช็คสถานะ →
          </span>
        </div>
      </Link>

      {/* Card 2: In Progress */}
      <div className="bpk-card-interactive group relative flex flex-col justify-between overflow-hidden p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.10)_0%,rgba(255,255,255,0)_70%)]"
        />

        <div className="relative flex items-start justify-between gap-3">
          <div>
            <p className="text-[13px] font-semibold text-[#64748B]">
              กำลังดำเนินการ
            </p>
            <div className="mt-3 flex flex-wrap items-baseline gap-2">
              <span className="text-[34px] leading-none font-bold tracking-tight text-[#274766] tabular-nums">
                {inProgressAnim}
              </span>
              <YoyBadge
                delta={yoy.inProgressDelta}
                previousYear={yoy.previousFiscalYear}
                hasPreviousData={yoy.hasPreviousYearData}
              />
            </div>
          </div>

          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-[#274766] ring-1 ring-blue-100 transition-transform duration-200 group-hover:scale-105">
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <polygon points="10 8 16 12 10 16 10 8" />
            </svg>
          </span>
        </div>

        <div className="relative mt-5 flex items-center justify-between gap-2 text-xs">
          <span className="text-[#64748B]">อยู่ระหว่างดำเนินงาน</span>
          <span className="shrink-0 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#274766]">
            PLAN · DO · STUDY
          </span>
        </div>
      </div>

      {/* Card 3: Pending Review */}
      <div className="bpk-card-interactive group relative flex flex-col justify-between overflow-hidden p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full bg-[radial-gradient(circle,rgba(197,155,67,0.14)_0%,rgba(255,255,255,0)_70%)]"
        />

        <div className="relative flex items-start justify-between gap-3">
          <div>
            <p className="text-[13px] font-semibold text-[#64748B]">
              รอการพิจารณา
            </p>
            <div className="mt-3 flex flex-wrap items-baseline gap-2">
              <span className="text-[34px] leading-none font-bold tracking-tight text-[#C62845] tabular-nums">
                {pendingAnim}
              </span>
              <YoyBadge
                delta={yoy.pendingReviewDelta}
                previousYear={yoy.previousFiscalYear}
                hasPreviousData={yoy.hasPreviousYearData}
              />
            </div>
          </div>

          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FCECEF] text-[#C5A46D] ring-1 ring-[#C5A46D]/25 transition-transform duration-200 group-hover:scale-105">
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </span>
        </div>

        <div className="relative mt-5 flex items-center justify-between gap-2 text-xs">
          <span className="text-[#64748B]">รอตรวจรับและประเมิน</span>
          <span className="shrink-0 rounded-full bg-[#FCECEF] px-2.5 py-0.5 text-[11px] font-semibold text-[#C62845] tabular-nums">
            แก้ไข {summary.revisionRequiredCount}
          </span>
        </div>
      </div>

      {/* Card 4: Closed Projects */}
      <div className="bpk-card-interactive group relative flex flex-col justify-between overflow-hidden p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full bg-[radial-gradient(circle,rgba(5,150,105,0.11)_0%,rgba(255,255,255,0)_70%)]"
        />

        <div className="relative flex items-start justify-between gap-3">
          <div>
            <p className="text-[13px] font-semibold text-[#64748B]">
              ปิดโครงการแล้ว
            </p>
            <div className="mt-3 flex flex-wrap items-baseline gap-2">
              <span className="text-[34px] leading-none font-bold tracking-tight text-[#059669] tabular-nums">
                {closedAnim}
              </span>
              <YoyBadge
                delta={yoy.closedDelta}
                previousYear={yoy.previousFiscalYear}
                hasPreviousData={yoy.hasPreviousYearData}
              />
            </div>
          </div>

          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-[#059669] ring-1 ring-emerald-100 transition-transform duration-200 group-hover:scale-105">
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          </span>
        </div>

        <div className="relative mt-5 flex items-center justify-between gap-2 text-xs">
          <span className="text-[#64748B]">เสร็จสิ้นสมบูรณ์ตามเกณฑ์</span>
          <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-[#059669] tabular-nums">
            {closureRateAnim.toFixed(1)}%
          </span>
        </div>
      </div>
    </div>
  );
}
