import { Link } from "react-router-dom";
import type { AdminProjectItem } from "../../../../types/adminProject";
import {
  formatThaiDateTime,
  getStageStepBadge,
} from "../../../../utils/projectHelpers";
import {
  canCloseAdminProject,
  getAdminStageBadgeStyle,
  resolveAdminProjectStatus,
} from "../../../../utils/adminProjectHelpers";

interface AdminProjectCardProps {
  project: AdminProjectItem;
}

export default function AdminProjectCard({ project }: AdminProjectCardProps) {
  const cycle = project.latestCycle;
  const statusInfo = resolveAdminProjectStatus(cycle);
  const updatedAt = cycle?.updatedAt ?? project.updatedAt;
  const isClosePending = canCloseAdminProject(cycle);

  return (
    <article className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition hover:border-slate-300 hover:shadow-xs sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-600">
            {project.projectCode}
          </span>

          <span
            className={`rounded-lg border px-2.5 py-0.5 text-xs font-semibold ${getAdminStageBadgeStyle(
              cycle?.currentStage
            )}`}
          >
            {cycle?.currentStage
              ? getStageStepBadge(cycle.currentStage)
              : "ยังไม่เริ่มดำเนินการ"}
          </span>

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

        <h2 className="mt-2.5 text-base leading-snug font-bold text-slate-900">
          {project.projectName}
        </h2>

        <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
          <span>{project.projectType.typeName}</span>
          <span aria-hidden="true">·</span>
          <span>{project.department.departmentName}</span>
          <span aria-hidden="true">·</span>
          <span>ผู้ส่ง {project.owner.fullName}</span>
          <span aria-hidden="true">·</span>
          <span>อัปเดตล่าสุด {formatThaiDateTime(updatedAt)}</span>
        </p>
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
        {isClosePending && (
          <span title="ฟังก์ชันปิดโครงการจะเปิดใช้งานในขั้นตอนถัดไป">
            <button
              type="button"
              disabled
              className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white opacity-60"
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
                <circle cx="12" cy="12" r="10" />
                <path d="m9 12 2 2 4-4" />
              </svg>
              ปิดโครงการ
            </button>
          </span>
        )}

        <Link
          to={`/admin/projects/${project.projectId}`}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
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
    </article>
  );
}
