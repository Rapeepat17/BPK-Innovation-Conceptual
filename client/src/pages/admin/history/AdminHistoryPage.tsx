import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { fetchAdminProjects } from "../../../services/adminProjectService";
import type { AdminProjectItem } from "../../../types/adminProject";
import {
  isAdminCycleClosed,
  resolveAdminProjectStatus,
} from "../../../utils/adminProjectHelpers";
import {
  formatThaiDateTime,
  getProjectTypeBadgeClass,
} from "../../../utils/projectHelpers";

type HistoryTab = "CLOSED" | "ALL";

export default function AdminHistoryPage() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<AdminProjectItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<HistoryTab>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [deptDropdownOpen, setDeptDropdownOpen] = useState(false);
  const [deptSearch, setDeptSearch] = useState("");
  const deptDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!deptDropdownOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        deptDropdownRef.current &&
        !deptDropdownRef.current.contains(event.target as Node)
      ) {
        setDeptDropdownOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDeptDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [deptDropdownOpen]);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchAdminProjects();
      setProjects(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "ไม่สามารถโหลดประวัติผลงานทั้งหมดได้"
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const projectTypeOptions = useMemo(() => {
    const map = new Map<number, string>();
    for (const p of projects) {
      map.set(p.projectType.projectTypeId, p.projectType.typeName);
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [projects]);

  const departmentOptions = useMemo(() => {
    const map = new Map<number, string>();
    for (const p of projects) {
      map.set(p.department.departmentId, p.department.departmentName);
    }
    return Array.from(map.entries())
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name, "th"));
  }, [projects]);

  const filteredDepartmentOptions = useMemo(() => {
    const q = deptSearch.trim().toLowerCase();
    if (!q) return departmentOptions;
    return departmentOptions.filter((d) => d.name.toLowerCase().includes(q));
  }, [departmentOptions, deptSearch]);

  const selectedDepartmentName =
    departmentOptions.find((d) => String(d.id) === departmentFilter)?.name ??
    "ทุกหน่วยงาน";

  const baseFiltered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      if (typeFilter && String(p.projectType.projectTypeId) !== typeFilter) {
        return false;
      }
      if (
        departmentFilter &&
        String(p.department.departmentId) !== departmentFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        p.projectCode.toLowerCase().includes(q) ||
        p.projectName.toLowerCase().includes(q) ||
        p.owner.fullName.toLowerCase().includes(q) ||
        p.department.departmentName.toLowerCase().includes(q)
      );
    });
  }, [projects, searchQuery, typeFilter, departmentFilter]);

  const displayedProjects = useMemo(() => {
    if (activeTab === "CLOSED") {
      return baseFiltered.filter((p) => isAdminCycleClosed(p.latestCycle));
    }
    return baseFiltered;
  }, [baseFiltered, activeTab]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="space-y-1.5 border-b border-slate-200/80 pb-5">
        <nav className="flex items-center gap-2 text-xs text-slate-500 sm:text-sm">
          <Link to="/admin/home" className="transition hover:text-slate-800">
            หน้าหลัก
          </Link>
          <span className="text-slate-300">/</span>
          <span className="font-medium text-slate-800">
            ประวัติผลงานทั้งหมด
          </span>
        </nav>

        <h1 className="pt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
          ประวัติผลงานทั้งหมด
        </h1>

        <p className="text-sm text-slate-500">
          ตรวจสอบลำดับเหตุการณ์และประวัติการดำเนินงานของทุกโครงการตั้งแต่เริ่มต้นจนปิดรอบ
        </p>
      </div>

      {/* Status Tabs */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => setActiveTab("ALL")}
          className={`inline-flex cursor-pointer items-center rounded-full px-4 py-2 text-xs font-semibold transition ${
            activeTab === "ALL"
              ? "bg-[#142B49] text-white shadow-2xs"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          ประวัติทั้งหมด
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("CLOSED")}
          className={`inline-flex cursor-pointer items-center rounded-full px-4 py-2 text-xs font-semibold transition ${
            activeTab === "CLOSED"
              ? "bg-[#142B49] text-white shadow-2xs"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          ปิดโครงการแล้ว
        </button>
      </div>

      {/* Filter Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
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
              placeholder="ค้นหารหัสโครงการ ชื่อโครงการ หรือผู้รับผิดชอบ..."
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/50 pr-4 pl-10 text-xs text-slate-800 placeholder:text-slate-400 transition focus:border-blue-500 focus:bg-white focus:outline-none sm:text-sm"
            />
          </div>

          <div className="relative md:col-span-3">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="กรองตามประเภทผลงาน"
              className="h-10 w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-white pr-9 pl-3.5 text-xs font-medium text-slate-700 transition hover:border-slate-300 focus:border-blue-500 focus:outline-none sm:text-sm"
            >
              <option value="">ทุกประเภทผลงาน</option>
              {projectTypeOptions.map((opt) => (
                <option key={opt.id} value={String(opt.id)}>
                  {opt.name}
                </option>
              ))}
            </select>
            <svg
              className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </div>

          <div ref={deptDropdownRef} className="relative md:col-span-3">
            <button
              type="button"
              onClick={() => {
                setDeptDropdownOpen((prev) => !prev);
                setDeptSearch("");
              }}
              aria-expanded={deptDropdownOpen}
              aria-haspopup="listbox"
              aria-label="กรองตามหน่วยงาน"
              className="flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white pr-3 pl-3.5 text-left text-xs font-medium text-slate-700 transition hover:border-slate-300 focus:border-blue-500 focus:outline-none sm:text-sm"
            >
              <span className="truncate">{selectedDepartmentName}</span>
              <svg
                className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                  deptDropdownOpen ? "rotate-180" : ""
                }`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            {deptDropdownOpen && (
              <div
                role="listbox"
                className="absolute right-0 z-30 mt-2 w-full min-w-[260px] rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-xl"
              >
                <div className="mb-1.5 px-1 pt-1">
                  <input
                    type="text"
                    value={deptSearch}
                    onChange={(e) => setDeptSearch(e.target.value)}
                    placeholder="พิมพ์ค้นหาหน่วยงาน..."
                    autoFocus
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="max-h-60 space-y-0.5 overflow-y-auto">
                  <button
                    type="button"
                    role="option"
                    aria-selected={departmentFilter === ""}
                    onClick={() => {
                      setDepartmentFilter("");
                      setDeptDropdownOpen(false);
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition ${
                      departmentFilter === ""
                        ? "bg-blue-50 font-semibold text-blue-700"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span>ทุกหน่วยงาน</span>
                    {departmentFilter === "" && (
                      <svg
                        className="h-3.5 w-3.5 shrink-0 text-blue-600"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </button>

                  {filteredDepartmentOptions.length === 0 ? (
                    <p className="py-4 text-center text-xs text-slate-400">
                      ไม่พบหน่วยงานที่ค้นหา
                    </p>
                  ) : (
                    filteredDepartmentOptions.map((opt) => {
                      const isSelected = departmentFilter === String(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => {
                            setDepartmentFilter(String(opt.id));
                            setDeptDropdownOpen(false);
                          }}
                          className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition ${
                            isSelected
                              ? "bg-blue-50 font-semibold text-blue-700"
                              : "text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <span className="truncate">{opt.name}</span>
                          {isSelected && (
                            <svg
                              className="h-3.5 w-3.5 shrink-0 text-blue-600"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* History Table */}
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
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
          {isLoading ? (
            <div className="space-y-3 p-5">
              {[1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className="h-16 animate-pulse rounded-xl bg-slate-100"
                />
              ))}
            </div>
          ) : displayedProjects.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-semibold text-slate-500">
                ไม่พบประวัติผลงานที่ตรงกับเงื่อนไข
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] table-fixed border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold text-slate-500">
                    <th className="w-[12%] py-3.5 pr-2 pl-5">รหัสโครงการ</th>
                    <th className="w-[26%] px-3 py-3.5">
                      ชื่อผลงาน &amp; ผู้รับผิดชอบ
                    </th>
                    <th className="w-[20%] px-3 py-3.5">กิจกรรมล่าสุด</th>
                    <th className="w-[28%] px-3 py-3.5">สถานะปัจจุบัน</th>
                    <th className="w-[14%] py-3.5 pr-5 pl-3 text-right">
                      ประวัติ &amp; อัปเดตล่าสุด
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {displayedProjects.map((project) => {
                    const statusInfo = resolveAdminProjectStatus(
                      project.latestCycle
                    );
                    const isClosed = statusInfo.key === "CLOSED";
                    const statusBadgeClass = isClosed
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : statusInfo.className;
                    const statusLabel = isClosed
                      ? "ปิดโครงการแล้ว (Closed)"
                      : statusInfo.label;
                    const latestHistory = project.latestCycle?.latestHistory;
                    const updatedAt =
                      project.latestCycle?.updatedAt ?? project.updatedAt;

                    return (
                      <tr
                        key={project.projectId}
                        onClick={() =>
                          navigate(`/admin/history/${project.projectId}`)
                        }
                        className="cursor-pointer transition hover:bg-slate-50/80"
                      >
                        <td className="py-4 pr-2 pl-5 align-middle whitespace-nowrap">
                          <span className="inline-block rounded-lg border border-[#C62845]/25 bg-[#FCECEF] px-2.5 py-1 text-xs font-bold text-[#C62845]">
                            {project.projectCode}
                          </span>
                        </td>

                        <td className="px-3 py-4 align-middle">
                          <p
                            title={project.projectName}
                            className="truncate text-sm font-bold text-slate-900"
                          >
                            {project.projectName}
                          </p>
                          <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500">
                            <span
                              className={`shrink-0 rounded-md border px-1.5 py-0.5 font-semibold ${getProjectTypeBadgeClass(
                                project.projectType.projectTypeId,
                                project.projectType.typeName
                              )}`}
                            >
                              {project.projectType.typeName}
                            </span>
                            <span className="truncate">
                              {project.owner.fullName} ·{" "}
                              {project.department.departmentName}
                            </span>
                          </div>
                        </td>

                        <td className="px-3 py-4 align-middle">
                          {latestHistory ? (
                            <div className="flex items-start gap-2">
                              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#142B49]" />
                              <div className="min-w-0">
                                <p
                                  title={latestHistory.actionLabel}
                                  className="truncate font-semibold text-slate-800"
                                >
                                  {latestHistory.actionLabel}
                                </p>
                                <p className="mt-0.5 truncate text-[11px] text-slate-400">
                                  {latestHistory.actorName}
                                </p>
                              </div>
                            </div>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </td>

                        <td className="px-3 py-4 align-middle">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold whitespace-nowrap ${statusBadgeClass}`}
                          >
                            {isClosed ? (
                              <svg
                                className="h-3.5 w-3.5 shrink-0"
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
                            ) : statusInfo.tone === "revision" ? (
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
                                <line x1="12" y1="8" x2="12" y2="12" />
                                <line x1="12" y1="16" x2="12.01" y2="16" />
                              </svg>
                            ) : (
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
                            )}
                            <span>{statusLabel}</span>
                          </span>
                        </td>

                        <td className="py-4 pr-5 pl-3 text-right align-middle whitespace-nowrap">
                          <div className="flex flex-col items-end gap-1.5">
                            <Link
                              to={`/admin/history/${project.projectId}`}
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50"
                            >
                              <svg
                                className="h-3.5 w-3.5 text-rose-500"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                                <path d="M3 3v5h5" />
                                <path d="M12 7v5l4 2" />
                              </svg>
                              <span>ดูประวัติ</span>
                            </Link>

                            <span className="text-[11px] text-slate-400">
                              {formatThaiDateTime(updatedAt)}
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
