import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import type { AdminProjectItem } from "../../../../types/adminProject";
import { resolveAdminProjectStatus } from "../../../../utils/adminProjectHelpers";
import { resolveCurrentStepNumber } from "../../../../utils/projectHelpers";
import ProjectStepper from "../../../user/projects/components/ProjectStepper";

interface AdminProjectTrackerCardProps {
  projects: AdminProjectItem[];
  trackedProject: AdminProjectItem | null;
  onSelectProject: (projectId: string) => void;
  isLoading: boolean;
}

export default function AdminProjectTrackerCard({
  projects,
  trackedProject,
  onSelectProject,
  isLoading,
}: AdminProjectTrackerCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [filterText, setFilterText] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  const filteredOptions = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.projectCode.toLowerCase().includes(q) ||
        p.projectName.toLowerCase().includes(q)
    );
  }, [projects, filterText]);

  const statusInfo = trackedProject
    ? resolveAdminProjectStatus(trackedProject.latestCycle)
    : null;
  const trackedStep = trackedProject
    ? resolveCurrentStepNumber(trackedProject.latestCycle)
    : 1;
  const trackedSubmittedAt = trackedProject
    ? (trackedProject.latestCycle?.startedAt ?? trackedProject.createdAt)
    : null;

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-sm font-bold text-slate-900">
            ติดตามสถานะโครงการ
          </h2>
          {statusInfo && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-0.5 text-xs font-semibold ${statusInfo.className}`}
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
              {statusInfo.label}
            </span>
          )}
        </div>

        {projects.length > 0 && trackedProject && (
          <div className="flex flex-wrap items-center gap-2">
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsOpen((prev) => !prev);
                  setFilterText("");
                }}
                aria-expanded={isOpen}
                aria-haspopup="listbox"
                aria-label="เลือกโครงการเพื่อติดตามสถานะ"
                className="flex max-w-xs cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-left text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50/70 focus:ring-2 focus:ring-slate-200 focus:outline-none sm:max-w-sm"
              >
                <span className="shrink-0 font-bold text-slate-900">
                  {trackedProject.projectCode}
                </span>
                <span className="text-slate-300">·</span>
                <span className="truncate">{trackedProject.projectName}</span>
                <svg
                  className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform ${
                    isOpen ? "rotate-180" : ""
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

              {isOpen && (
                <div
                  role="listbox"
                  className="absolute right-0 z-30 mt-2 w-80 rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-xl sm:w-96"
                >
                  {projects.length > 5 && (
                    <div className="mb-1.5 px-1 pt-1">
                      <input
                        type="text"
                        value={filterText}
                        onChange={(e) => setFilterText(e.target.value)}
                        placeholder="ค้นหารหัสหรือชื่อโครงการ..."
                        autoFocus
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                      />
                    </div>
                  )}

                  <div className="max-h-64 space-y-0.5 overflow-y-auto">
                    {filteredOptions.length === 0 ? (
                      <p className="py-4 text-center text-xs text-slate-400">
                        ไม่พบโครงการที่ค้นหา
                      </p>
                    ) : (
                      filteredOptions.map((p) => {
                        const isSelected =
                          p.projectId === trackedProject.projectId;
                        return (
                          <button
                            key={p.projectId}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => {
                              onSelectProject(p.projectId);
                              setIsOpen(false);
                            }}
                            className={`flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-xs transition ${
                              isSelected
                                ? "bg-blue-50 font-semibold text-blue-700"
                                : "text-slate-700 hover:bg-slate-50"
                            }`}
                          >
                            <span className="shrink-0 font-bold text-[#C62845]">
                              {p.projectCode}
                            </span>
                            <span className="min-w-0 flex-1 truncate">
                              {p.projectName}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            <Link
              to={`/admin/projects/${trackedProject.projectId}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
            >
              <svg
                className="h-3.5 w-3.5 text-slate-500"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              รายละเอียด
            </Link>
          </div>
        )}
      </div>

      <div className="pt-5">
        {isLoading ? (
          <div className="h-28 animate-pulse rounded-xl bg-slate-100" />
        ) : trackedProject ? (
          <ProjectStepper
            currentStep={trackedStep}
            submittedAt={trackedSubmittedAt}
            step5Label="5. ตรวจสอบและประเมินผลงาน (STUDY)"
          />
        ) : (
          <p className="py-6 text-center text-sm text-slate-400">
            ยังไม่มีโครงการในระบบ
          </p>
        )}
      </div>
    </section>
  );
}
