import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  fetchWorkingTeamProjectDetail,
  submitWorkingTeamPlanReview,
  submitWorkingTeamStudyReview,
  type StudyPageCommentPayload,
  type StudyScorePayload,
} from "../../../services/workingTeamService";
import type { AdminProjectDetail } from "../../../types/adminProject";
import WorkingTeamProjectDetailContent from "./components/WorkingTeamProjectDetailContent";
import PlanReviewActionCard from "./components/PlanReviewActionCard";
import StudyReviewActionCard from "./components/StudyReviewActionCard";

export default function WorkingTeamReviewPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();

  const [project, setProject] = useState<AdminProjectDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadDetail = useCallback(async () => {
    if (!projectId) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchWorkingTeamProjectDetail(projectId);
      setProject(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "ไม่สามารถโหลดรายละเอียดโครงการได้"
      );
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => {
      setFeedback(null);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const handlePlanReview = async (payload: {
    decision: "PASS" | "REVISION";
    comment: string;
    file?: File | null;
  }) => {
    if (!projectId) return;
    setIsSubmitting(true);
    setFeedback(null);
    try {
      const updated = await submitWorkingTeamPlanReview(projectId, payload);
      setProject(updated);
      setFeedback(
        payload.decision === "PASS"
          ? "อนุมัติแผนงานเรียบร้อยแล้ว"
          : "ส่งกลับแผนงานให้ผู้ดำเนินโครงการแก้ไขเรียบร้อยแล้ว"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStudyReview = async (payload: {
    decision: "PASS" | "REVISION";
    comment?: string;
    pageComments?: StudyPageCommentPayload[];
    scores?: StudyScorePayload[];
    assessedLevel?: string;
    assessedProjectTypeId?: number;
    files?: File[];
  }) => {
    if (!projectId) return;
    setIsSubmitting(true);
    setFeedback(null);
    try {
      const updated = await submitWorkingTeamStudyReview(projectId, payload);
      setProject(updated);
      setFeedback(
        payload.decision === "PASS"
          ? "บันทึกผลการประเมินผลงานเรียบร้อยแล้ว"
          : "ส่งกลับผลงานให้ผู้ดำเนินโครงการแก้ไขเรียบร้อยแล้ว"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl space-y-5">
        <div className="h-5 w-56 animate-pulse rounded-md bg-slate-200/70" />
        <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="mx-auto max-w-6xl space-y-5">
        <nav className="flex items-center gap-2 text-xs text-slate-500 sm:text-sm">
          <Link
            to="/working-team/dashboard"
            className="transition hover:text-slate-800"
          >
            แดชบอร์ด
          </Link>
          <span className="text-slate-300">/</span>
          <Link
            to="/working-team/assigned"
            className="transition hover:text-slate-800"
          >
            งานที่ได้รับมอบหมาย
          </Link>
          <span className="text-slate-300">/</span>
          <span className="font-medium text-slate-800">ตรวจ PLAN</span>
        </nav>

        <div className="rounded-2xl border border-[#C62845]/25 bg-[#FCECEF] p-8 text-center">
          <p className="text-sm font-semibold text-[#C62845]">
            {error || "ไม่พบข้อมูลโครงการ"}
          </p>
          <div className="mt-4 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate("/working-team/assigned")}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              ย้อนกลับ
            </button>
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

  const stageLabel =
    project.latestCycle?.currentStage === "STUDY" ? "ตรวจ STUDY" : "ตรวจ PLAN";

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <nav className="flex items-center gap-2 text-xs text-slate-500 sm:text-sm">
        <Link
          to="/working-team/dashboard"
          className="transition hover:text-slate-800"
        >
          แดชบอร์ด
        </Link>
        <span className="text-slate-300">/</span>
        <Link
          to="/working-team/assigned"
          className="transition hover:text-slate-800"
        >
          งานที่ได้รับมอบหมาย
        </Link>
        <span className="text-slate-300">/</span>
        <span className="font-medium text-slate-800">{stageLabel}</span>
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

      <PlanReviewActionCard
        project={project}
        onSubmitReview={handlePlanReview}
        isSubmitting={isSubmitting}
      />

      <StudyReviewActionCard
        project={project}
        onSubmitStudyReview={handleStudyReview}
        isSubmitting={isSubmitting}
      />

      <WorkingTeamProjectDetailContent project={project} />
    </div>
  );
}
