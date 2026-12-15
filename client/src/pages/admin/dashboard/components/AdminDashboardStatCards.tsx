interface AdminDashboardStatCardsProps {
  totalProjects: number;
  inProgressCount: number;
  closedCount: number;
  contestSubmittedCount: number;
  isLoading: boolean;
}

export default function AdminDashboardStatCards({
  totalProjects,
  inProgressCount,
  closedCount,
  contestSubmittedCount,
  isLoading,
}: AdminDashboardStatCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      <div className="bpk-card-interactive relative flex flex-col justify-between overflow-hidden p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[13px] font-semibold text-[#5B6B82]">
              โครงการทั้งหมดในระบบ
            </span>
            <div className="mt-3">
              {isLoading ? (
                <div className="h-9 w-14 animate-pulse rounded-lg bg-slate-100" />
              ) : (
                <p className="text-[34px] leading-none font-bold tracking-tight text-[#0F1C33] tabular-nums">
                  {totalProjects}
                </p>
              )}
            </div>
          </div>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0A1B36] to-[#173A6E] text-[#E2C275] shadow-md shadow-[#0A1B36]/15">
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
            </svg>
          </span>
        </div>
        <p className="mt-4 text-xs text-[#5B6B82]">รวมโครงการทุกขั้นตอน PDCA</p>
      </div>

      <div className="bpk-card-interactive relative flex flex-col justify-between overflow-hidden p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[13px] font-semibold text-[#5B6B82]">
              กำลังดำเนินการ
            </span>
            <div className="mt-3">
              {isLoading ? (
                <div className="h-9 w-14 animate-pulse rounded-lg bg-slate-100" />
              ) : (
                <p className="text-[34px] leading-none font-bold tracking-tight text-[#2563EB] tabular-nums">
                  {inProgressCount}
                </p>
              )}
            </div>
          </div>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-[#2563EB] ring-1 ring-blue-100">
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
        <p className="mt-4 text-xs text-[#5B6B82]">
          อยู่ระหว่าง PLAN · DO · STUDY
        </p>
      </div>

      <div className="bpk-card-interactive relative flex flex-col justify-between overflow-hidden p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[13px] font-semibold text-[#5B6B82]">
              ปิดโครงการแล้ว
            </span>
            <div className="mt-3">
              {isLoading ? (
                <div className="h-9 w-14 animate-pulse rounded-lg bg-slate-100" />
              ) : (
                <p className="text-[34px] leading-none font-bold tracking-tight text-[#059669] tabular-nums">
                  {closedCount}
                </p>
              )}
            </div>
          </div>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-[#059669] ring-1 ring-emerald-100">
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
        <p className="mt-4 text-xs text-[#5B6B82]">
          ผ่านการพิจารณาและปิดโครงการแล้ว
        </p>
      </div>

      <div className="bpk-card-interactive relative flex flex-col justify-between overflow-hidden p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[13px] font-semibold text-[#5B6B82]">
              ส่งประกวดแล้ว
            </span>
            <div className="mt-3">
              {isLoading ? (
                <div className="h-9 w-14 animate-pulse rounded-lg bg-slate-100" />
              ) : (
                <p className="text-[34px] leading-none font-bold tracking-tight text-[#B47B17] tabular-nums">
                  {contestSubmittedCount}
                </p>
              )}
            </div>
          </div>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FBF6EC] text-[#C59B43] ring-1 ring-[#C59B43]/25">
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="8" r="6" />
              <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
            </svg>
          </span>
        </div>
        <p className="mt-4 text-xs text-[#5B6B82]">
          ยืนยันส่งต่อระดับองค์กร / ภายนอก
        </p>
      </div>
    </div>
  );
}
