import { useState } from "react";
import type { AdminProjectDetail } from "../../../../types/adminProject";
import {
  formatThaiDateTime,
  getNextActionMessage,
  getProjectTypeBadgeClass,
  isCycleClosed,
  resolveCurrentStepNumber,
} from "../../../../utils/projectHelpers";
import {
  canCloseAdminProject,
  getAdminStageBadgeStyle,
  resolveAdminProjectStatus,
} from "../../../../utils/adminProjectHelpers";
import ProjectDetailTabs from "../../../user/projects/components/ProjectDetailTabs";
import ProjectMembersTable from "../../../user/projects/components/ProjectMembersTable";
import ProjectStepper from "../../../user/projects/components/ProjectStepper";
import WorkingTeamListCard from "../../../user/projects/components/WorkingTeamListCard";
import AdminReviewProgressCard from "./AdminReviewProgressCard";
import ChangeOwnerModal from "./ChangeOwnerModal";

interface AdminProjectDetailContentProps {
  project: AdminProjectDetail;
  onProjectUpdated: (updated: AdminProjectDetail) => void;
  showNextStepCard?: boolean;
}

export default function AdminProjectDetailContent({
  project,
  onProjectUpdated,
  showNextStepCard = true,
}: AdminProjectDetailContentProps) {
  const [isChangeOwnerOpen, setIsChangeOwnerOpen] = useState(false);

  const cycle = project.latestCycle;
  const statusInfo = resolveAdminProjectStatus(cycle);
  const currentStep = resolveCurrentStepNumber(cycle);
  const submittedAt =
    cycle?.startedAt ?? cycle?.createdAt ?? project.createdAt;
  const updatedAt = cycle?.updatedAt ?? project.updatedAt;
  const workingTeams = cycle?.workingTeams ?? [];
  const canClose = canCloseAdminProject(cycle);

  return (
    <>
      {showNextStepCard && (
        <div className="rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-2xs">
          <p className="text-xs font-semibold text-[#C62845]">
            สถานะและการดำเนินการขั้นถัดไป
          </p>
          <p className="mt-1 text-sm text-slate-700">
            {getNextActionMessage(cycle)}
          </p>
          {canClose && (
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
              โครงการนี้ประเมินผลครบถ้วนแล้ว พร้อมให้ Admin ตรวจสอบและปิดโครงการ
            </p>
          )}
          <AdminReviewProgressCard project={project} />
        </div>
      )}

      <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg border border-[#C62845]/25 bg-[#FCECEF] px-2.5 py-0.5 text-xs font-bold text-[#C62845]">
              {project.projectCode}
            </span>
            <span
              className={`rounded-lg border px-2.5 py-0.5 text-xs font-semibold ${getProjectTypeBadgeClass(
                project.projectType.projectTypeId,
                project.projectType.typeName
              )}`}
            >
              {project.projectType.typeName}
            </span>
            {isCycleClosed(cycle)
              ? (() => {
                  const studyRound = cycle?.reviewRounds.find(
                    (r) => r.reviewStage === "STUDY"
                  );
                  const scored =
                    studyRound?.reviews.filter((r) => r.totalScore != null) ??
                    [];
                  const avgScore =
                    cycle?.approvedReviewRound?.averageTotalScore ??
                    studyRound?.averageTotalScore ??
                    (scored.length > 0
                      ? scored.reduce(
                          (sum, r) => sum + (r.totalScore ?? 0),
                          0
                        ) / scored.length
                      : null);
                  if (avgScore == null) return null;
                  const maxScore =
                    cycle?.approvedReviewRound?.maxTotalScore ??
                    studyRound?.maxTotalScore ??
                    100;
                  return (
                    <span className="rounded-lg bg-[#142B49] px-2.5 py-0.5 text-xs font-bold text-white tabular-nums">
                      คะแนน {Number(avgScore.toFixed(1))}/{maxScore}
                    </span>
                  );
                })()
              : cycle?.currentStage && (
                  <span
                    className={`rounded-lg border px-2.5 py-0.5 text-xs font-semibold ${getAdminStageBadgeStyle(cycle.currentStage)}`}
                  >
                    {cycle.currentStage}
                  </span>
                )}
          </div>

          <div className="flex flex-col items-start gap-1 sm:items-end">
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-0.5 text-xs font-semibold ${statusInfo.className}`}
            >
              <svg
                className="h-3.5 w-3.5 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              {statusInfo.label}
            </span>
            <span className="text-[11px] text-slate-400">
              อัปเดตล่าสุด {formatThaiDateTime(updatedAt)}
            </span>
          </div>
        </div>

        <h2 className="text-xl font-bold leading-snug text-slate-900 sm:text-2xl">
          {project.projectName}
        </h2>

        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-4 sm:p-5">
          <ProjectStepper currentStep={currentStep} submittedAt={submittedAt} />
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200/80 bg-slate-50/40 px-4 py-3.5 sm:flex-row sm:items-center">
          <div>
            <p className="text-[11px] font-semibold text-slate-400">
              ผู้ดำเนินโครงการ
            </p>
            <p className="mt-0.5 text-sm font-bold text-slate-900">
              {project.owner.fullName}{" "}
              <span className="font-normal text-slate-500">
                · {project.department.departmentName}
              </span>
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
            <div className="flex flex-col gap-1 text-xs text-slate-600 sm:items-end">
              <span className="inline-flex items-center gap-1.5">
                <svg
                  className="h-3.5 w-3.5 text-slate-400"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                {project.contactPhone || project.owner.phone || "-"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <svg
                  className="h-3.5 w-3.5 text-slate-400"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="20" height="16" x="2" y="4" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
                {project.owner.email}
              </span>
            </div>

            {!isCycleClosed(project.latestCycle) && (
              <button
                type="button"
                onClick={() => setIsChangeOwnerOpen(true)}
                className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 hover:text-slate-900 sm:border-l"
              >
                <svg
                  className="h-3.5 w-3.5 text-slate-500"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                  <path d="m15 5 4 4" />
                </svg>
                เปลี่ยนผู้ดำเนินโครงการ
              </button>
            )}
          </div>
        </div>

        <WorkingTeamListCard
          workingTeams={workingTeams}
          title={`Working Team ผู้ตรวจโครงการ (${workingTeams.length} คน)`}
          emptyText="ยังไม่ได้มอบหมาย Working Team สำหรับโครงการนี้"
        />

        <ProjectMembersTable members={project.members} />
      </section>

      <ProjectDetailTabs project={project} variant="admin" />

      {isChangeOwnerOpen && (
        <ChangeOwnerModal
          project={project}
          onClose={() => setIsChangeOwnerOpen(false)}
          onSuccess={(updated) => {
            onProjectUpdated(updated);
            setIsChangeOwnerOpen(false);
          }}
        />
      )}
    </>
  );
}
