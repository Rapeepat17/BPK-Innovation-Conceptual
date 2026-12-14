import type { ContestSummary } from "./dashboardTypes";
import { useCountUp } from "./useCountUp";

interface ContestLevelCardProps {
  contestSummary: ContestSummary;
}

const LEVEL_BAR_COLORS = [
  "bg-slate-500",
  "bg-blue-600",
  "bg-gradient-to-r from-[#071c3a] to-red-600",
];

export default function ContestLevelCard({
  contestSummary,
}: ContestLevelCardProps) {
  const eligibleAnim = Math.round(useCountUp(contestSummary.eligibleCount));
  const willSubmitAnim = Math.round(useCountUp(contestSummary.willSubmitCount));

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_6px_24px_-8px_rgba(15,23,42,0.06)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-200/70">
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
              <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
              <path d="M4 22h16" />
              <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
              <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
              <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
            </svg>
          </span>
          <h2 className="text-base font-bold tracking-tight text-slate-900">
            ผลงานส่งประกวดและระดับการประเมิน
          </h2>
        </div>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-12">
        {/* Left: 2 Contest Highlight Cards */}
        <div className="grid gap-3 sm:grid-cols-2 lg:col-span-5">
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">
                ผ่านเกณฑ์ส่งประกวด
              </span>
              <span className="h-2 w-2 rounded-full bg-blue-600" />
            </div>
            <div className="mt-3">
              <p className="text-2xl font-bold tabular-nums text-slate-900">
                {eligibleAnim}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                โครงการที่ได้สิทธิ์เข้าเกณฑ์
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-emerald-200/80 bg-emerald-50/50 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-emerald-800">
                ยืนยันส่งประกวดแล้ว
              </span>
              <span className="h-2 w-2 rounded-full bg-emerald-600" />
            </div>
            <div className="mt-3">
              <p className="text-2xl font-bold tabular-nums text-emerald-700">
                {willSubmitAnim}
              </p>
              <p className="mt-0.5 text-[11px] text-emerald-700/80">
                ส่งต่อระดับองค์กร/ภายนอก
              </p>
            </div>
          </div>
        </div>

        {/* Right: Program Level Breakdown */}
        <div className="flex flex-col justify-center space-y-3.5 rounded-2xl border border-slate-100 bg-slate-50/40 p-4 lg:col-span-7">
          {contestSummary.programLevels.map((level, idx) => {
            const barClass = LEVEL_BAR_COLORS[idx % LEVEL_BAR_COLORS.length];
            return (
              <div key={level.levelCode}>
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-semibold text-slate-800">
                    {level.levelLabel}
                  </span>
                  <span className="tabular-nums text-slate-500">
                    <strong className="font-bold text-slate-900">
                      {level.count}
                    </strong>{" "}
                    ({level.percentage}%)
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200/70">
                  <div
                    className={`h-full rounded-full ${barClass} transition-all duration-500`}
                    style={{
                      width:
                        level.count > 0
                          ? `${Math.max(4, level.percentage)}%`
                          : "0%",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
