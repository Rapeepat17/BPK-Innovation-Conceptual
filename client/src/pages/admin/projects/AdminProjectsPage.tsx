import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { fetchAdminProjects } from "../../../services/adminProjectService";
import { fetchProjectTypes } from "../../../services/userProjectService";
import type { AdminProjectItem } from "../../../types/adminProject";
import type { ProjectTypeSummary } from "../../../types/userProject";
import {
  isAdminCycleClosed,
  resolveAdminProjectStatus,
} from "../../../utils/adminProjectHelpers";
import AdminProjectCard from "./components/AdminProjectCard";
import AdminProjectFilterBar from "./components/AdminProjectFilterBar";

type StatusTab = "ACTIVE" | "CLOSED" | "ALL";

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<AdminProjectItem[]>([]);
  const [projectTypes, setProjectTypes] = useState<ProjectTypeSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusTab, setStatusTab] = useState<StatusTab>("ACTIVE");
  const [projectTypeFilter, setProjectTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [projectData, projectTypeData] = await Promise.all([
        fetchAdminProjects(),
        fetchProjectTypes(),
      ]);
      setProjects(projectData);
      setProjectTypes(projectTypeData);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "ไม่สามารถโหลดข้อมูลโครงการได้"
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const baseFilteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return projects.filter((project) => {
      if (
        projectTypeFilter &&
        String(project.projectType.projectTypeId) !== projectTypeFilter
      ) {
        return false;
      }
      if (
        statusFilter &&
        resolveAdminProjectStatus(project.latestCycle).key !== statusFilter
      ) {
        return false;
      }
      if (!q) return true;

      const haystack = [
        project.projectCode,
        project.projectName,
        project.projectType.typeName,
        project.department.departmentName,
        project.owner.fullName,
        project.owner.employeeId,
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [
    projects,
    searchQuery,
    projectTypeFilter,
    statusFilter,
  ]);

  const counts = useMemo(() => {
    const closed = baseFilteredProjects.filter((project) =>
      isAdminCycleClosed(project.latestCycle)
    ).length;
    return {
      active: baseFilteredProjects.length - closed,
      closed,
      all: baseFilteredProjects.length,
    };
  }, [baseFilteredProjects]);

  const displayedProjects = useMemo(() => {
    if (statusTab === "ACTIVE") {
      return baseFilteredProjects.filter(
        (project) => !isAdminCycleClosed(project.latestCycle)
      );
    }
    if (statusTab === "CLOSED") {
      return baseFilteredProjects.filter((project) =>
        isAdminCycleClosed(project.latestCycle)
      );
    }
    return baseFilteredProjects;
  }, [baseFilteredProjects, statusTab]);

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    projectTypeFilter !== "" ||
    statusFilter !== "";

  const handleResetFilters = () => {
    setSearchQuery("");
    setProjectTypeFilter("");
    setStatusFilter("");
    setStatusTab("ALL");
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-5 sm:flex-row sm:items-end">
        <div className="space-y-1.5">
          <nav className="flex items-center gap-2 text-xs text-slate-500 sm:text-sm">
            <Link to="/admin/home" className="transition hover:text-slate-800">
              หน้าหลัก
            </Link>
            <span className="text-slate-300">/</span>
            <span className="font-medium text-slate-800">จัดการโครงการ</span>
          </nav>

          <h1 className="pt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
            จัดการโครงการ ({displayedProjects.length} โครงการ)
          </h1>

          <p className="text-sm text-slate-500">
            ติดตามและจัดการโครงการที่กำลังดำเนินการ
            พร้อมมอบตรวจสอบและปิดโครงการ
            (ผลงานที่ปิดแล้วให้ดูที่หน้าประวัติผลงานทั้งหมด)
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { key: "ACTIVE", label: "กำลังดำเนินการ", count: counts.active },
            { key: "CLOSED", label: "ปิดโครงการแล้ว", count: counts.closed },
            { key: "ALL", label: "ทั้งหมด", count: counts.all },
          ] as const
        ).map((tab) => {
          const isActive = statusTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusTab(tab.key)}
              className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                isActive
                  ? "bg-[#0A2540] text-white shadow-2xs"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          );
        })}
      </div>

      <AdminProjectFilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        projectTypes={projectTypes}
        projectTypeFilter={projectTypeFilter}
        onProjectTypeChange={setProjectTypeFilter}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
      />

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-28 animate-pulse rounded-2xl border border-slate-200/80 bg-white p-5"
            >
              <div className="flex gap-2">
                <div className="h-5 w-24 rounded-md bg-slate-200/70" />
                <div className="h-5 w-48 rounded-md bg-slate-100" />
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
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <svg
              className="h-6 w-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
            </svg>
          </div>
          <h3 className="mt-3 text-sm font-bold text-slate-800">
            ไม่พบโครงการในหมวดหมู่นี้
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            {projects.length === 0
              ? "ยังไม่มีโครงการที่ถูกส่งเข้าสู่ระบบในขณะนี้"
              : "ลองปรับคำค้นหาหรือตัวกรองเพื่อดูรายการโครงการอื่น"}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-4 cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              ล้างตัวกรอง
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {displayedProjects.map((project) => (
            <AdminProjectCard key={project.projectId} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
