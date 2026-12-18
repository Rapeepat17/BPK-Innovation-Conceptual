import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchAdminProjects } from "../../../services/adminProjectService";
import type { AdminProjectItem } from "../../../types/adminProject";
import { resolveAdminProjectStatus } from "../../../utils/adminProjectHelpers";
import AdminActionQueueCard from "./components/AdminActionQueueCard";
import AdminHomeStatCards from "./components/AdminHomeStatCards";
import AdminProjectTrackerCard from "./components/AdminProjectTrackerCard";
import AdminRecentProjectsTable from "./components/AdminRecentProjectsTable";

export default function AdminHomePage() {
  const [projects, setProjects] = useState<AdminProjectItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTrackerId, setSelectedTrackerId] = useState<string>("");

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchAdminProjects();
      setProjects(data);
      if (data.length > 0) {
        const preferred =
          data.find((p) => {
            const key = resolveAdminProjectStatus(p.latestCycle).key;
            return (
              key === "STUDY_AWAITING_ADMIN_CLOSE" ||
              key === "PLAN_AWAITING_ADMIN"
            );
          }) ??
          data.find(
            (p) =>
              p.latestCycle?.cycleStatus !== "CLOSED" &&
              p.latestCycle?.cycleStatus !== "ARCHIVED"
          ) ??
          data[0];

        setSelectedTrackerId((prev) =>
          prev && data.some((p) => p.projectId === prev)
            ? prev
            : preferred.projectId
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "ไม่สามารถโหลดข้อมูลหน้าหลักผู้ดูแลระบบได้"
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const queueProjects = useMemo(
    () =>
      projects.filter((p) => {
        const key = resolveAdminProjectStatus(p.latestCycle).key;
        return (
          key === "PLAN_AWAITING_ADMIN" ||
          key === "STUDY_AWAITING_ADMIN_CLOSE"
        );
      }),
    [projects]
  );

  const stats = useMemo(() => {
    const closed = projects.filter(
      (p) =>
        p.latestCycle?.cycleStatus === "CLOSED" ||
        p.latestCycle?.cycleStatus === "ARCHIVED"
    ).length;

    return {
      total: projects.length,
      inProgress: projects.length - closed,
      awaitingAdmin: queueProjects.length,
      closed,
    };
  }, [projects, queueProjects]);

  const trackedProject = useMemo(
    () =>
      projects.find((p) => p.projectId === selectedTrackerId) ??
      queueProjects[0] ??
      projects[0] ??
      null,
    [projects, queueProjects, selectedTrackerId]
  );

  const recentProjects = useMemo(
    () =>
      [...projects]
        .sort((a, b) => {
          const timeA = new Date(
            a.latestCycle?.updatedAt ?? a.updatedAt
          ).getTime();
          const timeB = new Date(
            b.latestCycle?.updatedAt ?? b.updatedAt
          ).getTime();
          return timeB - timeA;
        })
        .slice(0, 8),
    [projects]
  );

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="border-b border-slate-200/80 pb-5">
        <nav className="flex items-center gap-2 text-xs text-slate-500 sm:text-sm">
          <span className="font-medium text-slate-800">หน้าหลัก</span>
        </nav>
        <h1 className="pt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
          หน้าหลักผู้ดูแลระบบ
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          ติดตามสถานะโครงการ คิวงานที่รอตรวจสอบ และความเคลื่อนไหวล่าสุดในระบบ
        </p>
      </div>

      <AdminHomeStatCards {...stats} isLoading={isLoading} />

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
          <AdminProjectTrackerCard
            projects={projects}
            trackedProject={trackedProject}
            onSelectProject={setSelectedTrackerId}
            isLoading={isLoading}
          />

          <AdminActionQueueCard
            projects={queueProjects}
            isLoading={isLoading}
          />

          <AdminRecentProjectsTable
            projects={recentProjects}
            totalCount={projects.length}
            isLoading={isLoading}
          />
        </>
      )}
    </div>
  );
}
