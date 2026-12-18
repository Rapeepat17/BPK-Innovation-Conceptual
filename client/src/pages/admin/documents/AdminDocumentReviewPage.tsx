import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchAdminProjectDetail } from "../../../services/adminProjectService";
import type { AdminProjectDetail } from "../../../types/adminProject";
import AdminProjectDetailContent from "../projects/components/AdminProjectDetailContent";
import AdminReviewActionCard from "./components/AdminReviewActionCard";

export default function AdminDocumentReviewPage() {
  const { projectId } = useParams<{ projectId: string }>();

  const [project, setProject] = useState<AdminProjectDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDetail = useCallback(async () => {
    if (!projectId) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchAdminProjectDetail(projectId);
      setProject(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "ไม่สามารถโหลดข้อมูลเอกสารได้"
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
        <div className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="mx-auto max-w-6xl space-y-5">
        <nav className="flex items-center gap-2 text-xs text-slate-500 sm:text-sm">
          <Link to="/admin/home" className="transition hover:text-slate-800">
            หน้าหลัก
          </Link>
          <span className="text-slate-300">/</span>
          <Link
            to="/admin/documents"
            className="transition hover:text-slate-800"
          >
            ตรวจสอบเอกสาร
          </Link>
          <span className="text-slate-300">/</span>
          <span className="font-medium text-slate-800">พิจารณาเอกสาร</span>
        </nav>

        <div className="rounded-2xl border border-[#C62845]/25 bg-[#FCECEF] p-8 text-center">
          <p className="text-sm font-semibold text-[#C62845]">
            {error || "ไม่พบข้อมูลโครงการ"}
          </p>
          <div className="mt-4 flex justify-center gap-3">
            <Link
              to="/admin/documents"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              กลับหน้าตรวจสอบเอกสาร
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

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <nav className="flex items-center gap-2 text-xs text-slate-500 sm:text-sm">
        <Link to="/admin/home" className="transition hover:text-slate-800">
          หน้าหลัก
        </Link>
        <span className="text-slate-300">/</span>
        <Link to="/admin/documents" className="transition hover:text-slate-800">
          ตรวจสอบเอกสาร
        </Link>
        <span className="text-slate-300">/</span>
        <span className="font-medium text-slate-800">พิจารณาเอกสาร</span>
      </nav>

      <AdminReviewActionCard project={project} onUpdated={setProject} />

      <AdminProjectDetailContent
        project={project}
        onProjectUpdated={setProject}
        showNextStepCard={false}
      />
    </div>
  );
}
