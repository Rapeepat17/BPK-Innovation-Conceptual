import type { PublicDashboardSummary } from "./dashboardTypes";
import { useCountUp } from "./useCountUp";

interface ClosureGaugeCardProps {
  summary: PublicDashboardSummary;
}

export default function ClosureGaugeCard({ summary }: ClosureGaugeCardProps) {
  const animatedRate = useCountUp(summary.closureRate);
  const clampedRate = Math.max(0, Math.min(100, animatedRate));
  // Semi-circle path radius = 64 -> arc length = pi * 64 ≈ 201.06
  const arcLength = Math.PI * 64;
  const dashOffset = arcLength * (1 - clampedRate / 100);

  // Endpoint dot coordinates along semi-circle (center 80,84 radius 64, angle PI -> 0)
  const theta = Math.PI * (1 - clampedRate / 100);
  const dotX = 80 + 64 * Math.cos(theta);
  const dotY = 84 - 64 * Math.sin(theta);

  return (
    <div className="flex flex-1 flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_6px_24px_-8px_rgba(15,23,42,0.06)]">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-base font-bold tracking-tight text-slate-900">
            อัตราปิดโครงการสำเร็จ
          </h2>
          <p className="mt-0.5 text-[11px] text-slate-400">
            สัดส่วนโครงการที่ปิดสมบูรณ์เทียบกับทั้งหมด
          </p>
        </div>
        <span className="rounded-lg border border-emerald-200/70 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold tracking-wide text-emerald-700">
          CLOSED
        </span>
      </div>

      {/* Semi-Circle Gradient Gauge */}
      <div className="relative mx-auto my-5 flex w-full max-w-[230px] flex-col items-center">
        <svg viewBox="0 0 160 96" className="w-full overflow-visible">
          <defs>
            <linearGradient
              id="closureGaugeGrad"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#071c3a" />
              <stop offset="55%" stopColor="#1d4ed8" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
          </defs>

          {/* Subtle Outer Guide Ring */}
          <path
            d="M 8 84 A 72 72 0 0 1 152 84"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="1"
            strokeDasharray="3 4"
          />

          {/* Background Track */}
          <path
            d="M 16 84 A 64 64 0 0 1 144 84"
            fill="none"
            stroke="#eef2f6"
            strokeWidth="16"
            strokeLinecap="round"
          />

          {/* Progress Arc */}
          {clampedRate > 0 && (
            <>
              <path
                d="M 16 84 A 64 64 0 0 1 144 84"
                fill="none"
                stroke="url(#closureGaugeGrad)"
                strokeWidth="16"
                strokeLinecap="round"
                strokeDasharray={arcLength}
                strokeDashoffset={dashOffset}
              />
              <circle
                cx={dotX}
                cy={dotY}
                r={4.2}
                fill="#ffffff"
                stroke="#059669"
                strokeWidth={2.5}
              />
            </>
          )}
        </svg>

        <div className="-mt-11 text-center">
          <p className="text-3xl font-bold tabular-nums tracking-tight text-slate-900">
            {animatedRate.toFixed(1)}%
          </p>
          <p className="mt-0.5 text-xs font-semibold text-emerald-600">
            {summary.closedCount} / {summary.totalProjects} โครงการ
          </p>
        </div>
      </div>

      {/* Bottom Status Pills */}
      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3">
          <span className="text-xs font-medium text-slate-600">
            กำลังดำเนินการ
          </span>
          <span className="text-sm font-bold tabular-nums text-slate-900">
            {summary.inProgressCount}
          </span>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50/70 px-4 py-3">
          <span className="text-xs font-medium text-emerald-700">ปิดแล้ว</span>
          <span className="text-sm font-bold tabular-nums text-emerald-700">
            {summary.closedCount}
          </span>
        </div>
      </div>
    </div>
  );
}
