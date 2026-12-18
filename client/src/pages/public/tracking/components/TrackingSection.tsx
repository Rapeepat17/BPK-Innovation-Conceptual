import { useEffect, useState } from "react";
import { searchPublicTracking } from "../../../../services/publicDashboardService";
import { type TrackingProject } from "./trackingData";
import TrackingEmptyState from "./TrackingEmptyState";
import TrackingHeroSearch from "./TrackingHeroSearch";
import TrackingResultCard from "./TrackingResultCard";

export default function TrackingSection() {
  const [query, setQuery] = useState("");
  const [queryMatches, setQueryMatches] = useState<TrackingProject[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] =
    useState<TrackingProject | null>(null);

  const trimmedQuery = query.trim();
  const hasQuery = trimmedQuery.length > 0;

  useEffect(() => {
    if (!trimmedQuery) {
      setQueryMatches([]);
      setIsLoading(false);
      setErrorMessage(null);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setErrorMessage(null);

    const timer = window.setTimeout(() => {
      searchPublicTracking(trimmedQuery)
        .then((items) => {
          if (!cancelled) {
            setQueryMatches(items);
          }
        })
        .catch((err) => {
          if (!cancelled) {
            setQueryMatches([]);
            setErrorMessage(
              err instanceof Error
                ? err.message
                : "ไม่สามารถค้นหาข้อมูลโครงการได้"
            );
          }
        })
        .finally(() => {
          if (!cancelled) {
            setIsLoading(false);
          }
        });
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [trimmedQuery]);

  const handleChangeQuery = (value: string) => {
    setQuery(value);
  };

  return (
    <section
      id="tracking"
      className="scroll-mt-20 bg-[#F5F6F8] text-[#1B2D40]"
    >
      {/* Full-Width Dark Navy Search Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#101F40] via-[#142B49] to-[#1B3261] py-12 text-white sm:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#D6294B]/70 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #C7D1E0 1px, transparent 1px), linear-gradient(to bottom, #C7D1E0 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(214,41,75,0.18)_0%,transparent_70%)] blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(56,112,196,0.20)_0%,transparent_70%)] blur-2xl"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
          <TrackingHeroSearch
            query={query}
            onChangeQuery={handleChangeQuery}
            resultCount={queryMatches.length}
            isLoading={isLoading}
          />
        </div>
      </div>

      {/* Floating Result Cards directly on Pearl Gray background */}
      {hasQuery && (
        <div className="animate-pdca-enter mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2].map((item) => (
                <div
                  key={item}
                  className="h-28 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white"
                />
              ))}
            </div>
          ) : errorMessage ? (
            <div className="rounded-2xl border border-[#C62845]/25 bg-[#FCECEF] p-6 text-center">
              <p className="text-sm font-semibold text-[#C62845]">
                {errorMessage}
              </p>
            </div>
          ) : queryMatches.length === 0 ? (
            <TrackingEmptyState
              query={query}
              onReset={() => handleChangeQuery("")}
            />
          ) : (
            <div className="space-y-4">
              {queryMatches.map((project) => (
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

      {selectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#142B49]/55 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tracking-detail-title"
        >
          <div className="bpk-card animate-pdca-enter w-full max-w-lg p-6 sm:p-7">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span className="rounded-full border border-[#C5A46D]/35 bg-[#FCECEF] px-3 py-1 text-xs font-bold text-[#C62845]">
                  {selectedProject.projectCode}
                </span>
                <h3
                  id="tracking-detail-title"
                  className="mt-3 text-lg font-bold text-[#1B2D40]"
                >
                  {selectedProject.projectTitle}
                </h3>
                <p className="mt-1 text-xs text-[#64748B]">
                  {selectedProject.departmentName} •{" "}
                  {selectedProject.projectType}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="ปิดหน้าต่าง"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#64748B] transition hover:bg-slate-100 hover:text-[#1B2D40]"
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

            <div className="mt-4 space-y-3 text-sm text-[#64748B]">
              <div className="rounded-2xl bg-[#F5F6F8] p-4">
                <p className="text-xs font-semibold text-[#64748B]">
                  สรุปสาระสำคัญ
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#1B2D40]">
                  {selectedProject.summary}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-[#F5F6F8] p-3.5">
                  <p className="text-xs font-semibold text-[#64748B]">
                    สถานะปัจจุบัน
                  </p>
                  <p className="mt-1 text-xs font-bold text-[#1B2D40]">
                    {selectedProject.statusLabel}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#F5F6F8] p-3.5">
                  <p className="text-xs font-semibold text-[#64748B]">
                    อัปเดตล่าสุด
                  </p>
                  <p className="mt-1 truncate text-xs font-semibold text-[#274766]">
                    {selectedProject.updatedAt}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="cursor-pointer rounded-full bg-[#142B49] px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1D3B60] active:scale-[0.98]"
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
