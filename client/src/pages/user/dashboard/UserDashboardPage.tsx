import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { fetchMyProjects } from "../../../services/userProjectService";
import type { MyProjectItem } from "../../../types/userProject";
import { isCycleClosed } from "../../../utils/projectHelpers";
import ActiveProjectsCard from "./components/ActiveProjectsCard";
import ClosedProjectsCard from "./components/ClosedProjectsCard";
import DashboardStatCards from "./components/DashboardStatCards";
import ProjectTrackerCard from "./components/ProjectTrackerCard";

export default function UserDashboardPage() {
  const [projects, setProjects] = useState<MyProjectItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTrackerId, setSelectedTrackerId] = useState<string>("");

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchMyProjects();
      setProjects(data);
      if (data.length > 0) {
        const firstActive =
          data.find((p) => !isCycleClosed(p.latestCycle)) ?? data[0];
        setSelectedTrackerId((prev) =>
          prev && data.some((p) => p.projectId === prev)
            ? prev
            : firstActive.projectId
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "ไม่สามารถโหลดข้อมูลแดชบอร์ดได้"
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const activeProjects = useMemo(
    () => projects.filter((p) => !isCycleClosed(p.latestCycle)),
    [projects]
  );

  const closedProjects = useMemo(
    () => projects.filter((p) => isCycleClosed(p.latestCycle)),
    [projects]
  );

  const stats = useMemo(
    () => ({
      total: projects.length,
      inProgress: activeProjects.length,
      pendingReview: projects.filter(
        (p) => p.latestCycle?.cycleStatus === "PENDING_REVIEW"
      ).length,
      needsRevision: projects.filter(
        (p) => p.latestCycle?.cycleStatus === "REVISION_REQUIRED"
      ).length,
      completed: closedProjects.length,
    }),
    [projects, activeProjects, closedProjects]
  );

  const trackedProject = useMemo(
    () =>
      projects.find((p) => p.projectId === selectedTrackerId) ??
      activeProjects[0] ??
      projects[0] ??
      null,
    [projects, activeProjects, selectedTrackerId]
  );

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-5 sm:flex-row sm:items-end">
        <div>
          <nav className="flex items-center gap-2 text-xs text-slate-500 sm:text-sm">
            <span className="font-medium text-slate-800">แดชบอร์ด</span>
          </nav>

          <h1 className="pt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
            แดชบอร์ดติดตามผลงานพัฒนาคุณภาพ
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            ติดตามสถานะโครงการ ขั้นตอนการดำเนินงาน และผลการประเมินของคุณ
          </p>
        </div>

        <Link
          to="/user/submit"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#C62845] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#A91F39]"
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
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="12" y1="18" x2="12" y2="12" />
            <line x1="9" y1="15" x2="15" y2="15" />
          </svg>
          ส่งแผนงานโครงการใหม่
        </Link>
      </div>

      <DashboardStatCards {...stats} isLoading={isLoading} />

      {error ? (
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
      ) : (
        <>
          <ProjectTrackerCard
            projects={projects}
            trackedProject={trackedProject}
            onSelectProject={setSelectedTrackerId}
            isLoading={isLoading}
          />
          <ActiveProjectsCard projects={activeProjects} isLoading={isLoading} />
          <ClosedProjectsCard projects={closedProjects} isLoading={isLoading} />
        </>
      )}
    </div>
  );
}
