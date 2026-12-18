import { Link, useNavigate } from "react-router-dom";
import type { AdminProjectItem } from "../../../../types/adminProject";
import { resolveAdminProjectStatus } from "../../../../utils/adminProjectHelpers";
import {
  formatThaiDateTime,
  getProjectTypeBadgeClass,
  getStageStepBadge,
} from "../../../../utils/projectHelpers";

interface AdminRecentProjectsTableProps {
  projects: AdminProjectItem[];
  totalCount: number;
  isLoading: boolean;
}

function getStagePillClass(stage: string | undefined): string {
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

export default function AdminRecentProjectsTable({
  projects,
  totalCount,
  isLoading,
}: AdminRecentProjectsTableProps) {
  const navigate = useNavigate();

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
        <div className="flex items-center gap-2">
          <span className="text-rose-500">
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
          <h2 className="text-sm font-bold text-slate-900">
            โครงการที่มีการอัปเดตล่าสุด
          </h2>
        </div>

        <Link
          to="/admin/projects"
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 transition hover:text-slate-900"
        >
          <span>ดูทั้งหมด ({totalCount})</span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-3 p-5">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="h-12 animate-pulse rounded-xl bg-slate-100"
            />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="py-10 text-center text-sm text-slate-400">
          ยังไม่มีข้อมูลโครงการในระบบ
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold text-slate-500">
                <th className="px-5 py-3">รหัสโครงการ</th>
                <th className="px-4 py-3">ชื่อผลงานและหน่วยงาน</th>
                <th className="px-4 py-3">ขั้นตอน PDCA</th>
                <th className="px-4 py-3">สถานะ</th>
                <th className="px-5 py-3 text-right">อัปเดตล่าสุด</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {projects.map((project) => {
                const statusInfo = resolveAdminProjectStatus(project.latestCycle);
                const stage = project.latestCycle?.currentStage;
                const updatedAt =
                  project.latestCycle?.updatedAt ?? project.updatedAt;
                const isClosedTone =
                  statusInfo.tone === "approved" || statusInfo.tone === "closed";
                const statusBadgeClass =
                  statusInfo.key === "CLOSED"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : statusInfo.className;
                const statusLabel =
                  statusInfo.key === "CLOSED"
                    ? "ปิดโครงการแล้ว (Closed)"
                    : statusInfo.label;

                return (
                  <tr
                    key={project.projectId}
                    onClick={() =>
                      navigate(`/admin/projects/${project.projectId}`)
                    }
                    className="cursor-pointer transition hover:bg-slate-50/80"
                  >
                    <td className="px-5 py-4 align-middle whitespace-nowrap">
                      <span className="inline-block rounded-lg border border-[#C62845]/25 bg-[#FCECEF] px-2.5 py-1 text-xs font-bold text-[#C62845]">
                        {project.projectCode}
                      </span>
                    </td>

                    <td className="max-w-xs px-4 py-4 align-middle">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {project.projectName}
                      </p>
                      <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500">
                        <span
                          className={`rounded-md border px-1.5 py-0.5 font-semibold ${getProjectTypeBadgeClass(
                            project.projectType.projectTypeId,
                            project.projectType.typeName
                          )}`}
                        >
                          {project.projectType.typeName}
                        </span>
                        <span className="truncate">
                          {project.department.departmentName}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-4 align-middle whitespace-nowrap">
                      <span
                        className={`inline-block rounded-lg border px-2.5 py-1 text-xs font-semibold ${getStagePillClass(
                          stage
                        )}`}
                      >
                        {getStageStepBadge(stage)}
                      </span>
                    </td>

                    <td className="px-4 py-4 align-middle whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${statusBadgeClass}`}
                      >
                        {statusInfo.tone === "revision" ? (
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
                            <line x1="12" y1="8" x2="12" y2="12" />
                            <line x1="12" y1="16" x2="12.01" y2="16" />
                          </svg>
                        ) : isClosedTone ? (
                          <svg
                            className="h-3.5 w-3.5 shrink-0"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                            <polyline points="22 4 12 14.01 9 11.01" />
                          </svg>
                        ) : (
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
                        )}
                        {statusLabel}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right align-middle whitespace-nowrap text-xs text-slate-500">
                      {formatThaiDateTime(updatedAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
