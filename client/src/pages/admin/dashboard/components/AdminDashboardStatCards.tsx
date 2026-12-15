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
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-500">
            โครงการทั้งหมด
          </span>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
            </svg>
          </span>
        </div>
        <div className="mt-3">
          {isLoading ? (
            <div className="h-8 w-12 animate-pulse rounded-lg bg-slate-100" />
          ) : (
            <p className="text-3xl font-extrabold tracking-tight text-slate-900">
              {totalProjects}
            </p>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-500">
            กำลังดำเนินการ
          </span>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </span>
        </div>
        <div className="mt-3">
          {isLoading ? (
            <div className="h-8 w-12 animate-pulse rounded-lg bg-slate-100" />
          ) : (
            <p className="text-3xl font-extrabold tracking-tight text-sky-600">
              {inProgressCount}
            </p>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-500">
            ปิดโครงการแล้ว
          </span>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
              <path d="m9 10 2 2 4-4" />
            </svg>
          </span>
        </div>
        <div className="mt-3">
          {isLoading ? (
            <div className="h-8 w-12 animate-pulse rounded-lg bg-slate-100" />
          ) : (
            <p className="text-3xl font-extrabold tracking-tight text-emerald-600">
              {closedCount}
            </p>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-500">
            ส่งประกวดแล้ว
          </span>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="8" r="6" />
              <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
            </svg>
          </span>
        </div>
        <div className="mt-3">
          {isLoading ? (
            <div className="h-8 w-12 animate-pulse rounded-lg bg-slate-100" />
          ) : (
            <p className="text-3xl font-extrabold tracking-tight text-amber-600">
              {contestSubmittedCount}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
