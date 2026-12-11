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
    <div className="relative flex flex-col justify-between gap-3 lg:col-span-5">
      {/* Continuous vertical timeline connector */}
      <div
        className="pointer-events-none absolute bottom-10 left-9 top-10 hidden w-px bg-slate-200/90 sm:block"
        aria-hidden="true"
      />

      {steps.map((step, index) => {
        const isActive = index === activeStepIndex;
        const isPassed = index < activeStepIndex;

        return (
          <button
            key={step.badge}
            type="button"
            onClick={() => onSelectStep(index)}
            className={`group relative flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border px-4 py-4 text-left transition-all duration-200 ${
              isActive
                ? "border-[#0b1f3b] bg-gradient-to-r from-sky-50/90 to-white shadow-md shadow-slate-900/5 ring-1 ring-[#0b1f3b]/10"
                : "border-slate-200/80 bg-white hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50/60 hover:shadow-xs"
            }`}
          >
            <div className="flex items-center gap-4">
              <span
                className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold transition-all duration-200 ${
                  isActive
                    ? "bg-red-600 text-white shadow-sm shadow-red-600/25"
                    : isPassed
                    ? "bg-blue-100 text-blue-700 ring-1 ring-blue-300"
                    : "bg-slate-100 text-slate-600 group-hover:bg-slate-200/70"
                }`}
              >
                {isPassed ? "✓" : step.number}
              </span>

              <div className="min-w-0">
                <p
                  className={`text-[11px] font-bold tracking-wider transition-colors ${
                    isActive
                      ? "text-red-600"
                      : isPassed
                      ? "text-blue-700"
                      : "text-slate-400"
                  }`}
                >
                  {step.badge}
                </p>
                <p className="mt-0.5 text-sm font-bold text-slate-900">
                  {step.title}
                </p>
              </div>
            </div>

            <svg
              className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                isActive
                  ? "translate-x-0.5 text-[#0b1f3b]"
                  : "text-slate-300 group-hover:translate-x-1 group-hover:text-slate-500"
              }`}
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
          </button>
        );
      })}
    </div>
  );
}
