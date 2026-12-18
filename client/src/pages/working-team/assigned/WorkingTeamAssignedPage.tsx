import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  fetchWorkingTeamAssignedProjects,
  type WorkingTeamAssignedProjectItem,
} from "../../../services/workingTeamService";
import {
  formatThaiDateTime,
  getProjectTypeBadgeClass,
} from "../../../utils/projectHelpers";

type AssignedTab = "ALL" | "PLAN" | "STUDY";

export default function WorkingTeamAssignedPage() {
  const [projects, setProjects] = useState<WorkingTeamAssignedProjectItem[]>(
    []
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AssignedTab>("ALL");

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchWorkingTeamAssignedProjects();
      setProjects(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "ไม่สามารถโหลดรายการงานที่ได้รับมอบหมายได้"
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const counts = useMemo(
    () => ({
      all: projects.length,
      plan: projects.filter((p) => p.currentStage === "PLAN").length,
      study: projects.filter((p) => p.currentStage === "STUDY").length,
    }),
    [projects]
  );

  const displayedProjects = useMemo(() => {
    if (activeTab === "PLAN") {
      return projects.filter((p) => p.currentStage === "PLAN");
    }
    if (activeTab === "STUDY") {
      return projects.filter((p) => p.currentStage === "STUDY");
    }
    return projects;
  }, [projects, activeTab]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="space-y-1.5 border-b border-slate-200/80 pb-5">
        <nav className="flex items-center gap-2 text-xs text-slate-500 sm:text-sm">
          <Link
            to="/working-team/dashboard"
            className="transition hover:text-slate-800"
          >
            แดชบอร์ด
          </Link>
          <span className="text-slate-300">/</span>
          <span className="font-medium text-slate-800">
            งานที่ได้รับมอบหมาย
          </span>
        </nav>

        <h1 className="pt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
          งานที่ได้รับมอบหมาย
        </h1>

        <p className="text-sm text-slate-500">
          พิจารณาอนุมัติแผนงาน ประเมินคะแนนผลงาน และให้ข้อเสนอแนะเพื่อพัฒนาโครงการ
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2.5">
        {(
          [
            { key: "ALL", label: "รอตรวจทั้งหมด", count: counts.all },
            { key: "PLAN", label: "PLAN", count: counts.plan },
            { key: "STUDY", label: "STUDY", count: counts.study },
          ] as const
        ).map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                isActive
                  ? "bg-[#142B49] text-white shadow-2xs"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  isActive
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-32 animate-pulse rounded-2xl border border-slate-200/80 bg-white"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-[#C62845]/25 bg-[#FCECEF] p-6 text-center">
          <p className="text-sm font-semibold text-[#C62845]">{error}</p>
          <button
            type="button"
            onClick={() => void loadData()}
            className="mt-3 cursor-pointer rounded-xl bg-[#C62845] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#A91F39]"
          >
            ลองใหม่อีกครั้ง
          </button>
        </div>
      ) : displayedProjects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-12 text-center">
          <p className="text-sm font-semibold text-slate-500">
            ไม่มีงานที่รอการตรวจสอบในหมวดนี้
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {displayedProjects.map((project) => {
            const isStudy = project.currentStage === "STUDY";
            const summaryText =
              project.planSummary?.trim() || project.description?.trim() || "";
            const ctaLabel = isStudy ? "ประเมินผลงาน" : "พิจารณาแผนงาน";

            return (
              <article
                key={project.projectId}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition hover:border-slate-300 hover:shadow-xs sm:flex-row sm:items-center sm:p-6"
              >
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-lg border border-[#C62845]/25 bg-[#FCECEF] px-2.5 py-0.5 font-bold text-[#C62845]">
                      {project.projectCode}
                    </span>

                    <span
                      className={`rounded-lg border px-2.5 py-0.5 font-bold ${
                        isStudy
                          ? "border-violet-200 bg-violet-50 text-violet-700"
                          : "border-indigo-200 bg-indigo-50 text-indigo-700"
                      }`}
                    >
                      {project.currentStage}
                    </span>

                    <span
                      className={`rounded-lg border px-2.5 py-0.5 font-semibold ${getProjectTypeBadgeClass(
                        project.projectType.projectTypeId,
                        project.projectType.typeName
                      )}`}
                    >
                      {project.projectType.typeName}
                    </span>

                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-0.5 font-semibold text-slate-600">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          project.reviewedCount >= project.requiredCount
                            ? "bg-emerald-500"
                            : project.reviewedCount > 0
                              ? "bg-amber-400"
                              : "bg-slate-300"
                        }`}
                      />
                      ตรวจแล้ว {project.reviewedCount}/{project.requiredCount}{" "}
                      คน
                    </span>
                  </div>

                  <h2 className="text-base font-bold leading-snug text-slate-900">
                    {project.projectName}
                  </h2>

                  {summaryText && (
                    <p className="line-clamp-2 text-xs leading-relaxed text-slate-500">
                      {summaryText}
                    </p>
                  )}

                  <p className="text-[11px] text-slate-400">
                    ผู้ดำเนินโครงการ: {project.owner.fullName} · ส่งต่อเมื่อ{" "}
                    {formatThaiDateTime(project.assignedAt)}
                  </p>
                </div>

                <Link
                  to={`/working-team/assigned/${project.projectId}`}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#142B49] px-4 py-2.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#1D3B60]"
                >
                  <span>{ctaLabel}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
