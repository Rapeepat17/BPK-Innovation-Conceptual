import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchMyProjectDetail } from "../../../services/userProjectService";
import type { MyProjectDetail } from "../../../types/userProject";
import {
  formatThaiDateTime,
  getNextActionMessage,
  getProjectTypeBadgeClass,
  getStatusBadgeInfo,
  isCycleClosed,
  resolveCurrentStepNumber,
} from "../../../utils/projectHelpers";
import ProjectDetailTabs from "./components/ProjectDetailTabs";
import ProjectMembersTable from "./components/ProjectMembersTable";
import ProjectStepper from "./components/ProjectStepper";
import ResubmitPlanActionCard from "./components/ResubmitPlanActionCard";
import SubmitDoActionCard from "./components/SubmitDoActionCard";
import UserReviewProgressCard from "./components/UserReviewProgressCard";
import WorkingTeamListCard from "./components/WorkingTeamListCard";

export default function UserProjectDetailPage() {
  const { projectId } = useParams<{ projectId: string }>();

  const [project, setProject] = useState<MyProjectDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 4000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const loadDetail = useCallback(async () => {
    if (!projectId) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchMyProjectDetail(projectId);
      setProject(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "ไม่สามารถโหลดรายละเอียดโครงการได้"
      );
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl space-y-5">
        <div className="h-5 w-52 animate-pulse rounded-md bg-slate-200/70" />
        <div className="h-20 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="mx-auto max-w-6xl space-y-5">
        <nav className="flex items-center gap-2 text-xs text-slate-500 sm:text-sm">
          <Link to="/user/dashboard" className="transition hover:text-slate-800">
            แดชบอร์ด
          </Link>
          <span className="text-slate-300">/</span>
          <Link to="/user/projects" className="transition hover:text-slate-800">
            โครงการ
          </Link>
          <span className="text-slate-300">/</span>
          <span className="font-medium text-slate-800">รายละเอียดโครงการ</span>
        </nav>

        <div className="rounded-2xl border border-[#C62845]/25 bg-[#FCECEF] p-8 text-center">
          <p className="text-sm font-semibold text-[#C62845]">
            {error || "ไม่พบข้อมูลโครงการ"}
          </p>
          <div className="mt-4 flex justify-center gap-3">
            <Link
              to="/user/projects"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              กลับหน้าโครงการ
            </Link>
            <button
              type="button"
              onClick={() => void loadDetail()}
              className="cursor-pointer rounded-xl bg-[#C62845] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#A91F39]"
            >
              ลองใหม่อีกครั้ง
            </button>
          </div>
        </div>
      </div>
    );
  }

  const statusBadge = getStatusBadgeInfo(project.latestCycle);
  const currentStep = resolveCurrentStepNumber(project.latestCycle);
  const submittedAt =
    project.latestCycle?.startedAt ??
    project.latestCycle?.createdAt ??
    project.createdAt;
  const updatedAt = project.latestCycle?.updatedAt ?? project.updatedAt;
  const workingTeams = project.latestCycle?.workingTeams ?? [];

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <nav className="flex items-center gap-2 text-xs text-slate-500 sm:text-sm">
        <Link to="/user/dashboard" className="transition hover:text-slate-800">
          แดชบอร์ด
        </Link>
        <span className="text-slate-300">/</span>
        <Link to="/user/projects" className="transition hover:text-slate-800">
          โครงการ
        </Link>
        <span className="text-slate-300">/</span>
        <span className="font-medium text-slate-800">รายละเอียดโครงการ</span>
      </nav>

      {feedback && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="cursor-pointer text-sm font-bold text-emerald-700"
          >
            ×
          </button>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-2xs">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold text-[#C62845]">
              สถานะและการดำเนินการขั้นถัดไป
            </p>
            <p className="mt-1 text-sm text-slate-700">
              {getNextActionMessage(project.latestCycle)}
            </p>
          </div>

          {isCycleClosed(project.latestCycle) && project.isOwner !== false && (
            <Link
              to={`/user/submit?continueProjectId=${project.projectId}`}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#142B49] px-4 py-2.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#10355B] active:scale-[0.98]"
            >
              <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
                <path d="M21 3v5h-5" />
              </svg>
              <span>ดำเนินการอีกครั้ง</span>
            </Link>
          )}
        </div>
        {project.isOwner === false && (
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-600">
            คุณอยู่ในรายชื่อสมาชิกโครงการนี้ (ดูข้อมูลอย่างเดียว — เฉพาะผู้ดำเนินโครงการเท่านั้นที่สามารถแก้ไขหรือส่งเอกสารต่อได้)
          </p>
        )}

        <UserReviewProgressCard project={project} />
      </div>

      <ResubmitPlanActionCard
        project={project}
        onSubmitted={(updated) => {
          setProject(updated);
          setFeedback("ส่งแผนงานฉบับแก้ไขเรียบร้อยแล้ว");
        }}
      />

      <SubmitDoActionCard
        project={project}
        onSubmitted={(updated) => {
          setProject(updated);
          setFeedback("ส่งผลงานฉบับเต็มเข้าสู่ขั้นตอน STUDY เรียบร้อยแล้ว");
        }}
      />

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
            {(() => {
              if (!isCycleClosed(project.latestCycle)) return null;
              const studyRound = project.latestCycle?.reviewRounds.find(
                (r) => r.reviewStage === "STUDY"
              );
              const scored =
                studyRound?.reviews.filter((r) => r.totalScore != null) ?? [];
              const avgScore =
                studyRound?.averageTotalScore ??
                (scored.length > 0
                  ? scored.reduce((sum, r) => sum + (r.totalScore ?? 0), 0) /
                    scored.length
                  : null);
              if (avgScore == null) return null;
              const maxScore = studyRound?.maxTotalScore ?? 100;
              return (
                <span className="rounded-lg bg-[#142B49] px-2.5 py-0.5 text-xs font-bold text-white tabular-nums">
                  คะแนน {Number(avgScore.toFixed(1))}/{maxScore}
                </span>
              );
            })()}
            {project.isOwner === false && (
              <span className="rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                สมาชิกโครงการ (ดูอย่างเดียว)
              </span>
            )}
          </div>

          <div className="flex flex-col items-start gap-1 sm:items-end">
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-0.5 text-xs font-semibold ${statusBadge.className}`}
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
              {statusBadge.label}
            </span>
            <span className="text-[11px] text-slate-400">
              อัปเดตล่าสุด {formatThaiDateTime(updatedAt)}
            </span>
          </div>
        </div>

        <h1 className="text-xl font-bold leading-snug text-slate-900 sm:text-2xl">
          {project.projectName}
        </h1>

        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-4 sm:p-5">
          <ProjectStepper currentStep={currentStep} submittedAt={submittedAt} />
        </div>

        <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/40 px-4 py-3.5 sm:flex-row sm:items-center">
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
        </div>

        <WorkingTeamListCard
          workingTeams={workingTeams}
          title="Working Team ผู้ตรวจโครงการ (สำหรับติดต่อสอบถาม)"
          emptyText="รอผู้ดูแลระบบ (Admin) ตรวจสอบแผนงานและมอบหมาย Working Team"
        />

        <ProjectMembersTable members={project.members} />
      </section>

      <ProjectDetailTabs project={project} />
    </div>
  );
}
