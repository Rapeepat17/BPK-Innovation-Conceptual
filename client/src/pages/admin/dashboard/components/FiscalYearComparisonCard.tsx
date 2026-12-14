import type { FiscalYearComparisonItem } from "../../../../services/adminDashboardService";

interface FiscalYearComparisonCardProps {
  items: FiscalYearComparisonItem[];
  selectedFiscalYear: number;
  onSelectFiscalYear: (fiscalYear: number) => void;
}

export default function FiscalYearComparisonCard({
  items,
  selectedFiscalYear,
  onSelectFiscalYear,
}: FiscalYearComparisonCardProps) {
  const maxTotal = Math.max(1, ...items.map((item) => item.totalProjects));

  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_6px_24px_-8px_rgba(15,23,42,0.06)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
          </span>
          <div>
            <h2 className="text-base font-bold tracking-tight text-slate-900">
              เปรียบเทียบจำนวนโครงการที่ส่งในแต่ละปีงบประมาณ
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              เปรียบเทียบยอดส่งทั้งหมดและโครงการที่ปิดแล้วรายปี
              (คลิกแท่งกราฟเพื่อเลือกดูปีนั้น)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#071c3a]" />
            ส่งทั้งหมด
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-emerald-600" />
            ปิดโครงการแล้ว
          </span>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
        {items.map((item) => {
          const isSelected = item.fiscalYear === selectedFiscalYear;
          const totalHeightPct =
            item.totalProjects > 0
              ? Math.max(18, Math.round((item.totalProjects / maxTotal) * 100))
              : 0;
          const closedHeightPct =
            item.closedCount > 0
              ? Math.max(16, Math.round((item.closedCount / maxTotal) * 100))
              : 0;

          return (
            <button
              key={item.fiscalYear}
              type="button"
              onClick={() => onSelectFiscalYear(item.fiscalYear)}
              className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-5 text-center transition ${
                isSelected
                  ? "border-slate-700 bg-slate-50/40 ring-1 ring-slate-300"
                  : "border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50/50"
              }`}
            >
              <div className="flex h-36 items-end justify-center gap-5 border-b border-slate-100 pb-3">
                <div className="flex h-full flex-col items-center justify-end gap-1.5">
                  <span className="text-xs font-bold text-slate-900">
                    {item.totalProjects}
                  </span>
                  <div
                    className={`w-8 rounded-t-lg transition-all duration-500 ${
                      item.totalProjects > 0 ? "bg-[#071c3a]" : "bg-slate-200"
                    }`}
                    style={{
                      height:
                        item.totalProjects > 0 ? `${totalHeightPct}%` : "6px",
                    }}
                  />
                </div>

                <div className="flex h-full flex-col items-center justify-end gap-1.5">
                  <span className="text-xs font-bold text-emerald-600">
                    {item.closedCount}
                  </span>
                  <div
                    className={`w-8 rounded-t-lg transition-all duration-500 ${
                      item.closedCount > 0
                        ? "bg-emerald-600"
                        : "bg-emerald-100"
                    }`}
                    style={{
                      height:
                        item.closedCount > 0 ? `${closedHeightPct}%` : "6px",
                    }}
                  />
                </div>
              </div>

              <div className="pt-3">
                <p className="text-xs font-bold text-slate-900">
                  ปีงบประมาณ {item.fiscalYear}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  ส่ง {item.totalProjects} โครงการ
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
