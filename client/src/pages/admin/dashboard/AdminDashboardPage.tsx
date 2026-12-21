import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  fetchAdminDashboard,
  type AdminDashboardData,
} from "../../../services/adminDashboardService";
import ClosureGaugeCard from "../../public/dashboard/components/ClosureGaugeCard";
import DepartmentBreakdownCard from "../../public/dashboard/components/DepartmentBreakdownCard";
import PdcaTrendCard from "../../public/dashboard/components/PdcaTrendCard";
import ProjectTypeBreakdownCard from "../../public/dashboard/components/ProjectTypeBreakdownCard";
import AdminDashboardStatCards from "./components/AdminDashboardStatCards";
import FiscalYearComparisonCard from "./components/FiscalYearComparisonCard";
import RecentActivitiesCard from "./components/RecentActivitiesCard";
import WorkingTeamOverviewCard from "./components/WorkingTeamOverviewCard";

function exportDashboardCsv(data: AdminDashboardData) {
  const rows: string[][] = [
    ["สรุปผลและสถิติประจำปีงบประมาณ", String(data.selectedFiscalYear)],
    [],
    ["ตัวชี้วัดภาพรวม", "จำนวน"],
    ["โครงการทั้งหมด", String(data.summary.totalProjects)],
    ["กำลังดำเนินการ", String(data.summary.inProgressCount)],
    ["ปิดโครงการแล้ว", String(data.summary.closedCount)],
    ["อัตราปิดโครงการสำเร็จ (%)", String(data.summary.closureRate)],
    ["ผ่านเกณฑ์ส่งประกวด", String(data.contestSummary.eligibleCount)],
    [
      "คะแนนเฉลี่ยผลงาน",
      data.scoreSummary.averageScore !== null
        ? String(data.scoreSummary.averageScore)
        : "-",
    ],
    [],
    ["แยกผลงานตามแผนก / หน่วยงาน", "จำนวนโครงการ", "สัดส่วน (%)"],
    ...data.departmentBreakdown.map((d) => [
      d.departmentName,
      String(d.count),
      String(d.percentage),
    ]),
    [],
    ["แยกผลงานตามประเภทงาน", "จำนวนโครงการ", "สัดส่วน (%)"],
    ...data.projectTypeBreakdown.map((t) => [
      t.typeName,
      String(t.count),
      String(t.percentage),
    ]),
  ];

  const csvContent =
    "\uFEFF" +
    rows
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `admin-dashboard-${data.selectedFiscalYear}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function AdminDashboardPage() {
  const [selectedFiscalYear, setSelectedFiscalYear] = useState<
    number | undefined
  >(undefined);
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(
    async (fiscalYear?: number, signal?: AbortSignal) => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetchAdminDashboard(fiscalYear, signal);
        if (signal?.aborted) return;
        setData(response);
      } catch (err) {
        if (
          signal?.aborted ||
          (err instanceof DOMException && err.name === "AbortError")
        ) {
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : "ไม่สามารถโหลดข้อมูลแดชบอร์ดผู้ดูแลระบบได้"
        );
      } finally {
        if (!signal?.aborted) {
          setIsLoading(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadData(selectedFiscalYear, controller.signal);
    return () => controller.abort();
  }, [loadData, selectedFiscalYear]);

  const fiscalYearOptions =
    data?.availableFiscalYears && data.availableFiscalYears.length > 0
      ? data.availableFiscalYears
      : [new Date().getFullYear()];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <nav className="flex items-center gap-2 text-xs text-[#64748B] sm:text-sm">
            <Link to="/admin/home" className="transition hover:text-[#1B2D40]">
              หน้าหลัก
            </Link>
            <span className="text-slate-300">/</span>
            <span className="font-semibold text-[#1B2D40]">แดชบอร์ด</span>
          </nav>

          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-[#1B2D40] sm:text-[28px]">
              แดชบอร์ดสรุปผลและสถิติ
            </h1>
            {data?.selectedFiscalYear && (
              <span className="rounded-lg border border-[#142B49]/15 bg-white px-2.5 py-0.5 text-xs font-semibold text-[#142B49] tabular-nums">
                ปีงบประมาณ {data.selectedFiscalYear}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-[#64748B]">
            ภาพรวมสถิติโครงการคุณภาพ อัตราความสำเร็จ PDCA ผลงานรายหน่วยงาน
            และผลคะแนนประเมิน
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={selectedFiscalYear ?? data?.selectedFiscalYear ?? ""}
            onChange={(e) => {
              const val = Number(e.target.value);
              if (Number.isFinite(val) && val > 0) {
                setSelectedFiscalYear(val);
              }
            }}
            aria-label="เลือกปีงบประมาณ"
            className="h-10 cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#1B2D40] shadow-2xs transition hover:border-slate-300 focus:border-[#274766] focus:ring-2 focus:ring-[#274766]/15 focus:outline-none"
          >
            {fiscalYearOptions.map((fy) => (
              <option key={fy} value={fy}>
                ปีงบประมาณ {fy}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={isLoading}
            onClick={() => void loadData(selectedFiscalYear)}
            title="รีเฟรชข้อมูล"
            aria-label="รีเฟรชข้อมูล"
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#1B2D40] shadow-2xs transition hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg
              className={`h-4 w-4 text-[#64748B] ${
                isLoading ? "animate-spin text-[#274766]" : ""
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

          <button
            type="button"
            disabled={!data}
            onClick={() => data && exportDashboardCsv(data)}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#1B2D40] shadow-2xs transition hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg
              className="h-4 w-4 text-[#059669]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <path d="M8 13h2" />
              <path d="M8 17h2" />
              <path d="M14 13h2" />
              <path d="M14 17h2" />
            </svg>
            Export Excel / CSV
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <AdminDashboardStatCards
        totalProjects={data?.summary.totalProjects ?? 0}
        inProgressCount={data?.summary.inProgressCount ?? 0}
        closedCount={data?.summary.closedCount ?? 0}
        contestSubmittedCount={data?.contestSummary.willSubmitCount ?? 0}
        isLoading={isLoading}
      />

      {error ? (
        <div className="rounded-2xl border border-[#C62845]/25 bg-[#FCECEF] p-6 text-center">
          <p className="text-sm font-semibold text-[#C62845]">{error}</p>
          <button
            type="button"
            onClick={() => void loadData(selectedFiscalYear)}
            className="mt-3 cursor-pointer rounded-xl bg-[#C62845] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#A91F39]"
          >
            ลองใหม่อีกครั้ง
          </button>
        </div>
      ) : !data && isLoading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="h-80 animate-pulse rounded-3xl bg-white lg:col-span-2" />
            <div className="h-80 animate-pulse rounded-3xl bg-white" />
          </div>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="h-72 animate-pulse rounded-3xl bg-white" />
            <div className="h-72 animate-pulse rounded-3xl bg-white" />
          </div>
        </div>
      ) : data ? (
        <>
          {/* PDCA Trend + Closure Gauge */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <PdcaTrendCard
              summary={data.summary}
              stageBreakdown={data.stageBreakdown}
              monthlyTrend={data.monthlyTrend}
            />
            <div className="flex flex-col lg:col-span-5">
              <ClosureGaugeCard summary={data.summary} />
            </div>
          </div>

          {/* Department + Project Type Breakdown */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <DepartmentBreakdownCard departments={data.departmentBreakdown} />
            <ProjectTypeBreakdownCard projectTypes={data.projectTypeBreakdown} />
          </div>

          {/* Fiscal Year Comparison */}
          <FiscalYearComparisonCard
            items={data.fiscalYearComparison}
            selectedFiscalYear={data.selectedFiscalYear}
            onSelectFiscalYear={setSelectedFiscalYear}
          />

          {/* Working Team Overview */}
          <WorkingTeamOverviewCard data={data.workingTeamOverview} />

          {/* Recent Activities */}
          <RecentActivitiesCard activities={data.recentActivities} />
        </>
      ) : null}
    </div>
  );
}
