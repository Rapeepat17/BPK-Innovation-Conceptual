import { Link } from "react-router-dom";
import type { MyProjectItem } from "../../../../types/userProject";
import {
  formatThaiDateTime,
  getProjectTypeBadgeClass,
} from "../../../../utils/projectHelpers";

interface ClosedProjectsCardProps {
  projects: MyProjectItem[];
  isLoading: boolean;
}

export default function ClosedProjectsCard({
  projects,
  isLoading,
}: ClosedProjectsCardProps) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
      <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
        <svg
          className="h-4 w-4 text-emerald-600"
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
        <h2 className="text-sm font-bold text-slate-900">
          ผลงานที่ปิดโครงการแล้ว & ผลคะแนนเฉลี่ย
        </h2>
        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
          {projects.length}
        </span>
      </div>

      <div className="divide-y divide-slate-100">
        {isLoading ? (
          <div className="p-5">
            <div className="h-20 animate-pulse rounded-xl bg-slate-100" />
          </div>
        ) : projects.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-slate-400">
            ยังไม่มีผลงานที่ปิดโครงการแล้ว
          </p>
        ) : (
          projects.map((project) => {
            const cycle = project.latestCycle;
            const closedDate =
              cycle?.closedAt ?? cycle?.updatedAt ?? project.createdAt;
            const avgScore = cycle?.averageTotalScore;
            const maxScore = cycle?.maxTotalScore ?? 100;
            const level = cycle?.finalProgramLevel;

            return (
              <div
                key={project.projectId}
                className="flex flex-col justify-between gap-3 px-5 py-4 lg:flex-row lg:items-center"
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

                    {avgScore != null && (
                      <span className="rounded-lg bg-[#142B49] px-2.5 py-0.5 text-[11px] font-bold text-white">
                        คะแนน {avgScore.toFixed(1)}/{maxScore}
                      </span>
                    )}

                    {level && (
                      <span
                        className={`rounded-lg border px-2 py-0.5 text-[11px] font-semibold ${
                          level.passesTwoThirdsRule
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-slate-200 bg-slate-100 text-slate-600"
                        }`}
                      >
                        {level.levelLabel}
                      </span>
                    )}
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
                    {project.department.departmentName} · ปิดโครงการ{" "}
                    {formatThaiDateTime(closedDate)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {cycle?.contestEligible && project.isOwner !== false && (
                    <>
                      <span className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                        ส่งเข้าประกวด
                      </span>
                      <Link
                        to="/user/submit"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#142B49] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#1D3B60]"
                      >
                        ดำเนินการอีกครั้ง
                      </Link>
                    </>
                  )}

                  <Link
                    to={`/user/projects/${project.projectId}`}
                    className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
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
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
