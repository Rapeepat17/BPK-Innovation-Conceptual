import type { PublicDashboardSummary } from "./dashboardTypes";
import { useCountUp } from "./useCountUp";

interface ClosureGaugeCardProps {
  summary: PublicDashboardSummary;
}

export default function ClosureGaugeCard({ summary }: ClosureGaugeCardProps) {
  const safeClosureRate =
    summary.totalProjects > 0 && Number.isFinite(summary.closureRate)
      ? Math.max(0, Math.min(100, summary.closureRate))
      : 0;

  const animatedRate = useCountUp(safeClosureRate);
  const clampedRate = Math.max(0, Math.min(100, animatedRate));

  const arcLength = Math.PI * 64;
  const dashOffset = arcLength * (1 - clampedRate / 100);

  const theta = Math.PI * (1 - clampedRate / 100);
  const dotX = 80 + 64 * Math.cos(theta);
  const dotY = 84 - 64 * Math.sin(theta);

  return (
    <div className="bpk-card flex flex-1 flex-col justify-between p-6 sm:p-7">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold tracking-tight text-[#0F1C33]">
            อัตราปิดโครงการสำเร็จ
          </h2>
          <p className="mt-1 text-xs text-[#5B6B82]">
            สัดส่วนโครงการที่ปิดสมบูรณ์เทียบกับทั้งหมด
          </p>
        </div>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold tracking-wide text-[#059669]">
          CLOSED
        </span>
      </div>

      {/* Semi-Circle Executive Progress Gauge */}
      <div className="relative mx-auto my-5 flex w-full max-w-[244px] flex-col items-center">
        <svg viewBox="0 0 160 102" className="w-full overflow-visible">
          <defs>
            <linearGradient
              id="closureGaugeGrad"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#102A50" />
              <stop offset="55%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
          </defs>

          {/* Champagne Gold Outer Guide Ring */}
          <path
            d="M 8 84 A 72 72 0 0 1 152 84"
            fill="none"
            stroke="#C59B43"
            strokeOpacity="0.38"
            strokeWidth="1.2"
            strokeDasharray="3 5"
          />

          {/* Background Track */}
          <path
            d="M 16 84 A 64 64 0 0 1 144 84"
            fill="none"
            stroke="#EEF2F8"
            strokeWidth="15"
            strokeLinecap="round"
          />

          {/* Progress Arc */}
          {clampedRate > 0 && (
            <>
              <path
                d="M 16 84 A 64 64 0 0 1 144 84"
                fill="none"
                stroke="url(#closureGaugeGrad)"
                strokeWidth="15"
                strokeLinecap="round"
                strokeDasharray={arcLength}
                strokeDashoffset={dashOffset}
              />
              <circle
                cx={dotX}
                cy={dotY}
                r={5}
                fill="#FFFFFF"
                stroke="#C59B43"
                strokeWidth={2.5}
              />
            </>
          )}

          {/* Scale Labels */}
          <text
            x="16"
            y="100"
            textAnchor="middle"
            className="fill-[#5B6B82] text-[9px] font-medium tabular-nums"
          >
            0%
          </text>
          <text
            x="144"
            y="100"
            textAnchor="middle"
            className="fill-[#5B6B82] text-[9px] font-medium tabular-nums"
          >
            100%
          </text>
        </svg>

        <div className="-mt-13 text-center">
          <p className="text-[34px] leading-none font-bold tracking-tight text-[#0F1C33] tabular-nums">
            {clampedRate.toFixed(1)}%
          </p>
          <p className="mt-1.5 text-xs font-semibold text-[#059669] tabular-nums">
            {summary.closedCount} / {summary.totalProjects} โครงการ
          </p>
        </div>
      </div>

      {/* Bottom Summary Tiles */}
      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center justify-between rounded-2xl bg-[#F6F8FC] px-4 py-3.5">
          <span className="inline-flex items-center gap-2 text-xs font-medium text-[#5B6B82]">
            <span className="h-2 w-2 rounded-full bg-[#2563EB]" />
            กำลังดำเนินการ
          </span>
          <span className="text-sm font-bold text-[#0F1C33] tabular-nums">
            {summary.inProgressCount}
          </span>
        </div>

        <div className="flex items-center justify-between rounded-2xl bg-emerald-50/70 px-4 py-3.5">
          <span className="inline-flex items-center gap-2 text-xs font-medium text-[#059669]">
            <span className="h-2 w-2 rounded-full bg-[#059669]" />
            ปิดแล้ว
          </span>
          <span className="text-sm font-bold text-[#059669] tabular-nums">
            {summary.closedCount}
          </span>
        </div>
      </div>
    </div>
  );
}
