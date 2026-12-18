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
            <span className="text-[13px] font-semibold text-[#64748B]">
              โครงการทั้งหมดในระบบ
            </span>
            <div className="mt-3">
              {isLoading ? (
                <div className="h-9 w-14 animate-pulse rounded-lg bg-slate-100" />
              ) : (
                <p className="text-[34px] leading-none font-bold tracking-tight text-[#1B2D40] tabular-nums">
                  {totalProjects}
                </p>
              )}
            </div>
          </div>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#142B49] text-[#C5A46D] shadow-md shadow-[#142B49]/15">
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
        <p className="mt-4 text-xs text-[#64748B]">รวมโครงการทุกขั้นตอน PDCA</p>
      </div>

      <div className="bpk-card-interactive relative flex flex-col justify-between overflow-hidden p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[13px] font-semibold text-[#64748B]">
              กำลังดำเนินการ
            </span>
            <div className="mt-3">
              {isLoading ? (
                <div className="h-9 w-14 animate-pulse rounded-lg bg-slate-100" />
              ) : (
                <p className="text-[34px] leading-none font-bold tracking-tight text-[#274766] tabular-nums">
                  {inProgressCount}
                </p>
              )}
            </div>
          </div>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-[#274766] ring-1 ring-blue-100">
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
        <p className="mt-4 text-xs text-[#64748B]">
          อยู่ระหว่าง PLAN · DO · STUDY
        </p>
      </div>

      <div className="bpk-card-interactive relative flex flex-col justify-between overflow-hidden p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[13px] font-semibold text-[#64748B]">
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
        <p className="mt-4 text-xs text-[#64748B]">
          ผ่านการพิจารณาและปิดโครงการแล้ว
        </p>
      </div>

      <div className="bpk-card-interactive relative flex flex-col justify-between overflow-hidden p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[13px] font-semibold text-[#64748B]">
              ส่งประกวดแล้ว
            </span>
            <div className="mt-3">
              {isLoading ? (
                <div className="h-9 w-14 animate-pulse rounded-lg bg-slate-100" />
              ) : (
                <p className="text-[34px] leading-none font-bold tracking-tight text-[#C62845] tabular-nums">
                  {contestSubmittedCount}
                </p>
              )}
            </div>
          </div>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FCECEF] text-[#C5A46D] ring-1 ring-[#C5A46D]/25">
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
        <p className="mt-4 text-xs text-[#64748B]">
          ยืนยันส่งต่อระดับองค์กร / ภายนอก
        </p>
      </div>
    </div>
  );
}
