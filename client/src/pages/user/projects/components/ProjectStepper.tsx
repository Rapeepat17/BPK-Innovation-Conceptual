import { formatThaiDateTime } from "../../../../utils/projectHelpers";

interface ProjectStepperProps {
  currentStep: number;
  submittedAt: string | null | undefined;
  step5Label?: string;
}

export default function ProjectStepper({
  currentStep,
  submittedAt,
  step5Label = "5. ประเมินผลงาน (STUDY)",
}: ProjectStepperProps) {
  const steps = [
    {
      step: 1,
      title: "1. ส่งแผนงาน",
      actor: "User",
      subtitle: submittedAt ? formatThaiDateTime(submittedAt) : undefined,
    },
    { step: 2, title: "2. ตรวจสอบเอกสาร", actor: "Admin" },
    { step: 3, title: "3. พิจารณาแผนงาน", actor: "Working Team" },
    {
      step: 4,
      title: "4. ดำเนินงานและส่งผลงานฉบับเต็ม",
      actor: "User",
    },
    { step: 5, title: step5Label, actor: "Working Team" },
    {
      step: 6,
      title: "6. ตรวจสอบความครบถ้วนและปิดโครงการ (CLOSED)",
      actor: "Admin",
    },
    { step: 7, title: "7. ปิด Cycle", actor: "Admin" },
  ];

  return (
    <div className="overflow-x-auto">
      <div className="grid min-w-[760px] grid-cols-7 gap-2 pt-1">
        {steps.map((item, idx) => {
          const isCompleted = item.step < currentStep;
          const isActive = item.step === currentStep;

          return (
            <div
              key={item.step}
              className="relative flex flex-col items-center text-center"
            >
              {idx < steps.length - 1 && (
                <div
                  aria-hidden="true"
                  className={`absolute top-5 left-1/2 h-0.5 w-full ${
                    isCompleted ? "bg-emerald-500" : "bg-slate-200"
                  }`}
                />
              )}

              <div
                className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 text-xs font-bold transition ${
                  isActive
                    ? "border-emerald-600 bg-emerald-600 text-white ring-4 ring-emerald-100"
                    : isCompleted
                      ? "border-emerald-500 bg-emerald-50 text-emerald-600"
                      : "border-slate-200 bg-white text-slate-400"
                }`}
              >
                {isCompleted ? (
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                ) : isActive ? (
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <path d="m9 15 2 2 4-4" />
                  </svg>
                ) : (
                  <span>{item.step}</span>
                )}
              </div>

              <p
                className={`mt-2.5 px-1 text-[11px] font-bold leading-tight ${
                  isActive || isCompleted ? "text-slate-900" : "text-slate-500"
                }`}
              >
                {item.title}
              </p>

              <span
                className={`mt-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                  isActive
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {item.actor}
              </span>

              <p
                className={`mt-1 text-[10px] font-medium ${
                  isActive ? "text-emerald-700" : "text-slate-400"
                }`}
              >
                {item.subtitle
                  ? item.subtitle
                  : isCompleted
                    ? "เสร็จสิ้น"
                    : isActive
                      ? "กำลังดำเนินการ"
                      : "รอดำเนินการ"}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
