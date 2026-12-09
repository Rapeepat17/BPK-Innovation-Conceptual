import type { PdcaStep } from "./pdcaData";

interface PdcaStepDetailProps {
  steps: PdcaStep[];
  activeStepIndex: number;
  onSelectStep: (index: number) => void;
  onPrev: () => void;
  onNext: () => void;
}

export default function PdcaStepDetail({
  steps,
  activeStepIndex,
  onSelectStep,
  onPrev,
  onNext,
}: PdcaStepDetailProps) {
  const currentStep = steps[activeStepIndex];

  return (
    <div className="flex min-h-[340px] flex-col justify-between rounded-2xl border border-blue-100 bg-gradient-to-br from-white via-sky-50/60 to-blue-100/60 p-6 shadow-sm sm:p-8 lg:col-span-7">
      <div>
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex rounded-full border border-red-100 bg-white px-3.5 py-1 text-[11px] font-bold tracking-wider text-red-600 shadow-2xs">
            {currentStep.badge}
          </span>
          <span className="text-xs font-medium text-slate-400">
            ขั้นตอนที่ {activeStepIndex + 1} จาก {steps.length}
          </span>
        </div>

        <h3 className="mt-5 text-2xl font-bold tracking-tight text-slate-900 sm:text-[26px]">
          {currentStep.title}
        </h3>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {currentStep.items.map((item, idx) => (
            <div
              key={item}
              className="flex items-center gap-3 rounded-xl border border-white/90 bg-white/95 px-4 py-3.5 shadow-2xs"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-500">
                {idx + 1}
              </span>
              <span className="text-sm font-medium text-slate-700">{item}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between pt-2">
        <div className="flex items-center gap-2">
          {steps.map((step, idx) => {
            const isCurrent = idx === activeStepIndex;
            const isCompleted = idx < activeStepIndex;
            return (
              <button
                key={step.badge}
                type="button"
                aria-label={`ไปยัง ${step.badge}`}
                onClick={() => onSelectStep(idx)}
                className={`h-1.5 cursor-pointer rounded-full transition-all ${
                  isCurrent
                    ? "w-6 bg-slate-900"
                    : isCompleted
                    ? "w-2.5 bg-emerald-500"
                    : "w-1.5 bg-slate-300 hover:bg-slate-400"
                }`}
              />
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="ขั้นตอนก่อนหน้า"
            onClick={onPrev}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-2xs transition hover:bg-slate-50 hover:text-slate-900"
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
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="ขั้นตอนถัดไป"
            onClick={onNext}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-2xs transition hover:bg-slate-50 hover:text-slate-900"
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
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
