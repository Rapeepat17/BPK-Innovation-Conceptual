import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  assignWorkingTeam,
  closeAdminProject,
  fetchWorkingTeamCandidates,
  returnProjectRevision,
} from "../../../../services/adminProjectService";
import { fetchProjectTypes } from "../../../../services/userProjectService";
import type {
  AdminProjectDetail,
  WorkingTeamCandidate,
} from "../../../../types/adminProject";
import type { ProjectTypeSummary } from "../../../../types/userProject";
import { resolveAdminProjectStatus } from "../../../../utils/adminProjectHelpers";
import {
  formatThaiDateTime,
  getProjectTypeBadgeClass,
} from "../../../../utils/projectHelpers";

interface AdminReviewActionCardProps {
  project: AdminProjectDetail;
  onUpdated: (updated: AdminProjectDetail) => void;
}

const CONTEST_STAGE_OPTIONS = [
  "เวทีประกวด 1",
  "เวทีประกวด 2",
  "เวทีประกวด 3",
] as const;

export default function AdminReviewActionCard({
  project,
  onUpdated,
}: AdminReviewActionCardProps) {
  const statusInfo = resolveAdminProjectStatus(project.latestCycle);
  const isPlanReview = statusInfo.key === "PLAN_AWAITING_ADMIN";
  const isCloseReview = statusInfo.key === "STUDY_AWAITING_ADMIN_CLOSE";

  const [candidates, setCandidates] = useState<WorkingTeamCandidate[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [projectTypes, setProjectTypes] = useState<ProjectTypeSummary[]>([]);
  const [selectedProjectTypeId, setSelectedProjectTypeId] = useState<number>(
    project.projectType.projectTypeId
  );
  const [selectedContestStages, setSelectedContestStages] = useState<string[]>(
    []
  );
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isPlanReview) return;
    let active = true;
    fetchWorkingTeamCandidates()
      .then((data) => {
        if (active) setCandidates(data);
      })
      .catch(() => {
        // Ignore silent fetch error; handled when empty
      });
    return () => {
      active = false;
    };
  }, [isPlanReview]);

  useEffect(() => {
    if (!isCloseReview) return;
    let active = true;
    fetchProjectTypes()
      .then((data) => {
        if (active) setProjectTypes(data);
      })
      .catch(() => {
        // Ignore silent fetch error
      });
    return () => {
      active = false;
    };
  }, [isCloseReview]);

  useEffect(() => {
    const studyRound =
      project.latestCycle?.reviewRounds.find((r) => r.reviewStage === "STUDY") ??
      null;
    if (!studyRound) {
      setSelectedProjectTypeId(project.projectType.projectTypeId);
      return;
    }

    const typeCounts = new Map<number, number>();
    for (const rev of studyRound.reviews) {
      const typeId = rev.assessedProjectTypeConfig?.projectTypeId;
      if (typeId) {
        typeCounts.set(typeId, (typeCounts.get(typeId) ?? 0) + 1);
      }
    }
    let bestTypeId = project.projectType.projectTypeId;
    let bestCount = 0;
    for (const [id, cnt] of typeCounts.entries()) {
      if (cnt > bestCount) {
        bestTypeId = id;
        bestCount = cnt;
      }
    }
    setSelectedProjectTypeId(bestTypeId);
  }, [project]);

  const availableCandidates = useMemo(
    () => candidates.filter((c) => !selectedIds.includes(c.userId)),
    [candidates, selectedIds]
  );

  const selectedCandidates = useMemo(
    () =>
      selectedIds
        .map((id) => candidates.find((c) => c.userId === id))
        .filter((c): c is WorkingTeamCandidate => Boolean(c)),
    [candidates, selectedIds]
  );

  const studyEvaluationSummary = useMemo(() => {
    const studyRound =
      project.latestCycle?.reviewRounds.find((r) => r.reviewStage === "STUDY") ??
      null;
    if (!studyRound) return null;

    const reviews = studyRound.reviews;
    const scoredReviews = reviews.filter((r) => r.totalScore != null);
    const avgTotal =
      studyRound.averageTotalScore != null
        ? studyRound.averageTotalScore
        : scoredReviews.length > 0
          ? scoredReviews.reduce((sum, r) => sum + (r.totalScore ?? 0), 0) /
            scoredReviews.length
          : null;
    const maxTotal =
      studyRound.maxTotalScore ??
      scoredReviews.find((r) => r.maxTotalScore != null)?.maxTotalScore ??
      100;

    const criterionMap = new Map<
      string,
      { title: string; sum: number; count: number; maxScore: number }
    >();
    for (const rev of reviews) {
      for (const s of rev.scores ?? []) {
        if (s.score == null) continue;
        const key = `${s.criterionId}:${s.criterionTitleSnapshot}`;
        const existing = criterionMap.get(key);
        if (existing) {
          existing.sum += s.score;
          existing.count += 1;
        } else {
          criterionMap.set(key, {
            title: s.criterionTitleSnapshot,
            sum: s.score,
            count: 1,
            maxScore: s.maxScoreSnapshot,
          });
        }
      }
    }

    const criterionAverages = Array.from(criterionMap.values()).map((c) => ({
      title: c.title,
      avg: c.count > 0 ? c.sum / c.count : 0,
      maxScore: c.maxScore,
    }));

    return {
      versionLabel: studyRound.versionLabel.replace(/_/g, " "),
      reviews,
      avgTotal,
      maxTotal,
      criterionAverages,
    };
  }, [project.latestCycle]);

  const handleAddWorkingTeam = (userId: string) => {
    if (!userId || selectedIds.includes(userId)) return;
    setSelectedIds((prev) => [...prev, userId]);
    setActionError(null);
  };

  const handleRemoveWorkingTeam = (userId: string) => {
    setSelectedIds((prev) => prev.filter((id) => id !== userId));
  };

  const handleAssignAndForward = async () => {
    if (selectedIds.length < 3) {
      setActionError("กรุณาเลือก Working Team อย่างน้อย 3 คน");
      return;
    }
    setIsSubmitting(true);
    setActionError(null);
    try {
      const updated = await assignWorkingTeam(project.projectId, {
        workingTeamIds: selectedIds,
        note: note.trim() || undefined,
      });
      setSuccessMessage("มอบหมาย Working Team และส่งต่อโครงการเรียบร้อยแล้ว");
      onUpdated(updated);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "ไม่สามารถมอบหมาย Working Team ได้"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReturnRevision = async () => {
    if (!note.trim()) {
      setActionError("กรุณาระบุหมายเหตุหรือสิ่งที่ต้องแก้ไขก่อนส่งกลับ");
      return;
    }
    setIsSubmitting(true);
    setActionError(null);
    try {
      const updated = await returnProjectRevision(project.projectId, {
        note: note.trim(),
      });
      setSuccessMessage("ส่งกลับให้ผู้ดำเนินโครงการแก้ไขเรียบร้อยแล้ว");
      onUpdated(updated);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "ไม่สามารถส่งกลับแก้ไขได้"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseProject = async () => {
    setIsSubmitting(true);
    setActionError(null);
    try {
      const updated = await closeAdminProject(project.projectId, {
        note: note.trim() || undefined,
        projectTypeId: selectedProjectTypeId,
        recommendedContests: selectedContestStages,
      });
      setSuccessMessage("ตรวจสอบความครบถ้วนและปิดโครงการเรียบร้อยแล้ว");
      onUpdated(updated);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "ไม่สามารถปิดโครงการได้"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isPlanReview && !isCloseReview) {
    return (
      <section className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold text-[#C62845]">
            Admin Review · สถานะปัจจุบัน
          </p>
          <p className="mt-1 text-sm font-bold text-slate-900">
            {successMessage || statusInfo.label}
          </p>
        </div>
        <Link
          to="/admin/documents"
          className="inline-flex shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          กลับหน้ารายการตรวจสอบเอกสาร
        </Link>
      </section>
    );
  }

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
      <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
        {isPlanReview
          ? "ตรวจสอบแผนงาน & มอบหมาย Working Team · Step 1: PLAN"
          : "ตรวจสอบความครบถ้วนและปิดโครงการ · Step 4: CLOSED"}
      </h1>

      {isPlanReview && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <label
              htmlFor="working-team-select"
              className="flex items-center gap-1.5 font-semibold text-slate-700"
            >
              <svg
                className="h-4 w-4 text-slate-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              <span>
                เลือก Working Team (อย่างน้อย 3 คน){" "}
                <span className="text-rose-500">*</span>
              </span>
            </label>
            <span
              className={`font-semibold ${
                selectedIds.length >= 3 ? "text-emerald-600" : "text-slate-400"
              }`}
            >
              {selectedIds.length} คน
            </span>
          </div>

          {selectedCandidates.length > 0 && (
            <div className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200/80 bg-white">
              {selectedCandidates.map((member, index) => (
                <div
                  key={member.userId}
                  className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="w-5 shrink-0 text-xs font-semibold text-slate-400">
                      {index + 1}.
                    </span>
                    <span className="truncate font-medium text-slate-800">
                      {member.fullName}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveWorkingTeam(member.userId)}
                    aria-label={`นำ ${member.fullName} ออก`}
                    className="shrink-0 cursor-pointer rounded-md px-1.5 py-0.5 text-sm text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="relative">
            <select
              id="working-team-select"
              value=""
              onChange={(e) => handleAddWorkingTeam(e.target.value)}
              className="h-12 w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-white pr-10 pl-4 text-sm text-slate-700 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
            >
              <option value="">
                + เพิ่มสมาชิก Working Team (เลือกให้ครบอย่างน้อย 3 คน)...
              </option>
              {availableCandidates.map((c) => (
                <option key={c.userId} value={c.userId}>
                  {c.fullName} · {c.department.departmentName}
                </option>
              ))}
            </select>

            <svg
              className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-slate-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m7 15 5 5 5-5" />
              <path d="m7 9 5-5 5 5" />
            </svg>
          </div>
        </div>
      )}

      {isCloseReview &&
        studyEvaluationSummary &&
        studyEvaluationSummary.reviews.length > 0 && (
          <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-slate-50/40 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800 sm:text-sm">
                <svg
                  className="h-4 w-4 text-slate-500"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="8" r="6" />
                  <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
                </svg>
                <span>
                  ผลการประเมินของ Working Team (
                  {studyEvaluationSummary.reviews.length} ท่าน · มุมมอง Admin)
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {studyEvaluationSummary.avgTotal != null && (
                  <span className="rounded-lg bg-[#142B49] px-3 py-1 text-xs font-bold text-white">
                    คะแนนเฉลี่ยรวม{" "}
                    {Number(studyEvaluationSummary.avgTotal.toFixed(1))} /{" "}
                    {studyEvaluationSummary.maxTotal}
                  </span>
                )}
              </div>
            </div>

            {studyEvaluationSummary.criterionAverages.length > 0 && (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
                {studyEvaluationSummary.criterionAverages.map((crit) => (
                  <div
                    key={crit.title}
                    className="rounded-xl border border-slate-200/80 bg-white px-3 py-2.5"
                  >
                    <p
                      title={crit.title}
                      className="truncate text-[11px] font-medium text-slate-500"
                    >
                      {crit.title}
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-900">
                      {Number(crit.avg.toFixed(1))}{" "}
                      <span className="text-xs font-normal text-slate-400">
                        / {crit.maxScore}
                      </span>
                    </p>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-3">
              {studyEvaluationSummary.reviews.map((rev, idx) => (
                <div
                  key={rev.reviewId}
                  className="rounded-xl border border-slate-200/80 bg-white p-3.5 sm:p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold text-slate-400">
                        #{idx + 1}
                      </span>
                      <span className="font-bold text-slate-900">
                        {rev.reviewer.fullName}
                      </span>
                      <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                        {studyEvaluationSummary.versionLabel}
                      </span>
                      {rev.assessedProjectTypeConfig && (
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${getProjectTypeBadgeClass(
                            rev.assessedProjectTypeConfig.projectTypeId,
                            rev.assessedProjectTypeConfig.typeName
                          )}`}
                        >
                          {rev.assessedProjectTypeConfig.typeName}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {rev.totalScore != null && (
                        <span className="rounded-md bg-[#142B49] px-2.5 py-0.5 text-xs font-bold text-white">
                          {rev.totalScore} / {rev.maxTotalScore ?? 100}
                        </span>
                      )}
                      {rev.reviewedAt && (
                        <span className="text-[11px] text-slate-400">
                          {formatThaiDateTime(rev.reviewedAt)}
                        </span>
                      )}
                    </div>
                  </div>

                  {rev.scores && rev.scores.length > 0 && (
                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {rev.scores.map((s) => (
                        <div
                          key={s.scoreId}
                          className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs"
                        >
                          <span
                            title={s.criterionTitleSnapshot}
                            className="min-w-0 truncate text-slate-600"
                          >
                            {s.criterionTitleSnapshot}
                          </span>
                          <span className="shrink-0 font-bold text-slate-900">
                            {s.ratingLabel
                              ? `${s.ratingLabel} (${s.score ?? 0})`
                              : `${s.score ?? 0}/${s.maxScoreSnapshot}`}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

      {isCloseReview && (
        <div className="space-y-3">
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/40 p-4 sm:flex-row sm:items-center">
            <div>
              <label
                htmlFor="admin-close-project-type"
                className="block text-xs font-bold text-slate-800 sm:text-sm"
              >
                สรุปประเภทโครงการ <span className="text-[#C62845]">*</span>
              </label>
              <p className="mt-0.5 text-xs text-slate-500">
                ประเภทปัจจุบัน: {project.projectType.typeName}
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <select
                id="admin-close-project-type"
                value={selectedProjectTypeId}
                onChange={(e) =>
                  setSelectedProjectTypeId(Number(e.target.value))
                }
                className="h-10 w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-white pr-9 pl-3.5 text-xs font-semibold text-slate-800 focus:border-[#142B49] focus:outline-none"
              >
                {projectTypes.length === 0 ? (
                  <option value={project.projectType.projectTypeId}>
                    {project.projectType.typeName}
                  </option>
                ) : (
                  projectTypes.map((pt) => (
                    <option key={pt.projectTypeId} value={pt.projectTypeId}>
                      {pt.typeName}
                    </option>
                  ))
                )}
              </select>
              <svg
                className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-slate-800 sm:text-sm">
                  แนะนำเวทีประกวด
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  เลือกเวทีประกวดที่เหมาะสมกับผลงานนี้ (เลือกได้มากกว่า 1 เวที)
                </p>
              </div>
              {selectedContestStages.length > 0 && (
                <span className="rounded-full bg-[#142B49]/8 px-2.5 py-0.5 text-[11px] font-semibold text-[#142B49]">
                  เลือกแล้ว {selectedContestStages.length} เวที
                </span>
              )}
            </div>

            <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
              {CONTEST_STAGE_OPTIONS.map((stage) => {
                const isChecked = selectedContestStages.includes(stage);
                return (
                  <label
                    key={stage}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
                      isChecked
                        ? "border-[#142B49] bg-white text-[#142B49] shadow-2xs"
                        : "border-slate-200 bg-white/80 text-slate-700 hover:border-slate-300 hover:bg-white"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() =>
                        setSelectedContestStages((prev) =>
                          prev.includes(stage)
                            ? prev.filter((item) => item !== stage)
                            : [...prev, stage]
                        )
                      }
                      className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-[#142B49]"
                    />
                    <span>{stage}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="admin-review-note"
          className="block text-xs font-semibold text-slate-700"
        >
          หมายเหตุ / ความเห็นจาก Admin
        </label>
        <textarea
          id="admin-review-note"
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="กรอกข้อเสนอแนะหรือบันทึกเพิ่มเติมสำหรับทีมพัฒนาคุณภาพ..."
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
        />
      </div>

      {actionError && (
        <div className="rounded-xl border border-[#C62845]/25 bg-[#FCECEF] px-3.5 py-2 text-xs font-semibold text-[#C62845]">
          {actionError}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
        <button
          type="button"
          onClick={() => void handleReturnRevision()}
          disabled={isSubmitting}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#C62845]/25 bg-[#FCECEF] px-4 py-2 text-xs font-semibold text-[#C62845] transition hover:bg-rose-100/70 disabled:opacity-50"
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
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
          </svg>
          ส่งกลับ User แก้ไข
        </button>

        {isPlanReview ? (
          <button
            type="button"
            onClick={() => void handleAssignAndForward()}
            disabled={isSubmitting || selectedIds.length < 3}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#142B49] px-4 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#1D3B60] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting
              ? "กำลังดำเนินการ..."
              : "มอบหมายและส่งให้ Working Team →"}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void handleCloseProject()}
            disabled={isSubmitting}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-emerald-700 disabled:opacity-50"
          >
            {isSubmitting ? "กำลังบันทึก..." : "ยืนยันปิดโครงการ (CLOSED)"}
          </button>
        )}
      </div>
    </section>
  );
}
