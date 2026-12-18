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
    badgeClass: string;
    subtitle: string;
    detail: string;
  }
> = {
  PLAN: {
    dotClass: "bg-[#C5A46D]",
    activeRing: "bg-[#FCECEF] ring-2 ring-[#C5A46D]/40 shadow-xs",
    barClass: "bg-[#C5A46D]",
    badgeClass: "text-[#C62845]",
    subtitle: "รอพิจารณาแผนงาน",
    detail: "ส่งแผนงานและบทคัดย่อ รอการยืนยันและมอบหมาย Working Team",
  },
  DO: {
    dotClass: "bg-[#274766]",
    activeRing: "bg-blue-50/70 ring-2 ring-[#274766]/30 shadow-xs",
    barClass: "bg-[#274766]",
    badgeClass: "text-[#274766]",
    subtitle: "กำลังดำเนินโครงการ",
    detail: "ดำเนินกิจกรรมตามแผนและจัดเตรียมเอกสารฉบับเต็ม (PDF/PPT)",
  },
  STUDY: {
    dotClass: "bg-[#142B49]",
    activeRing: "bg-[#142B49]/[0.05] ring-2 ring-[#142B49]/25 shadow-xs",
    barClass: "bg-[#142B49]",
    badgeClass: "text-[#142B49]",
    subtitle: "อยู่ระหว่างประเมิน",
    detail: "คณะทำงานตรวจสอบเอกสารฉบับเต็มและให้ข้อเสนอแนะเชิงสร้างสรรค์",
  },
  CLOSED: {
    dotClass: "bg-[#059669]",
    activeRing: "bg-emerald-50/70 ring-2 ring-[#059669]/30 shadow-xs",
    barClass: "bg-[#059669]",
    badgeClass: "text-[#059669]",
    subtitle: "ปิดโครงการแล้ว",
    detail: "ผ่านการประเมินและปิดโครงการเรียบร้อย พร้อมบันทึกเข้าคลังผลงานคุณภาพ",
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
  const hasTrendData =
    monthlyTrend.length > 0 && monthlyTrend.some((m) => m.count > 0);
  const safeMonthIndex =
    monthlyTrend.length > 0
      ? Math.min(Math.max(0, activeMonthIndex), monthlyTrend.length - 1)
      : 0;

  const chartGeometry = useMemo(() => {
    const width = 560;
    const height = 172;
    const padLeft = 36;
    const padRight = 22;
    const topY = 28;
    const baselineY = 148;
    const maxCount = Math.max(1, ...monthlyTrend.map((m) => m.count));

    const coords = monthlyTrend.map((item, idx) => {
      const x =
        monthlyTrend.length <= 1
          ? (padLeft + (width - padRight)) / 2
          : padLeft +
            (idx * (width - padLeft - padRight)) / (monthlyTrend.length - 1);
      const ratio = item.count / maxCount;
      const y = baselineY - ratio * (baselineY - topY);
      return { x, y, ...item };
    });

    const { linePath, areaPath } = buildSmoothSvgPaths(coords, baselineY);

    const tickValues =
      maxCount <= 1
        ? [0, 1]
        : maxCount === 2
        ? [0, 1, 2]
        : [0, Math.round(maxCount / 2), maxCount];

    const yTicks = tickValues.map((val) => ({
      label: val,
      y: baselineY - (val / maxCount) * (baselineY - topY),
    }));

    return {
      width,
      height,
      padLeft,
      padRight,
      topY,
      baselineY,
      coords,
      linePath,
      areaPath,
      yTicks,
    };
  }, [monthlyTrend]);

  const activePoint =
    chartGeometry.coords[safeMonthIndex] ??
    chartGeometry.coords[chartGeometry.coords.length - 1];

  const tooltipAlignClass =
    safeMonthIndex === 0
      ? "translate-x-0"
      : safeMonthIndex === chartGeometry.coords.length - 1
      ? "-translate-x-full"
      : "-translate-x-1/2";

  return (
    <div className="bpk-card flex flex-col justify-between p-6 sm:p-7 lg:col-span-7">
      <div>
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[#1B2D40]">
              ภาพรวมสถานะโครงการตามวงจร PDCA
            </h2>
            <p className="mt-1 text-xs text-[#64748B]">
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
            className="inline-flex items-center gap-1.5 rounded-full border border-[#142B49]/10 bg-[#F5F6F8] px-4 py-2 text-xs font-semibold text-[#142B49] transition hover:border-[#C5A46D]/50 hover:bg-[#FCECEF] active:scale-[0.98]"
          >
            <span>ดูรายการทั้งหมด</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        {/* Summary Strip */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FCECEF] text-[#C62845] ring-1 ring-[#C5A46D]/25">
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
              <p className="text-xs font-medium text-[#64748B]">
                โครงการรวมในปีงบประมาณที่เลือก
              </p>
              <p className="text-xl font-bold leading-tight text-[#1B2D40] tabular-nums">
                {animatedTotal}{" "}
                <span className="text-xs font-medium text-[#64748B]">
                  โครงการ
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold tabular-nums">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[#059669]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" />
              ปิดแล้ว {summary.closedCount}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FCECEF] px-3 py-1 text-[#C62845]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C5A46D]" />
              รอพิจารณา {summary.pendingReviewCount}
            </span>
          </div>
        </div>

        {/* Airy Chart Canvas */}
        <div className="mt-5 rounded-2xl bg-[#F5F6F8] p-4 sm:p-5">
          {!hasTrendData ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#C62845] shadow-xs">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 3v18h18" />
                  <path d="m19 9-5 5-4-4-3 3" />
                </svg>
              </div>
              <p className="mt-3 text-sm font-semibold text-[#1B2D40]">
                ยังไม่มีข้อมูลแนวโน้มโครงการในช่วงเวลานี้
              </p>
              <p className="mt-1 text-xs text-[#64748B]">
                เมื่อมีการส่งหรืออัปเดตโครงการในปีงบประมาณที่เลือก กราฟจะแสดงข้อมูลโดยอัตโนมัติ
              </p>
            </div>
          ) : (
            <>
              <div className="relative w-full">
                {activePoint && (
                  <div
                    className={`pointer-events-none absolute top-0 z-10 rounded-full bg-[#142B49] px-3.5 py-1.5 text-xs font-semibold text-white shadow-lg shadow-[#142B49]/20 transition-all duration-200 ${tooltipAlignClass}`}
                    style={{
                      left: `${(activePoint.x / chartGeometry.width) * 100}%`,
                    }}
                  >
                    <span className="text-slate-300">
                      {activePoint.label}:
                    </span>{" "}
                    <span className="font-bold text-[#C5A46D] tabular-nums">
                      {activePoint.count}
                    </span>{" "}
                    <span className="text-slate-300">โครงการ</span>
                  </div>
                )}

                <svg
                  viewBox={`0 0 ${chartGeometry.width} ${chartGeometry.height}`}
                  className="h-44 w-full overflow-visible"
                  role="img"
                  aria-label="กราฟแนวโน้มโครงการรายเดือน"
                >
                  <defs>
                    <linearGradient
                      id="pdcaExecStroke"
                      x1="0"
                      y1="0"
                      x2="1"
                      y2="0"
                    >
                      <stop offset="0%" stopColor="#142B49" />
                      <stop offset="100%" stopColor="#274766" />
                    </linearGradient>
                    <linearGradient
                      id="pdcaAreaGrad"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#274766"
                        stopOpacity="0.18"
                      />
                      <stop
                        offset="100%"
                        stopColor="#274766"
                        stopOpacity="0.0"
                      />
                    </linearGradient>
                  </defs>

                  {/* Subtle Horizontal Guides */}
                  {chartGeometry.yTicks.map((tick) => (
                    <g key={tick.label}>
                      <line
                        x1={chartGeometry.padLeft - 8}
                        y1={tick.y}
                        x2={chartGeometry.width - 8}
                        y2={tick.y}
                        stroke="#E2E8F0"
                        strokeWidth="1"
                        strokeDasharray="4 4"
                      />
                      <text
                        x={chartGeometry.padLeft - 14}
                        y={tick.y + 4}
                        textAnchor="end"
                        className="fill-[#64748B] text-[11px] font-medium tabular-nums"
                      >
                        {tick.label}
                      </text>
                    </g>
                  ))}

                  {/* Vertical Active Guide */}
                  {activePoint && (
                    <line
                      x1={activePoint.x}
                      y1={chartGeometry.topY}
                      x2={activePoint.x}
                      y2={chartGeometry.baselineY}
                      stroke="#C62845"
                      strokeWidth="1.2"
                      strokeDasharray="3 3"
                      opacity="0.65"
                    />
                  )}

                  {/* Area & Smooth Line */}
                  {chartGeometry.areaPath && (
                    <path
                      d={chartGeometry.areaPath}
                      fill="url(#pdcaAreaGrad)"
                    />
                  )}
                  {chartGeometry.linePath && (
                    <path
                      d={chartGeometry.linePath}
                      fill="none"
                      stroke="url(#pdcaExecStroke)"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                  )}

                  {/* Interactive Data Points */}
                  {chartGeometry.coords.map((pt, idx) => {
                    const isSelected = idx === safeMonthIndex;
                    return (
                      <g
                        key={pt.monthKey}
                        className="cursor-pointer"
                        onMouseEnter={() => setActiveMonthIndex(idx)}
                        onClick={() => setActiveMonthIndex(idx)}
                      >
                        <circle cx={pt.x} cy={pt.y} r={16} fill="transparent" />
                        {isSelected && (
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={10}
                            fill="#C62845"
                            fillOpacity="0.18"
                          />
                        )}
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isSelected ? 5.2 : 3.8}
                          fill="#FFFFFF"
                          stroke={isSelected ? "#C62845" : "#142B49"}
                          strokeWidth={isSelected ? 3 : 2.2}
                        />
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Month Selector Pills */}
              <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
                {monthlyTrend.map((m, idx) => {
                  const isSelected = idx === safeMonthIndex;
                  return (
                    <button
                      key={m.monthKey}
                      type="button"
                      onClick={() => setActiveMonthIndex(idx)}
                      className={`cursor-pointer rounded-full px-2.5 py-1.5 text-center text-xs font-semibold tabular-nums transition ${
                        isSelected
                          ? "bg-[#142B49] text-white shadow-sm shadow-[#142B49]/20"
                          : "bg-white/90 text-[#64748B] hover:bg-white hover:text-[#1B2D40]"
                      }`}
                    >
                      {m.label} ({m.count})
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Bottom 4 Interactive PDCA Stage Cards */}
      <div className="mt-6 space-y-3">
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
                className={`cursor-pointer rounded-2xl p-4 text-left transition-all duration-200 ${
                  isSelected
                    ? meta.activeRing
                    : "bg-[#F5F6F8] hover:bg-white hover:shadow-[0_8px_22px_-12px_rgba(10,27,54,0.16)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#1B2D40]">
                    <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} />
                    {item.stage}
                  </span>
                  <span
                    className={`text-lg font-bold tabular-nums ${meta.badgeClass}`}
                  >
                    {item.count}
                  </span>
                </div>

                <p className="mt-1 text-xs text-[#64748B]">{meta.subtitle}</p>

                <div className="mt-3 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200/80">
                    <div
                      className={`h-full rounded-full ${meta.barClass} transition-all duration-500`}
                      style={{
                        width:
                          item.count > 0 ? `${Math.max(8, sharePct)}%` : "0%",
                      }}
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-[#64748B] tabular-nums">
                    {sharePct}%
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {selectedStage && (
          <div className="animate-pdca-enter flex items-center justify-between gap-3 rounded-2xl bg-[#FCECEF] px-4 py-3 text-xs text-[#64748B] ring-1 ring-[#C5A46D]/25">
            <span>
              <strong className="text-[#1B2D40]">{selectedStage}:</strong>{" "}
              {STAGE_META[selectedStage].detail}
            </span>
            <button
              type="button"
              onClick={() => setSelectedStage(null)}
              className="shrink-0 cursor-pointer font-semibold text-[#C62845] transition hover:text-[#1B2D40]"
            >
              ซ่อน
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
