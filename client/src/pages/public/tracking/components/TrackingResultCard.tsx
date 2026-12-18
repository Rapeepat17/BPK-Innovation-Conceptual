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
    pill: "border-slate-200 bg-slate-50 text-[#1B2D40]",
    dot: "bg-slate-400",
    accent: "border-l-slate-300",
  },
  info: {
    pill: "border-blue-200 bg-blue-50 text-[#274766]",
    dot: "bg-[#274766]",
    accent: "border-l-[#274766]",
  },
  warning: {
    pill: "border-amber-200 bg-amber-50 text-amber-700",
    dot: "bg-[#F59E0B]",
    accent: "border-l-[#F59E0B]",
  },
  success: {
    pill: "border-emerald-200 bg-emerald-50 text-[#059669]",
    dot: "bg-[#059669]",
    accent: "border-l-[#059669]",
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
      className={`rounded-2xl border border-slate-200 border-l-4 ${badgeStyle.accent} bg-white p-5 shadow-2xs transition-all duration-200 hover:border-slate-300 hover:shadow-md sm:px-6`}
    >
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg border border-[#C62845]/25 bg-[#FCECEF] px-2.5 py-0.5 text-xs font-bold tracking-wide text-[#C62845]">
              {project.projectCode}
            </span>
            <span className="rounded-lg border border-slate-200 bg-[#F5F6F8] px-2.5 py-0.5 text-xs font-semibold text-[#1B2D40]">
              {project.typeCode}
            </span>
            <span className="text-xs font-medium text-[#64748B]">
              {project.departmentName}
            </span>
          </div>

          <h3 className="mt-2.5 text-base font-bold leading-snug text-[#1B2D40] sm:text-[17px]">
            {project.projectTitle}
          </h3>

          <p className="mt-1.5 text-xs text-[#64748B]">
            ผู้รับผิดชอบหลัก:{" "}
            <span className="font-semibold text-[#1B2D40]">
              {project.ownerName}
            </span>{" "}
            <span className="mx-1 text-slate-300">•</span> อัปเดตล่าสุด{" "}
            {project.updatedAt}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${badgeStyle.pill}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${badgeStyle.dot}`} />
            <span>{project.statusLabel}</span>
          </span>

          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition active:scale-[0.98] ${
              isExpanded
                ? "border-[#142B49] bg-[#142B49] text-white shadow-2xs"
                : "border-slate-200 bg-white text-[#1B2D40] hover:border-slate-300 hover:bg-[#F5F6F8]"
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
          <p className="text-sm leading-relaxed text-[#64748B]">
            {project.summary}
          </p>

          {/* 4-Step PDCA Stepper */}
          <div className="rounded-xl border border-slate-200/70 bg-[#F5F6F8] p-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {PDCA_STAGE_ORDER.map((stage, idx) => {
                const isCompleted = idx < activeStageIndex;
                const isCurrent = idx === activeStageIndex;

                return (
                  <div key={stage.key} className="flex items-center gap-2">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        isCurrent
                          ? "bg-[#142B49] text-white shadow-2xs"
                          : isCompleted
                          ? "bg-[#059669] text-white"
                          : "border border-slate-300 bg-white text-[#64748B]"
                      }`}
                    >
                      {isCompleted ? "✓" : idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-xs font-bold ${
                          isCurrent
                            ? "text-[#142B49]"
                            : isCompleted
                            ? "text-[#059669]"
                            : "text-[#64748B]"
                        }`}
                      >
                        {stage.label}
                      </p>
                      <div
                        className={`mt-1 h-1.5 rounded-full ${
                          isCurrent
                            ? "bg-[#142B49]"
                            : isCompleted
                            ? "bg-[#059669]"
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
            <div className="flex items-center gap-2 text-xs font-medium text-[#64748B]">
              <svg
                className="h-4 w-4 shrink-0 text-[#274766]"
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
              className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#1B2D40] transition hover:border-[#274766]/40 hover:bg-blue-50/50 hover:text-[#274766] active:scale-[0.98]"
            >
              <svg
                className="h-4 w-4 text-[#C62845]"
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
