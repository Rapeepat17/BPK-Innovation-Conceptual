import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { fetchAdminProjects } from "../../../services/adminProjectService";
import type { AdminProjectItem } from "../../../types/adminProject";
import { resolveAdminProjectStatus } from "../../../utils/adminProjectHelpers";
import AdminDocumentCard from "./components/AdminDocumentCard";

type DocumentTab = "PLAN" | "CLOSED";

export default function AdminDocumentsPage() {
  const [projects, setProjects] = useState<AdminProjectItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<DocumentTab>("PLAN");

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchAdminProjects();
      setProjects(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "ไม่สามารถโหลดรายการเอกสารได้"
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const planProjects = useMemo(
    () =>
      projects.filter(
        (p) => resolveAdminProjectStatus(p.latestCycle).key === "PLAN_AWAITING_ADMIN"
      ),
    [projects]
  );

  const closeProjects = useMemo(
    () =>
      projects.filter(
        (p) =>
          resolveAdminProjectStatus(p.latestCycle).key ===
          "STUDY_AWAITING_ADMIN_CLOSE"
      ),
    [projects]
  );

  const totalCount = planProjects.length + closeProjects.length;
  const displayedProjects = activeTab === "PLAN" ? planProjects : closeProjects;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="space-y-1.5 border-b border-slate-200/80 pb-5">
        <nav className="flex items-center gap-2 text-xs text-slate-500 sm:text-sm">
          <Link to="/admin/home" className="transition hover:text-slate-800">
            หน้าหลัก
          </Link>
          <span className="text-slate-300">/</span>
          <span className="font-medium text-slate-800">ตรวจสอบเอกสาร</span>
        </nav>

        <h1 className="pt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
          ตรวจสอบเอกสาร ({totalCount} โครงการ)
        </h1>

        <p className="text-sm text-slate-500">
          ตรวจสอบความถูกต้องและความครบถ้วนของเอกสารในขั้น PLAN
          และปิดโครงการในขั้น CLOSED
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => setActiveTab("PLAN")}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
            activeTab === "PLAN"
              ? "bg-[#0A2540] text-white shadow-2xs"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <span>ตรวจแผนงาน (Step 1: PLAN)</span>
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
              activeTab === "PLAN"
                ? "bg-white/20 text-white"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            {planProjects.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("CLOSED")}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
            activeTab === "CLOSED"
              ? "bg-[#0A2540] text-white shadow-2xs"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <span>ตรวจสอบและปิดโครงการ (Step 4: CLOSED)</span>
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
              activeTab === "CLOSED"
                ? "bg-white/20 text-white"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            {closeProjects.length}
          </span>
        </button>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-28 animate-pulse rounded-2xl border border-slate-200/80 bg-white p-5"
            >
              <div className="flex gap-2">
                <div className="h-5 w-24 rounded-md bg-slate-200/70" />
                <div className="h-5 w-20 rounded-md bg-slate-100" />
              </div>
              <div className="mt-3 h-5 w-2/3 rounded-md bg-slate-200/70" />
              <div className="mt-2.5 h-3.5 w-1/3 rounded-md bg-slate-100" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-6 text-center">
          <p className="text-sm font-semibold text-rose-700">{error}</p>
          <button
            type="button"
            onClick={() => void loadData()}
            className="mt-3 cursor-pointer rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-700"
          >
            ลองใหม่อีกครั้ง
          </button>
        </div>
      ) : displayedProjects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm font-bold text-slate-800">
            {activeTab === "PLAN"
              ? "ไม่มีโครงการรอตรวจสอบเอกสารในขั้น PLAN"
              : "ไม่มีโครงการรอตรวจสอบและปิดโครงการในขั้น CLOSED"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            เมื่อผู้ใช้งานส่งเอกสารเข้ามาใหม่ รายการจะปรากฏในหน้านี้โดยอัตโนมัติ
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {displayedProjects.map((project) => (
            <AdminDocumentCard
              key={project.projectId}
              project={project}
              actionLabel={
                activeTab === "PLAN" ? "ตรวจสอบเอกสาร" : "ตรวจสอบและปิดโครงการ"
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
