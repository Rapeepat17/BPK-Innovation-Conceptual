import type { ContestSummary } from "./dashboardTypes";
import { useCountUp } from "./useCountUp";

interface ContestLevelCardProps {
  contestSummary: ContestSummary;
}

const LEVEL_BAR_COLORS = [
  "bg-slate-400",
  "bg-[#274766]",
  "bg-gradient-to-r from-[#142B49] to-[#C5A46D]",
];

export default function ContestLevelCard({
  contestSummary,
}: ContestLevelCardProps) {
  const eligibleAnim = Math.round(useCountUp(contestSummary.eligibleCount));
  const willSubmitAnim = Math.round(useCountUp(contestSummary.willSubmitCount));

  return (
    <div className="bpk-card p-6 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FCECEF] text-[#C5A46D] ring-1 ring-[#C5A46D]/25">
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
          <div>
            <h2 className="text-base font-bold tracking-tight text-[#1B2D40]">
              ผลงานส่งประกวดและระดับการประเมิน
            </h2>
            <p className="text-xs text-[#64748B]">
              สรุปจำนวนผลงานที่ผ่านเกณฑ์และระดับการพิจารณารายโครงการ
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-12">
        {/* Left: 2 Contest Highlight Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5">
          <div className="flex flex-col justify-between rounded-2xl bg-[#F5F6F8] p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#1B2D40]">
                ผ่านเกณฑ์ส่งประกวด
              </span>
              <span className="h-2 w-2 rounded-full bg-[#274766]" />
            </div>
            <div className="mt-4">
              <p className="text-3xl font-bold text-[#1B2D40] tabular-nums">
                {eligibleAnim}
              </p>
              <p className="mt-1 text-xs text-[#64748B]">
                โครงการที่ได้สิทธิ์เข้าเกณฑ์
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl bg-emerald-50/70 p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#059669]">
                ยืนยันส่งประกวดแล้ว
              </span>
              <span className="h-2 w-2 rounded-full bg-[#059669]" />
            </div>
            <div className="mt-4">
              <p className="text-3xl font-bold text-[#059669] tabular-nums">
                {willSubmitAnim}
              </p>
              <p className="mt-1 text-xs text-[#059669]/80">
                ส่งต่อระดับองค์กร / ภายนอก
              </p>
            </div>
          </div>
        </div>

        {/* Right: Program Level Breakdown */}
        <div className="flex flex-col justify-center space-y-4 rounded-2xl bg-[#F5F6F8] p-5 lg:col-span-7">
          {contestSummary.programLevels.map((level, idx) => {
            const barClass = LEVEL_BAR_COLORS[idx % LEVEL_BAR_COLORS.length];
            return (
              <div key={level.levelCode}>
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-semibold text-[#1B2D40]">
                    {level.levelLabel}
                  </span>
                  <span className="text-[#64748B] tabular-nums">
                    <strong className="font-bold text-[#1B2D40]">
                      {level.count}
                    </strong>{" "}
                    ({level.percentage}%)
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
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
