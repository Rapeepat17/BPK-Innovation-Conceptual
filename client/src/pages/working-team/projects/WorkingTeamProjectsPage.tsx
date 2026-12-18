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
} from "../../../utils/projectHelpers";

type StageFilter = "ALL" | "PLAN" | "DO" | "STUDY" | "CLOSED";

export default function WorkingTeamProjectsPage() {
  const [projects, setProjects] = useState<WorkingTeamAssignedProjectItem[]>(
    []
  );
  const [stageFilter, setStageFilter] = useState<StageFilter>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProjects = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchWorkingTeamProjects();
      setProjects(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "ไม่สามารถโหลดข้อมูลโครงการที่ดูแลได้"
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      if (stageFilter !== "ALL" && project.currentStage !== stageFilter) {
        return false;
      }
      if (!q) return true;
      return (
        project.projectCode.toLowerCase().includes(q) ||
        project.projectName.toLowerCase().includes(q) ||
        project.owner.fullName.toLowerCase().includes(q)
      );
    });
  }, [projects, stageFilter, searchQuery]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="space-y-3 border-b border-slate-200/80 pb-5">
        <nav className="flex items-center gap-2 text-xs text-slate-500 sm:text-sm">
          <Link
            to="/working-team/dashboard"
            className="transition hover:text-slate-800"
          >
            แดชบอร์ด
          </Link>
          <span className="text-slate-300">/</span>
          <span className="font-medium text-slate-800">โครงการที่ดูแล</span>
        </nav>

        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">โครงการที่ดูแล</h1>
            <p className="mt-1 text-sm text-slate-500">
              ติดตามความคืบหน้าและสถานะของโครงการที่ได้รับมอบหมาย
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-64">
              <svg
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหารหัส, ชื่อโครงการ, ผู้ดำเนิน..."
                className="h-10 w-full rounded-xl border border-slate-200 bg-white pr-3 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#142B49] focus:outline-none"
              />
            </div>

            <div className="relative">
              <select
                aria-label="กรองตามขั้นตอน"
                value={stageFilter}
                onChange={(e) => setStageFilter(e.target.value as StageFilter)}
                className="h-10 w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-white pr-9 pl-3.5 text-xs font-semibold text-slate-700 focus:border-[#142B49] focus:outline-none sm:w-36"
              >
                <option value="ALL">ทุกขั้นตอน</option>
                <option value="PLAN">PLAN</option>
                <option value="DO">DO</option>
                <option value="STUDY">STUDY</option>
                <option value="CLOSED">CLOSED</option>
              </select>
              <svg
                className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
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
          </div>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-2xl border border-slate-200/80 bg-white"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-[#C62845]/25 bg-[#FCECEF] px-5 py-6 text-center">
          <p className="text-sm font-semibold text-[#C62845]">{error}</p>
          <button
            type="button"
            onClick={() => void loadProjects()}
            className="mt-3 cursor-pointer rounded-xl bg-[#C62845] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#A91F39]"
          >
            ลองใหม่อีกครั้ง
          </button>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-12 text-center">
          <p className="text-sm font-semibold text-slate-500">
            {searchQuery.trim()
              ? "ไม่พบโครงการที่ตรงกับคำค้นหา"
              : "ยังไม่มีโครงการที่ดูแลในหมวดนี้"}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredProjects.map((project) => {
            const statusBadge = getStatusBadgeInfo({
              currentStage: project.currentStage,
              cycleStatus: project.cycleStatus,
            });
            const isActionable =
              (project.currentStage === "PLAN" ||
                project.currentStage === "STUDY") &&
              (project.cycleStatus === "PENDING_REVIEW" ||
                project.cycleStatus === "IN_PROGRESS") &&
              project.myReviewStatus !== "COMPLETED";

            const ctaLabel =
              isActionable && project.currentStage === "PLAN"
                ? "พิจารณาแผนงาน"
                : isActionable && project.currentStage === "STUDY"
                  ? "ประเมินผลงาน"
                  : "ดูรายละเอียด";

            return (
              <article
                key={project.projectId}
                className="space-y-2.5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition hover:border-slate-300 hover:shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg border border-[#C62845]/25 bg-[#FCECEF] px-2.5 py-0.5 font-bold text-[#C62845]">
                      {project.projectCode}
                    </span>

                    <span
                      className={`rounded-lg border px-2.5 py-0.5 font-semibold ${getProjectTypeBadgeClass(
                        project.projectType.projectTypeId,
                        project.projectType.typeName
                      )}`}
                    >
                      {project.projectType.typeName}
                    </span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-0.5 font-semibold ${statusBadge.className}`}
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

                    <p className="mt-1.5 text-xs text-slate-400">
                      ผู้ดำเนินโครงการ: {project.owner.fullName} · อัปเดตล่าสุด{" "}
                      {formatThaiDateTime(project.updatedAt)}
                    </p>
                  </div>

                  <Link
                    to={`/working-team/assigned/${project.projectId}`}
                    className={
                      isActionable
                        ? "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#142B49] px-4 py-2.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#1D3B60]"
                        : "inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                    }
                  >
                    {!isActionable && (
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
                    )}
                    <span>{ctaLabel}</span>
                    {isActionable && <span aria-hidden="true">→</span>}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
