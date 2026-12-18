import { Link } from "react-router-dom";
import type { AdminProjectItem } from "../../../../types/adminProject";
import { resolveAdminProjectStatus } from "../../../../utils/adminProjectHelpers";
import { getStageStepBadge } from "../../../../utils/projectHelpers";

interface AdminActionQueueCardProps {
  projects: AdminProjectItem[];
  isLoading: boolean;
}

function getStageBadgeClass(stage: string | undefined): string {
  switch (stage) {
    case "CLOSED":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    case "STUDY":
      return "border-violet-200 bg-violet-50 text-violet-700";
    case "DO":
      return "border-sky-200 bg-sky-50 text-sky-700";
    default:
      return "border-amber-200 bg-amber-50 text-amber-700";
  }
}

export default function AdminActionQueueCard({
  projects,
  isLoading,
}: AdminActionQueueCardProps) {
  return (
    <section className="rounded-2xl border border-amber-200/80 bg-amber-50/40 p-5 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-amber-400 text-amber-600">
            <svg
              className="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </span>
          <h2 className="text-sm font-bold text-slate-900">
            คิวงานที่รอ Admin ดำเนินการ ({projects.length} โครงการ)
          </h2>
        </div>

        <Link
          to="/admin/documents"
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 transition hover:text-slate-900"
        >
          <span>ดูทั้งหมด</span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2].map((idx) => (
            <div
              key={idx}
              className="h-24 animate-pulse rounded-2xl border border-slate-200/70 bg-white/80"
            />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-amber-200 bg-white/80 py-8 text-center">
          <p className="text-sm font-semibold text-slate-600">
            ไม่มีคิวงานที่รอ Admin ดำเนินการในขณะนี้
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {projects.slice(0, 5).map((project) => {
            const statusInfo = resolveAdminProjectStatus(project.latestCycle);
            const stage = project.latestCycle?.currentStage;
            const actionLabel =
              statusInfo.key === "STUDY_AWAITING_ADMIN_CLOSE"
                ? "ตรวจสอบและปิดโครงการ"
                : "ตรวจสอบเอกสาร";

            return (
              <article
                key={project.projectId}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs transition hover:border-slate-300 sm:flex-row sm:items-center sm:px-5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg border border-[#C62845]/25 bg-[#FCECEF] px-2.5 py-0.5 text-xs font-bold text-[#C62845]">
                      {project.projectCode}
                    </span>
                    <span
                      className={`rounded-lg border px-2.5 py-0.5 text-xs font-semibold ${getStageBadgeClass(
                        stage
                      )}`}
                    >
                      {getStageStepBadge(stage)}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-0.5 text-xs font-semibold ${statusInfo.className}`}
                    >
                      <svg
                        className="h-3.5 w-3.5 shrink-0"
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
                      {statusInfo.label}
                    </span>
                  </div>

                  <h3 className="mt-2.5 truncate text-sm font-bold text-slate-900 sm:text-base">
                    {project.projectName}
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    {project.owner.fullName} · {project.department.departmentName}
                  </p>
                </div>

                <Link
                  to={`/admin/documents/${project.projectId}`}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#142B49] px-4 py-2.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#1D3B60]"
                >
                  <svg
                    className="h-4 w-4 shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <path d="m9 15 2 2 4-4" />
                  </svg>
                  {actionLabel}
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
