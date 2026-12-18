import { useEffect, useState } from "react";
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
  const [activeItemIndex, setActiveItemIndex] = useState(0);

  useEffect(() => {
    setActiveItemIndex(0);
  }, [activeStepIndex]);

  return (
    <div
      role="tabpanel"
      className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#DCE7F5] bg-gradient-to-br from-[#F7FAFF] via-[#F2F7FE] to-[#EBF3FD] shadow-[0_18px_45px_-22px_rgba(20,43,73,0.16)] lg:col-span-7"
    >
      <div className="relative z-10 flex flex-1 flex-col justify-between p-6 sm:p-8 lg:p-9">
        <div key={currentStep.badge} className="animate-pdca-enter">
          {/* Header Meta */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center rounded-full border border-[#F3D5DC] bg-white px-4 py-1 text-[11px] font-bold tracking-wider text-[#D6294B] uppercase shadow-2xs">
              {currentStep.badge}
            </span>

            <span className="text-xs font-semibold text-[#64748B] tabular-nums">
              ขั้นตอนที่ {activeStepIndex + 1} จาก {steps.length}
            </span>
          </div>

          {/* Step Title */}
          <h3 className="mt-4 text-2xl font-extrabold tracking-tight text-[#142B49] sm:text-[28px]">
            {currentStep.title}
          </h3>

          {/* 2-Column Sub-Step Cards */}
          <div className="mt-6 grid gap-3.5 sm:grid-cols-2">
            {currentStep.items.map((item, idx) => {
              const isItemActive = idx === activeItemIndex;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setActiveItemIndex(idx)}
                  className={`flex cursor-pointer items-center gap-3.5 rounded-2xl border px-4 py-4 text-left transition-all duration-200 focus-visible:ring-2 focus-visible:ring-[#142B49]/30 focus-visible:outline-none ${
                    isItemActive
                      ? "border-[#94B0D6] bg-gradient-to-br from-white to-[#EDF4FD] shadow-[0_10px_24px_-14px_rgba(20,43,73,0.22)]"
                      : "border-white/90 bg-white shadow-xs hover:border-[#CBD5E1] hover:bg-[#FAFCFF]"
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold tabular-nums transition-colors ${
                      isItemActive
                        ? "bg-[#D6294B] text-white shadow-xs shadow-[#D6294B]/30"
                        : "bg-[#EFF4FA] text-[#475569]"
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span
                    className={`text-sm font-semibold leading-snug ${
                      isItemActive ? "text-[#142B49]" : "text-[#334155]"
                    }`}
                  >
                    {item}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Controls */}
        <div className="mt-8 flex items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-2">
            {steps.map((step, idx) => {
              const isCurrent = idx === activeStepIndex;
              return (
                <button
                  key={step.badge}
                  type="button"
                  aria-label={`ไปยัง ${step.badge}`}
                  onClick={() => onSelectStep(idx)}
                  className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 focus-visible:ring-2 focus-visible:ring-[#142B49]/40 focus-visible:outline-none ${
                    isCurrent
                      ? "w-7 bg-[#142B49]"
                      : "w-1.5 bg-[#CBD5E1] hover:bg-[#94A3B8]"
                  }`}
                />
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPrev}
              aria-label="ขั้นตอนก่อนหน้า"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#475569] shadow-2xs transition hover:border-[#142B49]/30 hover:text-[#142B49] focus-visible:ring-2 focus-visible:ring-[#142B49]/30 focus-visible:outline-none active:scale-95"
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
              onClick={onNext}
              aria-label="ขั้นตอนถัดไป"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#475569] shadow-2xs transition hover:border-[#142B49]/30 hover:text-[#142B49] focus-visible:ring-2 focus-visible:ring-[#142B49]/30 focus-visible:outline-none active:scale-95"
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
    </div>
  );
}
