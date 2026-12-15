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
      className="scroll-mt-20 bg-[#F6F8FC] pt-2 pb-16 text-[#0F1C33] sm:pt-4 sm:pb-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Light-Luxury Floating Search Pavilion */}
        <div className="bpk-card relative overflow-hidden bg-gradient-to-br from-[#F9FBFF] via-white to-[#FDFBF6] px-6 py-9 sm:px-10 sm:py-11">
          <div
            aria-hidden="true"
            className="bpk-gold-hairline absolute inset-x-0 top-0 h-[3px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-20 h-60 w-60 rounded-full bg-[radial-gradient(circle,rgba(197,155,67,0.12)_0%,rgba(255,255,255,0)_70%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-20 h-60 w-60 rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.08)_0%,rgba(255,255,255,0)_70%)]"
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
          <div className="bpk-card animate-pdca-enter mt-6 p-6 sm:p-8">
            <div className="mb-5 flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-base font-bold text-[#0F1C33] sm:text-lg">
                  ผลการค้นหา ({filteredProjects.length} โครงการ)
                </h3>
                <p className="mt-0.5 text-xs text-[#5B6B82]">
                  แสดงข้อมูลสถานะ PDCA ล่าสุดและกำหนดการนัดหมายของแต่ละโครงการ
                </p>
              </div>

              {/* Interactive Stage Filter Pills */}
              {queryMatches.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setStageFilter("ALL")}
                    className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      stageFilter === "ALL"
                        ? "bg-[#102A50] text-white shadow-2xs"
                        : "bg-[#F6F8FC] text-[#5B6B82] hover:bg-slate-200/70 hover:text-[#0F1C33]"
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
                        className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                          isActive
                            ? "bg-[#2563EB] text-white shadow-2xs"
                            : "bg-[#F6F8FC] text-[#5B6B82] hover:bg-slate-200/70 hover:text-[#0F1C33]"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1B36]/55 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tracking-detail-title"
        >
          <div className="bpk-card animate-pdca-enter w-full max-w-lg p-6 sm:p-7">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span className="rounded-full border border-[#C59B43]/35 bg-[#FBF6EC] px-3 py-1 text-xs font-bold text-[#8C691F]">
                  {selectedProject.projectCode}
                </span>
                <h3
                  id="tracking-detail-title"
                  className="mt-3 text-lg font-bold text-[#0F1C33]"
                >
                  {selectedProject.projectTitle}
                </h3>
                <p className="mt-1 text-xs text-[#5B6B82]">
                  {selectedProject.departmentName} •{" "}
                  {selectedProject.projectType}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="ปิดหน้าต่าง"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#5B6B82] transition hover:bg-slate-100 hover:text-[#0F1C33]"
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

            <div className="mt-4 space-y-3 text-sm text-[#5B6B82]">
              <div className="rounded-2xl bg-[#F6F8FC] p-4">
                <p className="text-xs font-semibold text-[#5B6B82]">
                  สรุปสาระสำคัญ
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#0F1C33]">
                  {selectedProject.summary}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-[#F6F8FC] p-3.5">
                  <p className="text-xs font-semibold text-[#5B6B82]">
                    สถานะปัจจุบัน
                  </p>
                  <p className="mt-1 text-xs font-bold text-[#0F1C33]">
                    {selectedProject.statusLabel}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#F6F8FC] p-3.5">
                  <p className="text-xs font-semibold text-[#5B6B82]">
                    ไฟล์เอกสารล่าสุด
                  </p>
                  <p className="mt-1 truncate text-xs font-semibold text-[#2563EB]">
                    {selectedProject.pdfTitle}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="cursor-pointer rounded-full bg-gradient-to-r from-[#0A1B36] to-[#16386B] px-6 py-2.5 text-xs font-semibold text-white transition hover:brightness-110 active:scale-[0.98]"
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
