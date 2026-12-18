import { Link } from "react-router-dom";
import type { AdminProjectItem } from "../../../../types/adminProject";
import {
  formatThaiDateTime,
  getProjectTypeBadgeClass,
} from "../../../../utils/projectHelpers";

interface AdminDocumentCardProps {
  project: AdminProjectItem;
  actionLabel?: string;
}

export default function AdminDocumentCard({
  project,
  actionLabel = "ตรวจสอบเอกสาร",
}: AdminDocumentCardProps) {
  const updatedAt = project.latestCycle?.updatedAt ?? project.createdAt;

  return (
    <article className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition hover:border-slate-300 hover:shadow-xs sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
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
        </div>

        <h2 className="mt-2.5 text-base font-bold leading-snug text-slate-900">
          {project.projectName}
        </h2>

        <p className="mt-1.5 text-xs text-slate-500">
          ผู้ดำเนินโครงการ:{" "}
          <span className="font-medium text-slate-700">
            {project.owner.fullName}
          </span>
          {typeof project.memberCount === "number" && (
            <span> · สมาชิก {project.memberCount} คน</span>
          )}
        </p>
      </div>

      <div className="flex shrink-0 flex-row items-center justify-between gap-3 sm:flex-col sm:items-end">
        <span className="text-[11px] text-slate-400">
          {formatThaiDateTime(updatedAt)}
        </span>

        <Link
          to={`/admin/documents/${project.projectId}`}
          className="inline-flex items-center justify-center rounded-xl bg-[#142B49] px-4 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#1D3B60]"
        >
          {actionLabel}
        </Link>
      </div>
    </article>
  );
}
