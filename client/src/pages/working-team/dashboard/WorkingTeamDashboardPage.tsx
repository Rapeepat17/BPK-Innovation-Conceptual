import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  fetchWorkingTeamProjects,
  type WorkingTeamAssignedProjectItem,
} from "../../../services/workingTeamService";
import {
  formatThaiDateTime,
  getProjectTypeBadgeClass,
  getStatusBadgeInfo,
  resolveCurrentStepNumber,
} from "../../../utils/projectHelpers";
import ProjectStepper from "../../user/projects/components/ProjectStepper";

type QueueTab = "ALL" | "PLAN" | "STUDY";

function isPendingForMe(project: WorkingTeamAssignedProjectItem): boolean {
  return (
    (project.currentStage === "PLAN" || project.currentStage === "STUDY") &&
    (project.cycleStatus === "PENDING_REVIEW" ||
      project.cycleStatus === "IN_PROGRESS") &&
    project.myReviewStatus !== "COMPLETED"
  );
}

export default function WorkingTeamDashboardPage() {
  const [projects, setProjects] = useState<WorkingTeamAssignedProjectItem[]>(
    []
  );
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [queueTab, setQueueTab] = useState<QueueTab>("ALL");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchWorkingTeamProjects();
      setProjects(data);
      setSelectedProjectId((prev) =>
        prev && data.some((p) => p.projectId === prev)
          ? prev
          : (data[0]?.projectId ?? "")
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "ไม่สามารถโหลดข้อมูลแดชบอร์ดได้"
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const stats = useMemo(() => {
    const pendingPlan = projects.filter(
      (p) => p.currentStage === "PLAN" && isPendingForMe(p)
    ).length;
    const pendingStudy = projects.filter(
      (p) => p.currentStage === "STUDY" && isPendingForMe(p)
    ).length;
    const completed = projects.filter(
      (p) =>
        p.myReviewStatus === "COMPLETED" ||
        p.currentStage === "CLOSED" ||
        p.cycleStatus === "CLOSED" ||
        p.cycleStatus === "ARCHIVED"
    ).length;

    return {
      total: projects.length,
      pendingPlan,
      pendingStudy,
      completed,
    };
  }, [projects]);

  const selectedProject = useMemo(
    () =>
      projects.find((p) => p.projectId === selectedProjectId) ??
      projects[0] ??
      null,
    [projects, selectedProjectId]
  );

  const pendingQueue = useMemo(() => {
    const items = projects.filter(isPendingForMe);
    if (queueTab === "ALL") return items;
    return items.filter((p) => p.currentStage === queueTab);
  }, [projects, queueTab]);

  const selectedStatus = selectedProject
    ? getStatusBadgeInfo({
        currentStage: selectedProject.currentStage,
        cycleStatus: selectedProject.cycleStatus,
        workingTeamCount:
          selectedProject.workingTeamCount ?? selectedProject.requiredCount,
      })
    : null;

  const selectedStep = selectedProject
    ? resolveCurrentStepNumber({
        currentStage: selectedProject.currentStage,
        cycleStatus: selectedProject.cycleStatus,
        workingTeamCount: Math.max(
          selectedProject.workingTeamCount ?? selectedProject.requiredCount,
          1
        ),
      })
    : 1;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="border-b border-slate-200/80 pb-5">
        <nav className="flex items-center gap-2 text-xs text-slate-500 sm:text-sm">
          <span className="font-medium text-slate-800">แดชบอร์ด</span>
        </nav>
        <h1 className="pt-1 text-2xl font-bold text-slate-900">
          แดชบอร์ด Working Team
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          ภาพรวมงานพิจารณาแผนงานและประเมินผลงานที่ได้รับมอบหมาย
        </p>
      </div>

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#C62845]/25 bg-[#FCECEF] px-5 py-4 text-sm text-[#C62845]">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadDashboard()}
            className="cursor-pointer rounded-xl bg-[#C62845] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#A91F39]"
          >
            ลองใหม่
          </button>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">โครงการที่ดูแล</p>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600">
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
              </svg>
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {isLoading ? "–" : stats.total}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">รอตรวจ PLAN</p>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-rose-100 bg-rose-50 text-[#C62845]">
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-[#C62845]">
            {isLoading ? "–" : stats.pendingPlan}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">รอตรวจ STUDY</p>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-amber-100 bg-amber-50 text-amber-600">
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-amber-600">
            {isLoading ? "–" : stats.pendingStudy}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">ตรวจเสร็จแล้ว</p>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50 text-emerald-600">
              <svg
                className="h-4 w-4"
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
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-emerald-600">
            {isLoading ? "–" : stats.completed}
          </p>
        </div>
      </div>

      {/* Project Stepper Tracker */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-base font-bold text-slate-900">
              ติดตามสถานะโครงการ
            </h2>
            {selectedStatus && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-0.5 text-xs font-semibold ${selectedStatus.className}`}
              >
                {selectedStatus.label}
              </span>
            )}
          </div>

          {projects.length > 0 && selectedProject && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <select
                  aria-label="เลือกโครงการ"
                  value={selectedProject.projectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  className="h-9 max-w-xs cursor-pointer appearance-none truncate rounded-xl border border-slate-200 bg-white pr-8 pl-3 text-xs font-semibold text-slate-700 focus:border-[#142B49] focus:outline-none"
                >
                  {projects.map((p) => (
                    <option key={p.projectId} value={p.projectId}>
                      {p.projectCode} · {p.projectName}
                    </option>
                  ))}
                </select>
                <svg
                  className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>

              <Link
                to={`/working-team/assigned/${selectedProject.projectId}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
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
                เปิดโครงการ
              </Link>
            </div>
          )}
        </div>

        <div className="mt-4 rounded-2xl border border-slate-200/80 bg-slate-50/40 p-4 sm:p-5">
          {isLoading ? (
            <div className="h-24 animate-pulse rounded-xl bg-slate-100" />
          ) : selectedProject ? (
            <ProjectStepper
              currentStep={selectedStep}
              submittedAt={selectedProject.assignedAt}
            />
          ) : (
            <p className="py-6 text-center text-xs text-slate-400">
              ยังไม่มีโครงการที่ได้รับมอบหมาย
            </p>
          )}
        </div>
      </section>

      {/* Pending Review Queue */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-900">
              คิวงานรอพิจารณา
            </h2>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">
              {stats.pendingPlan + stats.pendingStudy}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { key: "ALL", label: "ทั้งหมด" },
                { key: "PLAN", label: "แผนงาน (PLAN)" },
                { key: "STUDY", label: "ฉบับเต็ม (STUDY)" },
              ] as const
            ).map((tab) => {
              const active = queueTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setQueueTab(tab.key)}
                  className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "border-slate-300 bg-slate-100 text-slate-900"
                      : "border-transparent bg-transparent text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {isLoading ? (
            <div className="h-24 animate-pulse rounded-2xl bg-slate-100" />
          ) : pendingQueue.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 py-10 text-center">
              <p className="text-xs font-semibold text-slate-400">
                ไม่มีงานรอพิจารณาในหมวดนี้
              </p>
            </div>
          ) : (
            pendingQueue.map((project) => {
              const isStudy = project.currentStage === "STUDY";
              const statusBadge = getStatusBadgeInfo({
                currentStage: project.currentStage,
                cycleStatus: project.cycleStatus,
                workingTeamCount:
                  project.workingTeamCount ?? project.requiredCount,
              });
              const ctaLabel = isStudy ? "ประเมินผลงาน" : "พิจารณาแผนงาน";

              return (
                <article
                  key={project.projectId}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 transition hover:border-slate-300 sm:flex-row sm:items-center sm:p-5"
                >
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-lg border border-[#C62845]/25 bg-[#FCECEF] px-2 py-0.5 font-bold text-[#C62845]">
                        {project.projectCode}
                      </span>
                      <span
                        className={`rounded-lg border px-2 py-0.5 font-semibold ${getProjectTypeBadgeClass(
                          project.projectType.projectTypeId,
                          project.projectType.typeName
                        )}`}
                      >
                        {project.projectType.typeName}
                      </span>
                      <span
                        className={`rounded-lg border px-2 py-0.5 font-bold ${
                          isStudy
                            ? "border-violet-200 bg-violet-50 text-violet-700"
                            : "border-amber-200 bg-amber-50 text-amber-800"
                        }`}
                      >
                        {isStudy ? "Step 3 · STUDY" : "Step 1 · PLAN"}
                      </span>
                      <span
                        className={`rounded-lg border px-2 py-0.5 font-semibold ${statusBadge.className}`}
                      >
                        {statusBadge.label}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 sm:text-base">
                      {project.projectName}
                    </h3>

                    <p className="text-xs text-slate-400">
                      ผู้ดำเนินโครงการ: {project.owner.fullName} · อัปเดตล่าสุด{" "}
                      {formatThaiDateTime(project.updatedAt)}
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
            })
          )}
        </div>
      </section>
    </div>
  );
}
