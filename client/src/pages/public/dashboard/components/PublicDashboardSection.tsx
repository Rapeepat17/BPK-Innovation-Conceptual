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
    async (fiscalYear?: number, asRefresh = false) => {
      if (asRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setErrorMessage(null);

      try {
        const result = await fetchPublicDashboard(fiscalYear);
        setData(result);
        setSelectedFiscalYear((prev) => prev ?? result.selectedFiscalYear);
      } catch (error) {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "ไม่สามารถโหลดข้อมูลแดชบอร์ดได้"
        );
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    void loadDashboard(selectedFiscalYear);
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
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasEnteredView]);

  return (
    <section
      ref={sectionRef}
      id="dashboard"
      className="scroll-mt-20 border-t border-slate-200/70 bg-[#f4f7fb] py-12 text-slate-900 sm:py-16"
    >
      <DashboardAnimationProvider isVisible={hasEnteredView}>
        <div className="mx-auto max-w-7xl space-y-6 px-6">
        {isLoading && !data ? (
          <>
            <div className="h-16 animate-pulse rounded-2xl bg-white/80" />
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-28 animate-pulse rounded-2xl bg-white/80"
                />
              ))}
            </div>
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="h-96 animate-pulse rounded-3xl bg-white/80 lg:col-span-7" />
              <div className="h-96 animate-pulse rounded-3xl bg-white/80 lg:col-span-5" />
            </div>
          </>
        ) : errorMessage && !data ? (
          <div className="mx-auto max-w-xl rounded-3xl border border-red-200 bg-white p-8 text-center shadow-xs">
            <p className="text-base font-bold text-slate-900">
              ไม่สามารถโหลดข้อมูลแดชบอร์ดได้
            </p>
            <p className="mt-1.5 text-xs text-red-600">{errorMessage}</p>
            <button
              type="button"
              onClick={() => void loadDashboard(selectedFiscalYear)}
              className="mt-5 cursor-pointer rounded-xl bg-[#071c3a] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#12396b]"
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
              <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800">
                ไม่สามารถอัปเดตข้อมูลล่าสุดได้: {errorMessage}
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
              <DepartmentBreakdownCard departments={data.departmentBreakdown} />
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
