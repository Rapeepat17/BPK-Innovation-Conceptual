import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { fetchMyProjects } from "../../../services/userProjectService";
import type { MyProjectItem } from "../../../types/userProject";
import { isCycleClosed } from "../../../utils/projectHelpers";
import HistoryProjectCard from "./components/HistoryProjectCard";

type StatusTab = "ACTIVE" | "CLOSED" | "ALL";

export default function UserHistoryPage() {
  const [projects, setProjects] = useState<MyProjectItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusTab, setStatusTab] = useState<StatusTab>("ACTIVE");

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const myProjectsData = await fetchMyProjects();
      setProjects(myProjectsData);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "ไม่สามารถโหลดข้อมูลประวัติได้"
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
    if (!q) return projects;
    return projects.filter(
      (item) =>
        item.projectCode.toLowerCase().includes(q) ||
        item.projectName.toLowerCase().includes(q)
    );
  }, [projects, searchQuery]);

  const counts = useMemo(() => {
    const active = baseFilteredProjects.filter(
      (p) => !isCycleClosed(p.latestCycle)
    ).length;
    const closed = baseFilteredProjects.filter((p) =>
      isCycleClosed(p.latestCycle)
    ).length;
    return { active, closed, all: baseFilteredProjects.length };
  }, [baseFilteredProjects]);

  const displayedProjects = useMemo(() => {
    if (statusTab === "ACTIVE") {
      return baseFilteredProjects.filter((p) => !isCycleClosed(p.latestCycle));
    }
    if (statusTab === "CLOSED") {
      return baseFilteredProjects.filter((p) => isCycleClosed(p.latestCycle));
    }
    return baseFilteredProjects;
  }, [baseFilteredProjects, statusTab]);

  const hasActiveFilters = searchQuery.trim() !== "";

  const handleResetFilters = () => {
    setSearchQuery("");
    setStatusTab("ALL");
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="space-y-1.5 border-b border-slate-200/80 pb-5">
        <nav className="flex items-center gap-2 text-xs text-slate-500 sm:text-sm">
          <Link to="/user/dashboard" className="transition hover:text-slate-800">
            แดชบอร์ด
          </Link>
          <span className="text-slate-300">/</span>
          <span className="font-medium text-slate-800">ประวัติผลงานทั้งหมด</span>
        </nav>

        <h1 className="pt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
          ประวัติโครงการและบันทึกการเปลี่ยนสถานะ
        </h1>

        <p className="text-sm text-slate-500">
          เลือกโครงการเพื่อเปิดดูไทม์ไลน์เหตุการณ์และบันทึกการเปลี่ยนสถานะตั้งแต่เริ่มต้นจนปิดโครงการ
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs sm:p-5">
        <div className="relative">
          <svg
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหารหัสโครงการ หรือชื่อผลงาน..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3.5">
          <button
            type="button"
            onClick={() => setStatusTab("ACTIVE")}
            className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              statusTab === "ACTIVE"
                ? "bg-[#142B49] text-white shadow-2xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
            }`}
          >
            กำลังดำเนินการ ({counts.active})
          </button>

          <button
            type="button"
            onClick={() => setStatusTab("CLOSED")}
            className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              statusTab === "CLOSED"
                ? "bg-[#142B49] text-white shadow-2xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
            }`}
          >
            ปิดโครงการแล้ว ({counts.closed})
          </button>

          <button
            type="button"
            onClick={() => setStatusTab("ALL")}
            className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              statusTab === "ALL"
                ? "bg-[#142B49] text-white shadow-2xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
            }`}
          >
            ทั้งหมด ({counts.all})
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-28 animate-pulse rounded-2xl border border-slate-200/80 bg-white p-5"
            >
              <div className="flex gap-2">
                <div className="h-5 w-24 rounded-md bg-slate-200/70" />
                <div className="h-5 w-28 rounded-md bg-amber-100/70" />
                <div className="h-5 w-48 rounded-md bg-slate-100" />
              </div>
              <div className="mt-3 h-5 w-2/3 rounded-md bg-slate-200/70" />
              <div className="mt-2.5 h-3.5 w-1/3 rounded-md bg-slate-100" />
            </div>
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
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm font-bold text-slate-800">
            ไม่พบประวัติโครงการในหมวดหมู่นี้
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {projects.length === 0
              ? "คุณยังไม่มีประวัติการส่งโครงการในระบบ"
              : "ลองปรับคำค้นหาหรือตัวกรองเพื่อดูรายการอื่น"}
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
            <HistoryProjectCard key={project.projectId} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
