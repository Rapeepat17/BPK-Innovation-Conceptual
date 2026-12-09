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
    <div className="space-y-3 lg:col-span-5">
      {steps.map((step, index) => {
        const isActive = index === activeStepIndex;
        return (
          <button
            key={step.badge}
            type="button"
            onClick={() => onSelectStep(index)}
            className={`flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border px-4 py-3.5 text-left transition ${
              isActive
                ? "border-slate-700 bg-sky-50/70 shadow-xs"
                : "border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50/60"
            }`}
          >
            <div className="flex items-center gap-4">
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold transition ${
                  isActive
                    ? "bg-red-600 text-white shadow-xs"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {step.number}
              </span>
              <div>
                <p
                  className={`text-[11px] font-bold tracking-wider ${
                    isActive ? "text-red-600" : "text-slate-400"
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
              className={`h-4 w-4 shrink-0 transition ${
                isActive ? "text-slate-800" : "text-slate-300"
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
