import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchMyProjectDetail } from "../../../services/userProjectService";
import type { MyProjectDetail } from "../../../types/userProject";
import {
  formatThaiDateTime,
  getStageStepBadge,
  getStatusBadgeInfo,
} from "../../../utils/projectHelpers";
import HistoryTimelineCard from "./components/HistoryTimelineCard";

export default function UserProjectHistoryDetailPage() {
  const { projectId } = useParams<{ projectId: string }>();

  const [project, setProject] = useState<MyProjectDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDetail = useCallback(async () => {
    if (!projectId) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchMyProjectDetail(projectId);
      setProject(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "ไม่สามารถโหลดประวัติโครงการได้"
      );
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl space-y-5">
        <div className="h-5 w-56 animate-pulse rounded-md bg-slate-200/70" />
        <div className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        <div className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="mx-auto max-w-6xl space-y-5">
        <nav className="flex items-center gap-2 text-xs text-slate-500 sm:text-sm">
          <Link to="/user/dashboard" className="transition hover:text-slate-800">
            แดชบอร์ด
          </Link>
          <span className="text-slate-300">/</span>
          <Link to="/user/history" className="transition hover:text-slate-800">
            ประวัติผลงานทั้งหมด
          </Link>
          <span className="text-slate-300">/</span>
          <span className="font-medium text-slate-800">ประวัติโครงการ</span>
        </nav>

        <div className="rounded-2xl border border-[#C62845]/25 bg-[#FCECEF] p-8 text-center">
          <p className="text-sm font-semibold text-[#C62845]">
            {error || "ไม่พบข้อมูลประวัติโครงการ"}
          </p>
          <div className="mt-4 flex justify-center gap-3">
            <Link
              to="/user/history"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              ย้อนกลับ
            </Link>
            <button
              type="button"
              onClick={() => void loadDetail()}
              className="cursor-pointer rounded-xl bg-[#C62845] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#A91F39]"
            >
              ลองใหม่อีกครั้ง
            </button>
          </div>
        </div>
      </div>
    );
  }

  const statusBadge = getStatusBadgeInfo(project.latestCycle);
  const stageStepBadge = getStageStepBadge(project.latestCycle?.currentStage);
  const updatedAt = project.latestCycle?.updatedAt ?? project.updatedAt;
  const histories = project.latestCycle?.statusHistories ?? [];

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <nav className="flex items-center gap-2 text-xs text-slate-500 sm:text-sm">
        <Link to="/user/dashboard" className="transition hover:text-slate-800">
          แดชบอร์ด
        </Link>
        <span className="text-slate-300">/</span>
        <Link to="/user/history" className="transition hover:text-slate-800">
          ประวัติผลงานทั้งหมด
        </Link>
        <span className="text-slate-300">/</span>
        <span className="font-medium text-slate-800">ประวัติโครงการ</span>
      </nav>

      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:p-6">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg border border-[#C62845]/25 bg-[#FCECEF] px-2.5 py-0.5 text-xs font-bold text-[#C62845]">
              {project.projectCode}
            </span>

            <span className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800">
              {stageStepBadge}
            </span>

            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-0.5 text-xs font-semibold ${statusBadge.className}`}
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

            {project.isOwner === false && (
              <span className="rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                สมาชิกโครงการ (ดูอย่างเดียว)
              </span>
            )}
          </div>

          <h1 className="mt-2.5 text-lg font-bold leading-snug text-slate-900 sm:text-xl">
            {project.projectName}
          </h1>

          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
            <span>{project.projectType.typeName}</span>
            <span aria-hidden="true">·</span>
            <span>{project.department.departmentName}</span>
            <span aria-hidden="true">·</span>
            <span>อัปเดตล่าสุด {formatThaiDateTime(updatedAt)}</span>
          </p>
        </div>

        <div className="flex shrink-0 items-center justify-end">
          <Link
            to={`/user/projects/${project.projectId}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 hover:text-slate-900"
          >
            <svg
              className="h-4 w-4 text-slate-500"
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
            เปิดหน้าโครงการ
          </Link>
        </div>
      </section>

      <HistoryTimelineCard histories={histories} />

      <div>
        <Link
          to="/user/history"
          className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 hover:text-slate-900"
        >
          ย้อนกลับ
        </Link>
      </div>
    </div>
  );
}
