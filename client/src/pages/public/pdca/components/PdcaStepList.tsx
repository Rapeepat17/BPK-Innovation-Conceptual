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
  return (
    <div
      className="flex flex-col justify-between gap-3.5 lg:col-span-5"
      role="tablist"
      aria-label="ขั้นตอนการดำเนินงาน PDCA"
    >
      {steps.map((step, index) => {
        const isActive = index === activeStepIndex;

        return (
          <button
            key={step.badge}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectStep(index)}
            className={`group flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border px-4 py-4 text-left transition-all duration-200 focus-visible:ring-2 focus-visible:ring-[#142B49]/30 focus-visible:outline-none active:scale-[0.995] ${
              isActive
                ? "border-[#8FAAD0] bg-[#F3F8FE] shadow-[0_10px_26px_-14px_rgba(20,43,73,0.22)]"
                : "border-[#E2E8F0] bg-white shadow-2xs hover:border-[#CBD5E1] hover:bg-[#F8FAFC]"
            }`}
          >
            <div className="flex min-w-0 items-center gap-4">
              {/* Step Rounded-Square Badge */}
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold tabular-nums transition-all duration-200 ${
                  isActive
                    ? "bg-[#D6294B] text-white shadow-sm shadow-[#D6294B]/30"
                    : "bg-[#EFF4FA] text-[#475569] group-hover:bg-[#E2ECF7] group-hover:text-[#142B49]"
                }`}
              >
                {step.number}
              </span>

              <div className="min-w-0">
                <p
                  className={`text-[11px] font-bold tracking-wider uppercase transition-colors ${
                    isActive ? "text-[#D6294B]" : "text-[#94A3B8]"
                  }`}
                >
                  {step.badge}
                </p>
                <p className="mt-0.5 truncate text-[15px] font-bold text-[#142B49]">
                  {step.title}
                </p>
              </div>
            </div>

            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center transition-all duration-200 ${
                isActive
                  ? "text-[#142B49]"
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
