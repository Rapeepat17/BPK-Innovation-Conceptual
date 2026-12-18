import { Link } from "react-router-dom";
import type { MyProjectItem } from "../../../../types/userProject";
import {
  formatThaiDateTime,
  getStageStepBadge,
  getStatusBadgeInfo,
} from "../../../../utils/projectHelpers";

interface HistoryProjectCardProps {
  project: MyProjectItem;
}

export default function HistoryProjectCard({
  project,
}: HistoryProjectCardProps) {
  const statusBadge = getStatusBadgeInfo(project.latestCycle);
  const stageStepBadge = getStageStepBadge(project.latestCycle?.currentStage);
  const updatedAt = project.latestCycle?.updatedAt ?? project.createdAt;

  return (
    <article className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition hover:border-slate-300 hover:shadow-xs sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg border border-[#C62845]/25 bg-[#FCECEF] px-2.5 py-0.5 text-xs font-bold text-[#C62845]">
            {project.projectCode}
          </span>

          <span className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800">
            {stageStepBadge}
          </span>

          <span
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-0.5 text-xs font-semibold ${statusBadge.className}`}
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
            {statusBadge.label}
          </span>

          {project.isOwner === false && (
            <span className="rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
              สมาชิกโครงการ (ดูอย่างเดียว)
            </span>
          )}
        </div>

        <h2 className="mt-2.5 text-base font-bold leading-snug text-slate-900">
          {project.projectName}
        </h2>

        <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
          <span>{project.projectType.typeName}</span>
          <span aria-hidden="true">·</span>
          <span>{project.department.departmentName}</span>
          <span aria-hidden="true">·</span>
          <span>อัปเดตล่าสุด {formatThaiDateTime(updatedAt)}</span>
        </p>
      </div>

      <div className="flex shrink-0 items-center justify-end">
        <Link
          to={`/user/history/${project.projectId}`}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#142B49] px-4 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#1D3B60]"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
            <path d="M12 7v5l4 2" />
          </svg>
          ดูประวัติ
        </Link>
      </div>
    </article>
  );
}
