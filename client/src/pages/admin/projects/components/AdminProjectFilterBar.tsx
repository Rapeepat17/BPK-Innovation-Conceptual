import { useEffect, useMemo, useRef, useState } from "react";
import type { ProjectTypeSummary } from "../../../../types/userProject";

export interface DepartmentFilterOption {
  id: number;
  name: string;
}

interface AdminProjectFilterBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  projectTypes: ProjectTypeSummary[];
  projectTypeFilter: string;
  onProjectTypeChange: (value: string) => void;
  departments: DepartmentFilterOption[];
  departmentFilter: string;
  onDepartmentChange: (value: string) => void;
}

export default function AdminProjectFilterBar({
  searchQuery,
  onSearchChange,
  projectTypes,
  projectTypeFilter,
  onProjectTypeChange,
  departments,
  departmentFilter,
  onDepartmentChange,
}: AdminProjectFilterBarProps) {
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

  const filteredDepartments = useMemo(() => {
    const q = deptSearch.trim().toLowerCase();
    if (!q) return departments;
    return departments.filter((d) => d.name.toLowerCase().includes(q));
  }, [departments, deptSearch]);

  const selectedDepartmentName =
    departments.find((d) => String(d.id) === departmentFilter)?.name ??
    "ทุกหน่วยงาน";

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs sm:p-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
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
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="ค้นหารหัส ชื่อผลงาน หน่วยงาน ผู้ส่ง..."
            className="h-10 w-full rounded-xl border border-slate-200 bg-white pr-4 pl-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:flex lg:shrink-0 lg:items-center">
          <div className="relative lg:w-52">
            <select
              aria-label="กรองตามประเภทผลงาน"
              value={projectTypeFilter}
              onChange={(event) => onProjectTypeChange(event.target.value)}
              className="h-10 w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-white pr-10 pl-4 text-sm text-slate-700 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
            >
              <option value="">ทุกประเภทผลงาน</option>
              {projectTypes.map((projectType) => (
                <option
                  key={projectType.projectTypeId}
                  value={String(projectType.projectTypeId)}
                >
                  {projectType.typeName}
                </option>
              ))}
            </select>

            <svg
              className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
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

          <div ref={deptDropdownRef} className="relative lg:w-56">
            <button
              type="button"
              onClick={() => {
                setDeptDropdownOpen((prev) => !prev);
                setDeptSearch("");
              }}
              aria-expanded={deptDropdownOpen}
              aria-haspopup="listbox"
              aria-label="กรองตามหน่วยงาน"
              className="flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white pr-3.5 pl-4 text-left text-sm text-slate-700 transition hover:border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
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
                      onDepartmentChange("");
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

                  {filteredDepartments.length === 0 ? (
                    <p className="py-4 text-center text-xs text-slate-400">
                      ไม่พบหน่วยงานที่ค้นหา
                    </p>
                  ) : (
                    filteredDepartments.map((opt) => {
                      const isSelected = departmentFilter === String(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => {
                            onDepartmentChange(String(opt.id));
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
    </div>
  );
}
