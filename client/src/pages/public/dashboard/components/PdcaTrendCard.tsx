import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type {
  MonthlyTrendItem,
  PublicDashboardSummary,
  StageBreakdownItem,
} from "./dashboardTypes";
import { useCountUp } from "./useCountUp";

interface PdcaTrendCardProps {
  summary: PublicDashboardSummary;
  stageBreakdown: StageBreakdownItem[];
  monthlyTrend: MonthlyTrendItem[];
}

const STAGE_META: Record<
  StageBreakdownItem["stage"],
  {
    dotClass: string;
    activeRing: string;
    barClass: string;
    subtitle: string;
    detail: string;
  }
> = {
  PLAN: {
    dotClass: "bg-amber-500",
    activeRing: "border-amber-300 bg-amber-50/50 ring-2 ring-amber-200/60",
    barClass: "bg-amber-500",
    subtitle: "รอพิจารณาแผนงาน",
    detail: "ส่งแผนงานและบทคัดย่อ รอการยืนยันและมอบหมาย Working Team",
  },
  DO: {
    dotClass: "bg-blue-600",
    activeRing: "border-blue-300 bg-blue-50/50 ring-2 ring-blue-200/60",
    barClass: "bg-blue-600",
    subtitle: "กำลังดำเนินโครงการ",
    detail: "ดำเนินกิจกรรมตามแผนและจัดเตรียมเอกสารฉบับเต็ม (PDF/PPT)",
  },
  STUDY: {
    dotClass: "bg-indigo-600",
    activeRing: "border-indigo-300 bg-indigo-50/50 ring-2 ring-indigo-200/60",
    barClass: "bg-indigo-600",
    subtitle: "อยู่ระหว่างประเมิน",
    detail: "คณะทำงานตรวจสอบเอกสารและให้คำแนะนำแบบ Coaching รายหน้า",
  },
  CLOSED: {
    dotClass: "bg-emerald-600",
    activeRing: "border-emerald-300 bg-emerald-50/50 ring-2 ring-emerald-200/60",
    barClass: "bg-emerald-600",
    subtitle: "ปิดโครงการแล้ว",
    detail: "ผ่านเกณฑ์ประเมิน 2 ใน 3 และบันทึกเข้าคลังผลงานคุณภาพเรียบร้อย",
  },
};

function buildSmoothSvgPaths(
  points: Array<{ x: number; y: number }>,
  baselineY: number
): { linePath: string; areaPath: string } {
  if (points.length === 0) {
    return { linePath: "", areaPath: "" };
  }
  if (points.length === 1) {
    const p = points[0];
    return {
      linePath: `M ${p.x} ${p.y}`,
      areaPath: `M ${p.x} ${baselineY} L ${p.x} ${p.y} L ${p.x} ${baselineY} Z`,
    };
  }

  let linePath = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const current = points[i];
    const next = points[i + 1];
    const midX = (current.x + next.x) / 2;
    linePath += ` C ${midX} ${current.y}, ${midX} ${next.y}, ${next.x} ${next.y}`;
  }

  const first = points[0];
  const last = points[points.length - 1];
  const areaPath = `${linePath} L ${last.x} ${baselineY} L ${first.x} ${baselineY} Z`;
  return { linePath, areaPath };
}

