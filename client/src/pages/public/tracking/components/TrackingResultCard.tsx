import { useState } from "react";
import { PDCA_STAGE_ORDER, type TrackingProject } from "./trackingData";

interface TrackingResultCardProps {
  project: TrackingProject;
  onInspect: (project: TrackingProject) => void;
}

const STATUS_BADGE_CLASSES: Record<
  TrackingProject["statusTone"],
  { pill: string; dot: string; accent: string }
> = {
  neutral: {
    pill: "border-slate-200 bg-slate-50 text-slate-700",
    dot: "bg-slate-400",
    accent: "border-l-slate-300",
  },
  info: {
    pill: "border-blue-200 bg-blue-50 text-blue-700",
    dot: "bg-blue-500",
    accent: "border-l-blue-600",
  },
  warning: {
    pill: "border-amber-200 bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
    accent: "border-l-amber-500",
  },
  success: {
    pill: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
    accent: "border-l-emerald-500",
  },
};

export default function TrackingResultCard({
  project,
  onInspect,
}: TrackingResultCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const activeStageIndex = PDCA_STAGE_ORDER.findIndex(
    (s) => s.key === project.currentStage
  );
  const badgeStyle = STATUS_BADGE_CLASSES[project.statusTone];

  return (
    <article
      className={`rounded-2xl border border-slate-200/90 border-l-4 ${badgeStyle.accent} bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md sm:px-6 sm:py-5`}
    >
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-bold tracking-wide text-red-600">
              {project.projectCode}
            </span>
            <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
              {project.typeCode}
            </span>
            <span className="text-xs font-medium text-slate-500">
              {project.departmentName}
            </span>
          </div>

          <h3 className="mt-2.5 text-base font-bold leading-snug text-slate-900 sm:text-[17px]">
            {project.projectTitle}
          </h3>

          <p className="mt-1.5 text-xs text-slate-500">
            ผู้รับผิดชอบหลัก:{" "}
            <span className="font-semibold text-slate-700">
              {project.ownerName}
            </span>{" "}
            <span className="mx-1 text-slate-300">•</span> อัปเดตล่าสุด{" "}
            {project.updatedAt}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium ${badgeStyle.pill}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${badgeStyle.dot}`} />
            <span>{project.statusLabel}</span>
          </span>

          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              isExpanded
                ? "border-[#0b1f3b] bg-[#0b1f3b] text-white shadow-xs"
                : "border-slate-300 bg-white text-slate-800 hover:border-slate-400 hover:bg-slate-50"
            }`}
          >
            <svg
              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                isExpanded ? "rotate-180" : ""
              }`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
            <span>{isExpanded ? "ซ่อนรายละเอียด" : "แสดงรายละเอียด"}</span>
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="animate-pdca-enter mt-5 space-y-4 border-t border-slate-100 pt-4">
          <p className="text-xs leading-relaxed text-slate-600">
            {project.summary}
          </p>

          {/* 4-Step PDCA Stepper */}
          <div className="rounded-xl border border-slate-100 bg-slate-50/90 p-4">
            <div className="grid grid-cols-4 gap-3">
              {PDCA_STAGE_ORDER.map((stage, idx) => {
                const isCompleted = idx < activeStageIndex;
                const isCurrent = idx === activeStageIndex;

                return (
                  <div key={stage.key} className="flex items-center gap-2">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                        isCurrent
                          ? "bg-red-600 text-white shadow-xs shadow-red-600/30"
                          : isCompleted
                          ? "bg-blue-600 text-white"
                          : "border border-slate-300 bg-white text-slate-400"
                      }`}
                    >
                      {isCompleted ? "✓" : idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-xs font-bold ${
                          isCurrent
                            ? "text-red-600"
                            : isCompleted
                            ? "text-blue-700"
                            : "text-slate-400"
                        }`}
                      >
                        {stage.label}
                      </p>
                      <div
                        className={`mt-1 h-1 rounded-full ${
                          isCurrent
                            ? "bg-red-600"
                            : isCompleted
                            ? "bg-blue-600"
                            : "bg-slate-200"
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <svg
                className="h-4 w-4 shrink-0 text-blue-600"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
                <line x1="16" x2="16" y1="2" y2="6" />
                <line x1="8" x2="8" y1="2" y2="6" />
                <line x1="3" x2="21" y1="10" y2="10" />
              </svg>
              <span>{project.appointmentText}</span>
            </div>

            <button
              type="button"
              onClick={() => onInspect(project)}
              className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50/60 hover:text-blue-700"
            >
              <svg
                className="h-4 w-4 text-red-500"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
              <span>เปิดเอกสาร PDF</span>
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
