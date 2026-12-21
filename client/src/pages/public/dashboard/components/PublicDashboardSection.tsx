import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "../../../../hooks/useAuth";
import { fetchPublicDashboard } from "../../../../services/publicDashboardService";
import { getDashboardPathByRole } from "../../../../utils/roleRoutes";
import ClosureGaugeCard from "./ClosureGaugeCard";
import ContestLevelCard from "./ContestLevelCard";
import DashboardHeader from "./DashboardHeader";
import DashboardKpiGrid from "./DashboardKpiGrid";
import DepartmentBreakdownCard from "./DepartmentBreakdownCard";
import PdcaTrendCard from "./PdcaTrendCard";
import ProjectTypeBreakdownCard from "./ProjectTypeBreakdownCard";
import SubmissionBannerCard from "./SubmissionBannerCard";
import type { PublicDashboardData } from "./dashboardTypes";
import { DashboardAnimationProvider } from "./useCountUp";

export default function PublicDashboardSection() {
  const { isAuthenticated, user } = useAuth();
  const [selectedFiscalYear, setSelectedFiscalYear] = useState<
    number | undefined
  >(undefined);
  const [data, setData] = useState<PublicDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hasEnteredView, setHasEnteredView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  const authTarget =
    isAuthenticated && user ? getDashboardPathByRole(user.role) : "/login";

  const loadDashboard = useCallback(
    async (fiscalYear?: number, asRefresh = false, signal?: AbortSignal) => {
      if (asRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setErrorMessage(null);

      try {
        const result = await fetchPublicDashboard(fiscalYear, signal);
        if (signal?.aborted) return;
        setData(result);
      } catch (error) {
        if (
          signal?.aborted ||
          (error instanceof DOMException && error.name === "AbortError")
        ) {
          return;
        }
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "ไม่สามารถโหลดข้อมูลแดชบอร์ดได้"
        );
      } finally {
        if (!signal?.aborted) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadDashboard(selectedFiscalYear, false, controller.signal);
    return () => controller.abort();
  }, [loadDashboard, selectedFiscalYear]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || hasEnteredView) return;

    if (typeof IntersectionObserver === "undefined") {
      setHasEnteredView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEnteredView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasEnteredView]);

  return (
    <section
      ref={sectionRef}
      id="dashboard"
      className="scroll-mt-20 border-t border-[#142B49]/[0.06] bg-gradient-to-b from-[#F5F6F8] via-[#F5F6F8] to-[#F5F6F8] py-16 text-[#1B2D40] sm:py-20"
    >
      <DashboardAnimationProvider isVisible={hasEnteredView}>
        <div className="mx-auto max-w-7xl space-y-7 px-4 sm:px-6">
          {isLoading && !data ? (
            <>
              <div className="h-20 animate-pulse rounded-3xl bg-white/80 shadow-xs" />
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {[1, 2, 3, 4].map((item) => (
                  <div
                    key={item}
                    className="h-36 animate-pulse rounded-3xl bg-white/80 shadow-xs"
                  />
                ))}
              </div>
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="h-96 animate-pulse rounded-3xl bg-white/80 shadow-xs lg:col-span-7" />
                <div className="h-96 animate-pulse rounded-3xl bg-white/80 shadow-xs lg:col-span-5" />
              </div>
            </>
          ) : errorMessage && !data ? (
            <div className="bpk-card mx-auto max-w-xl p-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-[#C62845]">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" x2="12" y1="8" y2="12" />
                  <line x1="12" x2="12.01" y1="16" y2="16" />
                </svg>
              </div>
              <p className="mt-4 text-base font-bold text-[#1B2D40]">
                ไม่สามารถโหลดข้อมูลแดชบอร์ดได้
              </p>
              <p className="mt-1.5 text-sm text-[#C62845]">{errorMessage}</p>
              <button
                type="button"
                onClick={() => void loadDashboard(selectedFiscalYear)}
                className="mt-6 cursor-pointer rounded-full bg-[#142B49] hover:bg-[#1D3B60] px-6 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-110 active:scale-[0.98]"
              >
                ลองใหม่อีกครั้ง
              </button>
            </div>
          ) : data ? (
            <>
              <DashboardHeader
                selectedFiscalYear={data.selectedFiscalYear}
                availableFiscalYears={data.availableFiscalYears}
                onChangeFiscalYear={setSelectedFiscalYear}
                onRefresh={() =>
                  void loadDashboard(data.selectedFiscalYear, true)
                }
                isRefreshing={isRefreshing}
              />

              {errorMessage && (
                <div className="flex items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-xs font-medium text-amber-900">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-[#D97706]" />
                  <span>ไม่สามารถอัปเดตข้อมูลล่าสุดได้: {errorMessage}</span>
                </div>
              )}

              <DashboardKpiGrid summary={data.summary} yoy={data.yoy} />

              <div className="grid items-stretch gap-6 lg:grid-cols-12">
                <PdcaTrendCard
                  summary={data.summary}
                  stageBreakdown={data.stageBreakdown}
                  monthlyTrend={data.monthlyTrend}
                />

                <div className="flex flex-col gap-6 lg:col-span-5">
                  <SubmissionBannerCard authTarget={authTarget} />
                  <ClosureGaugeCard summary={data.summary} />
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <DepartmentBreakdownCard
                  departments={data.departmentBreakdown}
                />
                <ProjectTypeBreakdownCard
                  projectTypes={data.projectTypeBreakdown}
                />
              </div>

              <ContestLevelCard contestSummary={data.contestSummary} />
            </>
          ) : null}
        </div>
      </DashboardAnimationProvider>
    </section>
  );
}
