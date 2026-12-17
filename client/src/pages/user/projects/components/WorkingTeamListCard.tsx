import type { ProjectDetailWorkingTeam } from "../../../../types/userProject";

interface WorkingTeamListCardProps {
  workingTeams: ProjectDetailWorkingTeam[];
  title: string;
  emptyText: string;
}

export default function WorkingTeamListCard({
  workingTeams,
  title,
  emptyText,
}: WorkingTeamListCardProps) {
  const gridClass =
    workingTeams.length === 1
      ? "grid gap-3 grid-cols-1"
      : workingTeams.length === 2
        ? "grid gap-3 sm:grid-cols-2"
        : "grid gap-3 sm:grid-cols-2 lg:grid-cols-3";

  return (
    <div className="rounded-xl border border-slate-200/80 bg-slate-50/40 px-4 py-3.5">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
        <svg
          className="h-4 w-4 text-slate-400"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
        <span>{title}</span>
      </div>

      {workingTeams.length === 0 ? (
        <p className="mt-1.5 text-xs text-slate-500">{emptyText}</p>
      ) : (
        <div className={`mt-3 ${gridClass}`}>
          {workingTeams.map((wt) => (
            <div
              key={wt.cycleWorkingTeamId}
              className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-2xs"
            >
              <div className="flex items-start gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200/80 bg-slate-50 text-slate-500">
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-slate-900">
                    {wt.user.fullName}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-slate-500">
                    {wt.user.position || "คณะทำงาน"} ·{" "}
                    {wt.user.department.departmentName}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <svg
                    className="h-3 w-3 shrink-0 text-slate-400"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                  {wt.user.phone || "-"}
                </span>
                <span className="inline-flex min-w-0 items-center gap-1">
                  <svg
                    className="h-3 w-3 shrink-0 text-slate-400"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect width="20" height="16" x="2" y="4" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                  <span className="truncate">{wt.user.email}</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