export default function PdcaTrendCard({
  summary,
  stageBreakdown,
  monthlyTrend,
}: PdcaTrendCardProps) {
  const [activeMonthIndex, setActiveMonthIndex] = useState<number>(
    Math.max(0, monthlyTrend.length - 1)
  );
  const [selectedStage, setSelectedStage] = useState<
    StageBreakdownItem["stage"] | null
  >(null);

  const animatedTotal = Math.round(useCountUp(summary.totalProjects));

  const chartGeometry = useMemo(() => {
    const width = 560;
    const height = 160;
    const padX = 34;
    const topY = 24;
    const baselineY = 138;
    const maxCount = Math.max(1, ...monthlyTrend.map((m) => m.count));

    const coords = monthlyTrend.map((item, idx) => {
      const x =
        monthlyTrend.length <= 1
          ? width / 2
          : padX + (idx * (width - padX * 2)) / (monthlyTrend.length - 1);
      const ratio = item.count / maxCount;
      const y = baselineY - ratio * (baselineY - topY);
      return { x, y, ...item };
    });

    const { linePath, areaPath } = buildSmoothSvgPaths(coords, baselineY);
    const yTicks = [
      { y: baselineY, label: 0 },
      { y: Math.round((baselineY + topY) / 2), label: Math.ceil(maxCount / 2) },
      { y: topY, label: maxCount },
    ];
    return {
      width,
      height,
      topY,
      baselineY,
      coords,
      linePath,
      areaPath,
      yTicks,
    };
  }, [monthlyTrend]);

  const activePoint =
    chartGeometry.coords[activeMonthIndex] ??
    chartGeometry.coords[chartGeometry.coords.length - 1];

  return (
    <div className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_6px_24px_-8px_rgba(15,23,42,0.06)] lg:col-span-7">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900">
              ภาพรวมสถานะโครงการตามวงจร PDCA
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              แนวโน้มโครงการที่มีการอัปเดตและสัดส่วนในแต่ละขั้นตอน
            </p>
          </div>

          <Link
            to="/#tracking"
            onClick={(e) => {
              const target = document.getElementById("tracking");
              if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: "smooth" });
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-100"
          >
            <span>ดูรายการทั้งหมด</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        {/* Summary Highlight Row */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#071c3a]/5 text-[#0b1f3b] ring-1 ring-[#071c3a]/10">
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
                <polyline points="16 7 22 7 22 13" />
              </svg>
            </span>
            <div>
              <p className="text-[11px] font-medium text-slate-500">
                โครงการรวมในช่วงที่เลือก
              </p>
              <p className="text-xl font-bold tabular-nums leading-tight text-slate-900">
                {animatedTotal}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-xs font-semibold">
            <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-emerald-700">
              ↑ ปิดแล้ว {summary.closedCount}
            </span>
            <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-amber-700">
              • รอพิจารณา {summary.pendingReviewCount}
            </span>
          </div>
        </div>

        {/* Chart Canvas */}
        <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
          <div className="relative w-full">
            {activePoint && (
              <div
                className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-xl border border-slate-200/90 bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-slate-800 shadow-md backdrop-blur-xs transition-all duration-200"
                style={{
                  left: `${(activePoint.x / chartGeometry.width) * 100}%`,
                }}
              >
                <span className="text-slate-500">{activePoint.label}:</span>{" "}
                <span className="font-bold text-red-600">
                  {activePoint.count}
                </span>{" "}
                <span className="text-slate-400">โครงการ</span>
              </div>
            )}

            <svg
              viewBox={`0 0 ${chartGeometry.width} ${chartGeometry.height}`}
              className="h-40 w-full overflow-visible"
              role="img"
              aria-label="กราฟแนวโน้มโครงการ 6 เดือนล่าสุด"
            >
              <defs>
                <linearGradient id="pdcaAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0b1f3b" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#0b1f3b" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {/* Horizontal guides with subtle Y labels */}
              {chartGeometry.yTicks.map((tick) => (
                <g key={tick.y}>
                  <line
                    x1={22}
                    y1={tick.y}
                    x2={chartGeometry.width - 10}
                    y2={tick.y}
                    stroke="#e2e8f0"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                  />
                  <text
                    x={14}
                    y={tick.y + 3}
                    textAnchor="end"
                    className="fill-slate-400 text-[10px] font-medium tabular-nums"
                  >
                    {tick.label}
                  </text>
                </g>
              ))}

              {/* Vertical Crosshair Guide */}
              {activePoint && (
                <line
                  x1={activePoint.x}
                  y1={chartGeometry.topY}
                  x2={activePoint.x}
                  y2={chartGeometry.baselineY}
                  stroke="#94a3b8"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                  opacity="0.65"
                />
              )}

              {/* Area & Line */}
              {chartGeometry.areaPath && (
                <path d={chartGeometry.areaPath} fill="url(#pdcaAreaGrad)" />
              )}
              {chartGeometry.linePath && (
                <path
                  d={chartGeometry.linePath}
                  fill="none"
                  stroke="#0b1f3b"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              )}

              {/* Data Points */}
              {chartGeometry.coords.map((pt, idx) => {
                const isSelected = idx === activeMonthIndex;
                return (
                  <g
                    key={pt.monthKey}
                    className="cursor-pointer"
                    onMouseEnter={() => setActiveMonthIndex(idx)}
                    onClick={() => setActiveMonthIndex(idx)}
                  >
                    <circle cx={pt.x} cy={pt.y} r={15} fill="transparent" />
                    {isSelected && (
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={9}
                        fill="#dc2626"
                        fillOpacity="0.15"
                      />
                    )}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isSelected ? 5 : 3.8}
                      fill="#ffffff"
                      stroke="#dc2626"
                      strokeWidth={isSelected ? 2.8 : 2.2}
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Month Selector Pills */}
          <div className="mt-2 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
            {monthlyTrend.map((m, idx) => {
              const isSelected = idx === activeMonthIndex;
              return (
                <button
                  key={m.monthKey}
                  type="button"
                  onClick={() => setActiveMonthIndex(idx)}
                  className={`cursor-pointer rounded-xl px-2 py-1.5 text-center text-[11px] font-semibold transition ${
                    isSelected
                      ? "bg-[#071c3a] text-white shadow-xs"
                      : "bg-white/70 text-slate-500 hover:bg-white hover:text-slate-800"
                  }`}
                >
                  {m.label} ({m.count})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom 4 Interactive Stage Cards */}
      <div className="mt-5 space-y-2.5">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stageBreakdown.map((item) => {
            const meta = STAGE_META[item.stage];
            const isSelected = selectedStage === item.stage;
            const sharePct =
              summary.totalProjects > 0
                ? Math.round((item.count / summary.totalProjects) * 100)
                : 0;
            return (
              <button
                key={item.stage}
                type="button"
                onClick={() =>
                  setSelectedStage((prev) =>
                    prev === item.stage ? null : item.stage
                  )
                }
                className={`cursor-pointer rounded-2xl border p-3.5 text-left transition ${
                  isSelected
                    ? meta.activeRing
                    : "border-slate-200/80 bg-slate-50/40 hover:border-slate-300 hover:bg-white"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-slate-800">
                    <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} />
                    {item.stage}
                  </span>
                  <span className="text-sm font-bold tabular-nums text-slate-900">
                    {item.count}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-slate-500">
                  {meta.subtitle}
                </p>
                <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-slate-200/70">
                  <div
                    className={`h-full rounded-full ${meta.barClass} transition-all duration-500`}
                    style={{
                      width: item.count > 0 ? `${Math.max(8, sharePct)}%` : "0%",
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {selectedStage && (
          <div className="animate-pdca-enter flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2 text-xs text-slate-600">
            <span>
              <strong className="text-[#0b1f3b]">{selectedStage}:</strong>{" "}
              {STAGE_META[selectedStage].detail}
            </span>
            <button
              type="button"
              onClick={() => setSelectedStage(null)}
              className="shrink-0 cursor-pointer text-[11px] font-semibold text-slate-400 hover:text-slate-700"
            >
              ซ่อน
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
