import { Link } from "react-router-dom";
import type { AdminProjectItem } from "../../../../types/adminProject";
import {
  formatThaiDateTime,
  getProjectTypeBadgeClass,
  getStageStepBadge,
} from "../../../../utils/projectHelpers";
import {
  getAdminStageBadgeStyle,
  isAdminCycleClosed,
  resolveAdminProjectStatus,
} from "../../../../utils/adminProjectHelpers";

interface AdminProjectCardProps {
  project: AdminProjectItem;
}

export default function AdminProjectCard({ project }: AdminProjectCardProps) {
  const cycle = project.latestCycle;
  const statusInfo = resolveAdminProjectStatus(cycle);
  const updatedAt = cycle?.updatedAt ?? project.updatedAt;
  const isClosed = isAdminCycleClosed(cycle);
  const avgScore = isClosed ? cycle?.averageTotalScore : null;
  const maxScore = cycle?.maxTotalScore ?? 100;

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

          {avgScore != null ? (
            <span className="rounded-lg bg-[#142B49] px-2.5 py-0.5 text-xs font-bold text-white tabular-nums">
              คะแนน {Number(avgScore.toFixed(1))}/{maxScore}
            </span>
          ) : (
            !isClosed && (
              <span
                className={`rounded-lg border px-2.5 py-0.5 text-xs font-semibold ${getAdminStageBadgeStyle(
                  cycle?.currentStage
                )}`}
              >
                {cycle?.currentStage
                  ? getStageStepBadge(cycle.currentStage)
                  : "ยังไม่เริ่มดำเนินการ"}
              </span>
            )
          )}
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-0.5 text-xs font-semibold ${statusInfo.className}`}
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

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          <h2 className="text-base leading-snug font-bold text-slate-900">
            {project.projectName}
          </h2>

          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
            <span>ผู้ดำเนินโครงการ: {project.owner.fullName}</span>
            <span aria-hidden="true">·</span>
            <span>อัปเดตล่าสุด {formatThaiDateTime(updatedAt)}</span>
          </p>
        </div>

        <div className="flex shrink-0 items-center justify-end">
          <Link
            to={`/admin/projects/${project.projectId}`}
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
            ตรวจสอบ
          </Link>
        </div>
      </div>
    </article>
  );
}
