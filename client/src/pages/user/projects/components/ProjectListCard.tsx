import { Link } from "react-router-dom";
import type { MyProjectItem } from "../../../../types/userProject";
import {
  formatThaiDateTime,
  getProjectTypeBadgeClass,
  getStatusBadgeInfo,
  isCycleClosed,
} from "../../../../utils/projectHelpers";

interface ProjectListCardProps {
  project: MyProjectItem;
}

export default function ProjectListCard({ project }: ProjectListCardProps) {
  const statusBadge = getStatusBadgeInfo(project.latestCycle);
  const updatedAt = project.latestCycle?.updatedAt ?? project.createdAt;
  const isClosed = isCycleClosed(project.latestCycle);
  const avgScore = isClosed ? project.latestCycle?.averageTotalScore : null;
  const maxScore = project.latestCycle?.maxTotalScore ?? 100;

  return (
    <article className="space-y-2.5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition hover:border-slate-300 hover:shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg border border-[#C62845]/25 bg-[#FCECEF] px-2.5 py-0.5 text-xs font-bold text-[#C62845]">
            {project.projectCode}
          </span>

          <span
            className={`rounded-lg border px-2.5 py-0.5 text-xs font-semibold ${getProjectTypeBadgeClass(
              project.projectType.projectTypeId,
              project.projectType.typeName
            )}`}
          >
            {project.projectType.typeName}
          </span>

          {avgScore != null && (
            <span className="rounded-lg bg-[#142B49] px-2.5 py-0.5 text-xs font-bold text-white tabular-nums">
              คะแนน {Number(avgScore.toFixed(1))}/{maxScore}
            </span>
          )}

          {project.isOwner === false && (
            <span className="rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
              สมาชิกโครงการ (ดูอย่างเดียว)
            </span>
          )}
        </div>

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
      </div>

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-bold leading-snug text-slate-900">
            {project.projectName}
          </h2>

          <p className="mt-1.5 text-xs text-slate-500">
            อัปเดตล่าสุด {formatThaiDateTime(updatedAt)}
          </p>
        </div>

        <div className="flex shrink-0 items-center justify-end">
          <Link
            to={`/user/projects/${project.projectId}`}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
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
              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            ดูรายละเอียด
          </Link>
        </div>
      </div>
    </article>
  );
}
