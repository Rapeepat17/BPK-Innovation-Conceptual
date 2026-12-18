import type { PdcaStep } from "./pdcaData";

interface PdcaStepListProps {
  steps: PdcaStep[];
  activeStepIndex: number;
  onSelectStep: (index: number) => void;
}

export default function PdcaStepList({
  steps,
  activeStepIndex,
  onSelectStep,
}: PdcaStepListProps) {
  const progressPercent =
    steps.length > 1 ? (activeStepIndex / (steps.length - 1)) * 100 : 0;

  return (
    <div
      className="relative flex flex-col justify-between gap-2.5 py-1 lg:col-span-5"
      role="tablist"
      aria-label="ขั้นตอนการดำเนินงาน PDCA"
    >
      {/* Continuous Vertical Timeline Track */}
      <div
        className="pointer-events-none absolute top-11 bottom-11 left-[39px] w-[2px] rounded-full bg-slate-200/80"
        aria-hidden="true"
      >
        <div
          className="w-full rounded-full bg-gradient-to-b from-[#059669] to-[#C5A46D] transition-all duration-400 ease-out"
          style={{ height: `${progressPercent}%` }}
        />
      </div>

      {steps.map((step, index) => {
        const isActive = index === activeStepIndex;
        const isPassed = index < activeStepIndex;

        return (
          <button
            key={step.badge}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectStep(index)}
            className={`group relative flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl px-4 py-4 text-left transition-all duration-250 focus-visible:ring-2 focus-visible:ring-[#C5A46D]/50 focus-visible:outline-none active:scale-[0.995] ${
              isActive
                ? "bg-white shadow-[0_14px_34px_-14px_rgba(10,27,54,0.18)] ring-1 ring-[#142B49]/10"
                : "bg-transparent hover:bg-white/75 hover:shadow-[0_6px_18px_-10px_rgba(10,27,54,0.1)]"
            }`}
          >
            {/* Refined Gold-to-Navy Active Accent Bar */}
            {isActive && (
              <span
                aria-hidden="true"
                className="absolute top-3.5 bottom-3.5 left-0 w-[3px] rounded-r-full bg-gradient-to-b from-[#C5A46D] to-[#142B49]"
              />
            )}

            <div className="flex min-w-0 items-center gap-4">
              {/* Step Circle / Emblem */}
              <span
                className={`relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all duration-250 ${
                  isActive
                    ? "bg-[#142B49] text-white shadow-md shadow-[#142B49]/25 ring-4 ring-[#C5A46D]/20"
                    : isPassed
                    ? "bg-[#059669] text-white shadow-sm shadow-emerald-600/20 ring-4 ring-emerald-50"
                    : "border border-slate-200 bg-white text-[#64748B] group-hover:border-[#142B49]/25 group-hover:text-[#142B49]"
                }`}
              >
                {isPassed ? (
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  step.number
                )}
              </span>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p
                    className={`text-[11px] font-bold tracking-wider uppercase transition-colors ${
                      isActive
                        ? "text-[#C62845]"
                        : isPassed
                        ? "text-[#059669]"
                        : "text-[#64748B]"
                    }`}
                  >
                    {step.badge}
                  </p>
                  {isPassed && (
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-[#059669]">
                      ผ่านแล้ว
                    </span>
                  )}
                  {isActive && (
                    <span className="rounded-full bg-[#FCECEF] px-2 py-0.5 text-[10px] font-semibold text-[#C62845]">
                      กำลังดู
                    </span>
                  )}
                </div>
                <p
                  className={`mt-0.5 truncate text-[15px] font-bold transition-colors ${
                    isActive
                      ? "text-[#1B2D40]"
                      : isPassed
                      ? "text-[#1B2D40]/90"
                      : "text-[#64748B] group-hover:text-[#1B2D40]"
                  }`}
                >
                  {step.title}
                </p>
              </div>
            </div>

            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-200 ${
                isActive
                  ? "bg-[#F5F6F8] text-[#142B49]"
                  : "text-slate-300 group-hover:translate-x-0.5 group-hover:text-[#64748B]"
              }`}
              aria-hidden="true"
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
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </span>
          </button>
        );
      })}
    </div>
  );
}
