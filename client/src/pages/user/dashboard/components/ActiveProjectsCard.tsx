import { Link } from "react-router-dom";
import type { MyProjectItem } from "../../../../types/userProject";
import {
  formatThaiDateTime,
  getProjectTypeBadgeClass,
  getStageStepBadge,
  getStatusBadgeInfo,
} from "../../../../utils/projectHelpers";

interface ActiveProjectsCardProps {
  projects: MyProjectItem[];
  isLoading: boolean;
}

export default function ActiveProjectsCard({
  projects,
  isLoading,
}: ActiveProjectsCardProps) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
        <div className="flex items-center gap-2">
          <svg
            className="h-4 w-4 text-slate-600"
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
          <h2 className="text-sm font-bold text-slate-900">
            โครงการที่กำลังดำเนินการ
          </h2>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
            {projects.length}
          </span>
        </div>

        <Link
          to="/user/projects"
          className="text-xs font-semibold text-slate-600 transition hover:text-slate-900"
        >
          ดูโครงการทั้งหมด →
        </Link>
      </div>

      <div className="divide-y divide-slate-100">
        {isLoading ? (
          <div className="p-5">
            <div className="h-20 animate-pulse rounded-xl bg-slate-100" />
          </div>
        ) : projects.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-slate-400">
            ไม่มีโครงการที่กำลังดำเนินการ
          </p>
        ) : (
          projects.map((project) => {
            const statusBadge = getStatusBadgeInfo(project.latestCycle);
            const updatedAt =
              project.latestCycle?.updatedAt ?? project.createdAt;

            return (
              <div
                key={project.projectId}
                className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg border border-[#C62845]/25 bg-[#FCECEF] px-2 py-0.5 text-[11px] font-bold text-[#C62845]">
                      {project.projectCode}
                    </span>
                    <span
                      className={`rounded-lg border px-2 py-0.5 text-[11px] font-semibold ${getProjectTypeBadgeClass(
                        project.projectType.projectTypeId,
                        project.projectType.typeName
                      )}`}
                    >
                      {project.projectType.typeName}
                    </span>
                    <span className="rounded-lg border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                      {getStageStepBadge(project.latestCycle?.currentStage)}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-semibold ${statusBadge.className}`}
                    >
                      {statusBadge.label}
                    </span>
                    {project.isOwner === false && (
                      <span className="rounded-lg border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                        ดูอย่างเดียว
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 truncate text-sm font-bold text-slate-900">
                    {project.projectName}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {project.department.departmentName}
                  </p>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end">
                  <span className="text-[11px] text-slate-400">
                    {formatThaiDateTime(updatedAt)}
                  </span>
                  {project.latestCycle?.currentStage === "DO" &&
                  project.isOwner !== false ? (
                    <Link
                      to={`/user/projects/${project.projectId}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-emerald-700"
                    >
                      <span>ส่งผลงานฉบับเต็ม</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  ) : (
                    <Link
                      to={`/user/projects/${project.projectId}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      <svg
                        className="h-3.5 w-3.5 text-slate-500"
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
                      รายละเอียด
                    </Link>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
