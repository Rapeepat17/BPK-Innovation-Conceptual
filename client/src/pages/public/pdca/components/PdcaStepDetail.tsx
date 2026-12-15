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
    <div
      role="tabpanel"
      className="bpk-card relative flex flex-col justify-between overflow-hidden lg:col-span-7"
    >
      {/* Top Signature Navy-Gold-Sapphire Hairline */}
      <div className="bpk-gold-hairline h-[3px] w-full" aria-hidden="true" />

      {/* Subtle Ambient Corner Sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(197,155,67,0.10)_0%,rgba(255,255,255,0)_70%)]"
      />

      {/* Delicate Step Watermark */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-5 right-7 select-none text-[88px] leading-none font-extrabold tracking-tighter text-[#102A50]/[0.035]"
      >
        {currentStep.number}
      </span>

      <div className="relative z-10 flex flex-1 flex-col justify-between p-6 sm:p-8 lg:p-9">
        <div key={currentStep.badge} className="animate-pdca-enter">
          {/* Header Meta */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#C59B43]/30 bg-[#FBF6EC] px-3.5 py-1 text-xs font-bold tracking-wider text-[#8C691F] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C59B43]" />
              {currentStep.badge}
            </span>

            <span className="text-xs font-semibold text-[#5B6B82] tabular-nums">
              ขั้นตอนที่ {activeStepIndex + 1} จาก {steps.length}
            </span>
          </div>

          {/* Title & Executive Summary */}
          <h3 className="mt-4 text-2xl font-bold tracking-tight text-[#0F1C33] sm:text-[26px]">
            {currentStep.title}
          </h3>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#5B6B82] sm:text-[15px]">
            {currentStep.summary}
          </p>

          {/* Breathable Editorial Checklist (No nested boxes) */}
          <div className="mt-6">
            <p className="text-xs font-semibold tracking-wider text-[#5B6B82] uppercase">
              กิจกรรมภายในขั้นตอน
            </p>
            <ol className="mt-2.5 divide-y divide-slate-100">
              {currentStep.items.map((item, idx) => (
                <li
                  key={item}
                  className="flex items-center gap-3.5 py-3 first:pt-2 last:pb-1"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#102A50]/[0.06] text-xs font-bold text-[#102A50] tabular-nums">
                    {idx + 1}
                  </span>
                  <span className="text-sm font-medium text-[#0F1C33] sm:text-[15px]">
                    {item}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          {/* Refined Gate & Outcome Summary Tray */}
          <div className="mt-6 grid gap-4 rounded-2xl bg-[#F6F8FC] p-4 sm:grid-cols-2 sm:divide-x sm:divide-slate-200/80 sm:p-5">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FBF6EC] text-[#9E7829]">
                <svg
                  className="h-3.5 w-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#5B6B82]">
                  เงื่อนไขการดำเนินงาน
                </p>
                <p className="mt-0.5 text-xs leading-relaxed font-medium text-[#0F1C33]">
                  {currentStep.gateCondition}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 sm:pl-4">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[#059669]">
                <svg
                  className="h-3.5 w-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#059669]">
                  ผลลัพธ์ของขั้นตอน
                </p>
                <p className="mt-0.5 text-xs leading-relaxed font-medium text-[#0F1C33]">
                  {currentStep.outcome}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Controls */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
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
                  className={`h-2 cursor-pointer rounded-full transition-all duration-300 focus-visible:ring-2 focus-visible:ring-[#C59B43]/50 focus-visible:outline-none ${
                    isCurrent
                      ? "w-8 bg-gradient-to-r from-[#102A50] to-[#C59B43]"
                      : isCompleted
                      ? "w-2.5 bg-[#059669] hover:bg-emerald-700"
                      : "w-2 bg-slate-300 hover:bg-slate-400"
                  }`}
                />
              );
            })}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onPrev}
              aria-label="ขั้นตอนก่อนหน้า"
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-4 text-xs font-semibold text-[#0F1C33] transition hover:border-slate-300 hover:bg-[#F6F8FC] focus-visible:ring-2 focus-visible:ring-[#C59B43]/40 focus-visible:outline-none active:scale-[0.98]"
            >
              <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
              <span>ก่อนหน้า</span>
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="ขั้นตอนถัดไป"
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#0A1B36] to-[#16386B] px-5 text-xs font-semibold text-white shadow-sm shadow-[#0A1B36]/20 transition hover:brightness-110 focus-visible:ring-2 focus-visible:ring-[#C59B43]/50 focus-visible:outline-none active:scale-[0.98]"
            >
              <span>ถัดไป</span>
              <svg
                className="h-3.5 w-3.5 text-[#E2C275]"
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
    </div>
  );
}
