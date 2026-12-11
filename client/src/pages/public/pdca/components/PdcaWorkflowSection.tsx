import { useEffect, useState } from "react";
import { PDCA_STEPS } from "./pdcaData";
import PdcaHeader from "./PdcaHeader";
import PdcaStepDetail from "./PdcaStepDetail";
import PdcaStepList from "./PdcaStepList";

const AUTO_STEP_INTERVAL_MS = 5000;

export default function PdcaWorkflowSection() {
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const handlePrevStep = () => {
    setActiveStepIndex((prev) =>
      prev === 0 ? PDCA_STEPS.length - 1 : prev - 1
    );
  };

  const handleNextStep = () => {
    setActiveStepIndex((prev) =>
      prev === PDCA_STEPS.length - 1 ? 0 : prev + 1
    );
  };

  useEffect(() => {
    if (isPaused) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveStepIndex((prev) =>
        prev === PDCA_STEPS.length - 1 ? 0 : prev + 1
      );
    }, AUTO_STEP_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [activeStepIndex, isPaused]);

  return (
    <section
      id="pdca"
      className="scroll-mt-20 border-b border-slate-200/70 bg-white py-16 sm:py-20"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="mx-auto max-w-7xl px-6">
        <PdcaHeader />

        <div className="mt-10 grid items-stretch gap-8 lg:grid-cols-12">
          <PdcaStepList
            steps={PDCA_STEPS}
            activeStepIndex={activeStepIndex}
            onSelectStep={setActiveStepIndex}
          />
          <PdcaStepDetail
            steps={PDCA_STEPS}
            activeStepIndex={activeStepIndex}
            onSelectStep={setActiveStepIndex}
            onPrev={handlePrevStep}
            onNext={handleNextStep}
          />
        </div>
      </div>
    </section>
  );
}
