import { useMemo, useState } from "react";
import {
  PDCA_STAGE_ORDER,
  TRACKING_SAMPLE_PROJECTS,
  type PdcaStage,
  type TrackingProject,
} from "./trackingData";
import TrackingEmptyState from "./TrackingEmptyState";
import TrackingHeroSearch from "./TrackingHeroSearch";
import TrackingResultCard from "./TrackingResultCard";

export default function TrackingSection() {
  const [query, setQuery] = useState("");
  const [stageFilter, setStageFilter] = useState<"ALL" | PdcaStage>("ALL");
  const [selectedProject, setSelectedProject] =
    useState<TrackingProject | null>(null);

  const trimmedQuery = query.trim();
  const hasQuery = trimmedQuery.length > 0;

  const queryMatches = useMemo(() => {
    const q = trimmedQuery.toLowerCase();
    if (!q) {
      return [];
    }

    return TRACKING_SAMPLE_PROJECTS.filter(
      (item) =>
        item.projectCode.toLowerCase().includes(q) ||
        item.projectTitle.toLowerCase().includes(q) ||
        item.departmentName.toLowerCase().includes(q)
    );
  }, [trimmedQuery]);

  const filteredProjects = useMemo(() => {
    if (stageFilter === "ALL") {
      return queryMatches;
    }
    return queryMatches.filter((item) => item.currentStage === stageFilter);
  }, [queryMatches, stageFilter]);

  const handleChangeQuery = (value: string) => {
    setQuery(value);
    if (!value.trim()) {
      setStageFilter("ALL");
    }
  };

  return (
    <section
      id="tracking"
      className="scroll-mt-20 bg-white pt-6 pb-16 text-slate-900 sm:pt-8 sm:pb-20"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#060c22] via-[#0b1f3b] to-[#122b52] px-6 py-6 text-white shadow-[0_20px_50px_-15px_rgba(6,12,34,0.35)] sm:px-8 sm:py-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-sky-500/15 blur-3xl"
          />
          <div className="relative z-10">
            <TrackingHeroSearch
              query={query}
              onChangeQuery={handleChangeQuery}
              onSelectTag={(tag) => {
                setQuery(tag);
                setStageFilter("ALL");
              }}
            />
          </div>
        </div>

        {hasQuery && (
          <div className="animate-pdca-enter mt-6 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
            <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-base font-bold text-slate-900 sm:text-lg">
                  ผลการค้นหา ({filteredProjects.length} โครงการ)
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  แสดงข้อมูลสถานะ PDCA ล่าสุดและกำหนดการนัดหมายของแต่ละโครงการ
                </p>
              </div>

              {/* Interactive Stage Filter Pills */}
              {queryMatches.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setStageFilter("ALL")}
                    className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold transition ${stageFilter === "ALL"
                        ? "bg-[#0b1f3b] text-white shadow-2xs"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                      }`}
                  >
                    ทั้งหมด ({queryMatches.length})
                  </button>
                  {PDCA_STAGE_ORDER.map((stage) => {
                    const count = queryMatches.filter(
                      (item) => item.currentStage === stage.key
                    ).length;
                    if (count === 0) {
                      return null;
                    }
                    const isActive = stageFilter === stage.key;
                    return (
                      <button
                        key={stage.key}
                        type="button"
                        onClick={() => setStageFilter(stage.key)}
                        className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold transition ${isActive
                            ? "bg-blue-600 text-white shadow-2xs"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                          }`}
                      >
                        {stage.label} ({count})
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {filteredProjects.length === 0 ? (
              <TrackingEmptyState
                query={query}
                onReset={() => handleChangeQuery("")}
              />
            ) : (
              <div className="space-y-4">
                {filteredProjects.map((project) => (
                  <TrackingResultCard
                    key={project.projectCode}
                    project={project}
                    onInspect={setSelectedProject}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {selectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tracking-detail-title"
        >
          <div className="animate-pdca-enter w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-bold text-red-600">
                  {selectedProject.projectCode}
                </span>
                <h3
                  id="tracking-detail-title"
                  className="mt-2.5 text-lg font-bold text-slate-900"
                >
                  {selectedProject.projectTitle}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {selectedProject.departmentName} •{" "}
                  {selectedProject.projectType}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="ปิดหน้าต่าง"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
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
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm text-slate-600">
              <div className="rounded-xl bg-slate-50 p-3.5">
                <p className="text-xs font-semibold text-slate-500">
                  สรุปสาระสำคัญ
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-700">
                  {selectedProject.summary}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-100 p-3">
                  <p className="text-[11px] font-semibold text-slate-400">
                    สถานะปัจจุบัน
                  </p>
                  <p className="mt-1 text-xs font-bold text-slate-800">
                    {selectedProject.statusLabel}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-100 p-3">
                  <p className="text-[11px] font-semibold text-slate-400">
                    ไฟล์เอกสารล่าสุด
                  </p>
                  <p className="mt-1 truncate text-xs font-semibold text-blue-600">
                    {selectedProject.pdfTitle}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="cursor-pointer rounded-xl bg-[#0b1f3b] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#12396b]"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
