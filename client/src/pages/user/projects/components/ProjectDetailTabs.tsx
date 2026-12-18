import { useEffect, useMemo, useRef, useState } from "react";
import type { MyProjectDetail } from "../../../../types/userProject";
import {
  formatFileSize,
  formatThaiDateTime,
  getProjectTypeBadgeClass,
  isCycleClosed,
} from "../../../../utils/projectHelpers";

type DetailTab = "OVERVIEW" | "FILES" | "FEEDBACK" | "HISTORY";

const REVIEW_STAGE_TEXT_CLASS: Record<string, string> = {
  PLAN: "text-amber-600",
  DO: "text-blue-600",
  STUDY: "text-indigo-600",
  CLOSED: "text-emerald-600",
};

function ExpandableCommentText({ text }: { text: string }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const textRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = textRef.current;
    if (!el || isExpanded) return;

    const checkOverflow = () => {
      setIsOverflowing(el.scrollHeight > el.clientHeight + 1);
    };

    checkOverflow();
    window.addEventListener("resize", checkOverflow);
    return () => window.removeEventListener("resize", checkOverflow);
  }, [text, isExpanded]);

  return (
    <div className="mt-2.5">
      <p
        ref={textRef}
        className={`whitespace-pre-line break-words text-sm leading-relaxed text-slate-700 ${
          isExpanded ? "" : "line-clamp-5"
        }`}
      >
        {text}
      </p>
      {(isOverflowing || isExpanded) && (
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          className="mt-1.5 inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#142B49] transition hover:text-blue-700"
        >
          <span>{isExpanded ? "ย่อข้อความ" : "เพิ่มเติม"}</span>
        </button>
      )}
    </div>
  );
}

interface ProjectDetailTabsProps {
  project: MyProjectDetail;
  /** "admin" = โทนสีสำหรับหน้าผู้ดูแลระบบ (AI Summary เป็น indigo ตามดีไซน์) */
  variant?: "user" | "admin";
}

export default function ProjectDetailTabs({
  project,
  variant = "user",
}: ProjectDetailTabsProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>("OVERVIEW");
  const isAdminVariant = variant === "admin";
  const canShowScores =
    isAdminVariant || isCycleClosed(project.latestCycle);

  const totalFilesCount = useMemo(() => {
    if (!project.latestCycle) return 0;
    return project.latestCycle.files.reduce(
      (sum, f) => sum + f.versions.length,
      0
    );
  }, [project]);

  const totalFeedbackCount = useMemo(() => {
    if (!project.latestCycle) return 0;
    return project.latestCycle.reviewRounds.reduce(
      (sum, rr) => sum + rr.reviews.length,
      0
    );
  }, [project]);

  const totalHistoryCount = project.latestCycle?.statusHistories.length ?? 0;

  const studyEvaluationSummary = useMemo(() => {
    if (!canShowScores || !project.latestCycle) return null;
    const studyRound =
      project.latestCycle.reviewRounds.find(
        (r) => r.reviewStage === "STUDY"
      ) ?? null;
    const recommendedContests = project.latestCycle.recommendedContests ?? [];

    if (!studyRound) {
      if (recommendedContests.length === 0) return null;
      return {
        reviewerCount: 0,
        averageTotal: null as number | null,
        maxTotal: 100,
        criteria: [] as Array<{
          criterionId: number;
          title: string;
          avgScore: number;
          maxScore: number;
        }>,
        recommendedContests,
      };
    }

    const scoredReviews = studyRound.reviews.filter(
      (r) => r.totalScore != null
    );
    if (scoredReviews.length === 0 && recommendedContests.length === 0) {
      return null;
    }

    const computedAvg =
      studyRound.averageTotalScore != null
        ? studyRound.averageTotalScore
        : scoredReviews.length > 0
        ? scoredReviews.reduce((sum, r) => sum + (r.totalScore ?? 0), 0) /
          scoredReviews.length
        : null;

    const criteriaMap = new Map<
      number,
      { title: string; sum: number; count: number; maxScore: number }
    >();
    for (const rev of scoredReviews) {
      for (const sc of rev.scores ?? []) {
        if (sc.score == null) continue;
        const existing = criteriaMap.get(sc.criterionId);
        if (existing) {
          existing.sum += sc.score;
          existing.count += 1;
        } else {
          criteriaMap.set(sc.criterionId, {
            title: sc.criterionTitleSnapshot,
            sum: sc.score,
            count: 1,
            maxScore: sc.maxScoreSnapshot || 20,
          });
        }
      }
    }

    const criteria = Array.from(criteriaMap.entries()).map(
      ([criterionId, entry]) => ({
        criterionId,
        title: entry.title,
        avgScore: entry.sum / entry.count,
        maxScore: entry.maxScore,
      })
    );

    return {
      reviewerCount: scoredReviews.length,
      averageTotal: computedAvg,
      maxTotal: studyRound.maxTotalScore ?? 100,
      criteria,
      recommendedContests,
    };
  }, [canShowScores, project.latestCycle]);

  return (
    <>
      <div className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-2xs">
        <button
          type="button"
          onClick={() => setActiveTab("OVERVIEW")}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
            activeTab === "OVERVIEW"
              ? "bg-[#142B49] text-white shadow-2xs"
              : "text-slate-600 hover:bg-slate-100"
          }`}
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
            <path d="M12 3l1.912 5.813a2 2 0 0 0 1.275 1.275L21 12l-5.813 1.912a2 2 0 0 0-1.275 1.275L12 21l-1.912-5.813a2 2 0 0 0-1.275-1.275L3 12l5.813-1.912a2 2 0 0 0 1.275-1.275L12 3z" />
          </svg>
          ภาพรวมโครงการ
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("FILES")}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
            activeTab === "FILES"
              ? "bg-[#142B49] text-white shadow-2xs"
              : "text-slate-600 hover:bg-slate-100"
          }`}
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
            <path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" />
            <path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65" />
            <path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65" />
          </svg>
          เอกสาร
          <span
            className={`rounded-md px-1.5 py-0.5 text-[10px] ${
              activeTab === "FILES"
                ? "bg-white/20 text-white"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            {totalFilesCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("FEEDBACK")}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
            activeTab === "FEEDBACK"
              ? "bg-[#142B49] text-white shadow-2xs"
              : "text-slate-600 hover:bg-slate-100"
          }`}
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
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          ข้อเสนอแนะ
          <span
            className={`rounded-md px-1.5 py-0.5 text-[10px] ${
              activeTab === "FEEDBACK"
                ? "bg-white/20 text-white"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            {totalFeedbackCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("HISTORY")}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
            activeTab === "HISTORY"
              ? "bg-[#142B49] text-white shadow-2xs"
              : "text-slate-600 hover:bg-slate-100"
          }`}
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
            <path d="M12 7v5l4 2" />
          </svg>
          ประวัติการดำเนินการ
          <span
            className={`rounded-md px-1.5 py-0.5 text-[10px] ${
              activeTab === "HISTORY"
                ? "bg-white/20 text-white"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            {totalHistoryCount}
          </span>
        </button>
      </div>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
        {activeTab === "OVERVIEW" && (
          <div className="space-y-4">
            {studyEvaluationSummary && (
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-800 sm:text-sm">
                    <svg
                      className="h-4 w-4 shrink-0 text-[#142B49]"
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
                      ผลคะแนนประเมินเฉลี่ย
                      {studyEvaluationSummary.reviewerCount > 0 &&
                        ` (ผู้ประเมิน ${studyEvaluationSummary.reviewerCount} ท่าน)`}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {studyEvaluationSummary.averageTotal != null && (
                      <span className="rounded-lg bg-[#142B49] px-3 py-1 text-xs font-bold text-white tabular-nums">
                        คะแนนเฉลี่ยรวม{" "}
                        {Number(
                          studyEvaluationSummary.averageTotal.toFixed(1)
                        )}{" "}
                        / {studyEvaluationSummary.maxTotal}
                      </span>
                    )}
                    <span
                      className={`rounded-lg border px-3 py-1 text-xs font-semibold ${getProjectTypeBadgeClass(
                        project.projectType.projectTypeId,
                        project.projectType.typeName
                      )}`}
                    >
                      {project.projectType.typeName}
                    </span>
                  </div>
                </div>

                {studyEvaluationSummary.criteria.length > 0 && (
                  <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
                    {studyEvaluationSummary.criteria.map((c) => {
                      const displayAvg = Number.isInteger(c.avgScore)
                        ? c.avgScore
                        : Number(c.avgScore.toFixed(1));
                      const pct =
                        c.maxScore > 0
                          ? Math.min(100, Math.max(0, (c.avgScore / c.maxScore) * 100))
                          : 0;
                      return (
                        <div
                          key={c.criterionId}
                          className="rounded-xl border border-slate-200/80 bg-white px-3 py-2.5"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span
                              title={c.title}
                              className="truncate font-semibold text-slate-700"
                            >
                              {c.title}
                            </span>
                            <span className="shrink-0 font-bold text-slate-900 tabular-nums">
                              {displayAvg}/{c.maxScore}
                            </span>
                          </div>
                          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-[#142B49] transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {studyEvaluationSummary.recommendedContests.length > 0 && (
                  <div
                    className={`flex flex-wrap items-center justify-between gap-2 ${
                      studyEvaluationSummary.criteria.length > 0
                        ? "mt-3.5 border-t border-slate-200/70 pt-3"
                        : "mt-3"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800">
                      <svg
                        className="h-4 w-4 shrink-0 text-amber-600"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
                        <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
                        <path d="M4 22h16" />
                        <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
                        <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
                        <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
                      </svg>
                      <span>เวทีประกวดที่ Admin แนะนำ:</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {studyEvaluationSummary.recommendedContests.map((stage) => (
                        <span
                          key={stage}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                          {stage}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <svg
                  className="h-4 w-4 text-indigo-600"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 3l1.912 5.813a2 2 0 0 0 1.275 1.275L21 12l-5.813 1.912a2 2 0 0 0-1.275 1.275L12 21l-1.912-5.813a2 2 0 0 0-1.275-1.275L3 12l5.813-1.912a2 2 0 0 0 1.275-1.275L12 3z" />
                </svg>
                <span>บทสรุปเนื้อหาโครงการ (AI Summary)</span>
              </div>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {project.latestCycle?.planSummary ||
                  "ยังไม่มีบทสรุปเนื้อหาโครงการ"}
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-4">
                <h3 className="text-xs font-bold text-slate-800">
                  วัตถุประสงค์โครงการ
                </h3>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                  {project.objectives || "-"}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-4">
                <h3 className="text-xs font-bold text-slate-800">
                  ผลลัพธ์ที่คาดหวัง / ตัวชี้วัด
                </h3>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                  {project.expectedOutcomes || "-"}
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "FILES" && (
          <div className="space-y-3">
            {totalFilesCount === 0 ? (
              <p className="py-8 text-center text-sm text-slate-400">
                ยังไม่มีเอกสารที่อัปโหลดในโครงการนี้
              </p>
            ) : (
              project.latestCycle?.files.map((fileGroup) => (
                <div
                  key={fileGroup.fileId}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-4"
                >
                  <div>
                    <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700">
                      {fileGroup.fileStage}
                    </span>
                    <h3 className="mt-1 text-sm font-bold text-slate-900">
                      {fileGroup.documentName}
                    </h3>
                  </div>

                  <div className="mt-3 space-y-2">
                    {fileGroup.versions.map((ver) => (
                      <div
                        key={ver.versionId}
                        className="flex flex-col justify-between gap-2 rounded-lg border border-slate-200/70 bg-white px-3.5 py-2.5 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-800">
                            {ver.fileName}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-500">
                            {ver.versionLabel} · {ver.fileType} ·{" "}
                            {formatFileSize(ver.fileSize)} · อัปโหลดเมื่อ{" "}
                            {formatThaiDateTime(ver.uploadedAt)}
                          </p>
                        </div>

                        {ver.storageUrl && (
                          <a
                            href={ver.storageUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                          >
                            เปิดดู / ดาวน์โหลด
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "FEEDBACK" && (() => {
          const aiReview = project.latestCycle?.latestAiJob?.extractedData;

          return (
            <div className="space-y-6">
              {/* Working Team Reviews */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-slate-700">
                  ข้อเสนอแนะจากคณะทำงาน (Working Team)
                </h3>

                {totalFeedbackCount === 0 ? (
                  <p className="rounded-xl border border-dashed border-slate-200 py-6 text-center text-sm text-slate-400">
                    ยังไม่มีข้อเสนอแนะจากคณะทำงานในรอบนี้
                  </p>
                ) : (
                  (project.latestCycle?.reviewRounds ?? [])
                    .flatMap((round) =>
                      round.reviews.map((review) => ({ round, review }))
                    )
                    .sort((a, b) => {
                      const timeA = a.review.reviewedAt
                        ? new Date(a.review.reviewedAt).getTime()
                        : 0;
                      const timeB = b.review.reviewedAt
                        ? new Date(b.review.reviewedAt).getTime()
                        : 0;
                      const safeA = Number.isNaN(timeA) ? 0 : timeA;
                      const safeB = Number.isNaN(timeB) ? 0 : timeB;
                      if (safeB !== safeA) return safeB - safeA;
                      return String(b.review.reviewId).localeCompare(
                        String(a.review.reviewId)
                      );
                    })
                    .map(({ round, review }) => (
                      <div
                        key={review.reviewId}
                        className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-4"
                      >
                        <div>
                          <p className="text-xs font-bold text-slate-900">
                            {review.reviewer.fullName}{" "}
                            <span className="font-normal text-slate-500">
                              ({review.reviewer.position || review.reviewerRole})
                            </span>
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-500">
                            <span
                              className={`font-semibold ${
                                REVIEW_STAGE_TEXT_CLASS[round.reviewStage] ??
                                "text-slate-700"
                              }`}
                            >
                              {round.reviewStage}
                            </span>{" "}
                            · {formatThaiDateTime(review.reviewedAt)}
                          </p>
                        </div>

                        {review.assessedLevelConfig && (
                          <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
                            <span className="rounded-md border border-sky-200 bg-sky-50 px-2 py-0.5 font-semibold text-sky-700">
                              ระดับที่ประเมิน:{" "}
                              {review.assessedLevelConfig.levelLabel}
                            </span>
                          </div>
                        )}

                        {review.overallComment && (
                          <ExpandableCommentText
                            text={review.overallComment}
                          />
                        )}

                        {(() => {
                          const overall = review.overallComment?.trim() ?? "";
                          const extraComments = review.comments.filter(
                            (c) =>
                              !(
                                c.targetType === "GENERAL" &&
                                !c.targetNumber &&
                                c.commentText.trim() === overall
                              )
                          );
                          if (extraComments.length === 0) return null;

                          const formatTargetLabel = (
                            targetType: string,
                            targetNumber: string | number | null
                          ) => {
                            const labelMap: Record<string, string> = {
                              GENERAL: "ความเห็นทั่วไป",
                              PAGE: "หน้า",
                              SLIDE: "สไลด์",
                            };
                            const base = labelMap[targetType] ?? targetType;
                            return targetNumber ? `${base} ${targetNumber}` : base;
                          };

                          return (
                            <ul className="mt-3 space-y-1.5 border-t border-slate-200/70 pt-3">
                              {extraComments.map((c) => (
                                <li
                                  key={c.commentId}
                                  className="text-xs text-slate-700"
                                >
                                  <span className="font-semibold text-slate-900">
                                    [
                                    {formatTargetLabel(
                                      c.targetType,
                                      c.targetNumber
                                    )}
                                    ]{" "}
                                  </span>
                                  {c.commentText}
                                </li>
                              ))}
                            </ul>
                          );
                        })()}

                        {review.attachments &&
                          review.attachments.length > 0 && (
                            <div className="mt-3 space-y-2 border-t border-slate-200/70 pt-3">
                              <p className="text-[11px] font-semibold text-slate-500">
                                ไฟล์แนบประกอบข้อเสนอแนะ
                              </p>
                              <div className="space-y-2">
                                {review.attachments.map((att) => (
                                  <div
                                    key={att.attachmentId}
                                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2"
                                  >
                                    <div className="flex min-w-0 items-center gap-2.5">
                                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-rose-100 bg-rose-50 text-[#C62845]">
                                        <svg
                                          className="h-4 w-4"
                                          viewBox="0 0 24 24"
                                          fill="none"
                                          stroke="currentColor"
                                          strokeWidth="2"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                        >
                                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                          <polyline points="14 2 14 8 20 8" />
                                        </svg>
                                      </span>
                                      <div className="min-w-0">
                                        <p
                                          title={att.fileName}
                                          className="truncate text-xs font-semibold text-slate-800"
                                        >
                                          {att.fileName}
                                        </p>
                                        <p className="text-[11px] text-slate-400">
                                          {att.fileType} ·{" "}
                                          {formatFileSize(att.fileSize)}
                                        </p>
                                      </div>
                                    </div>

                                    {att.storageUrl && (
                                      <div className="flex shrink-0 items-center gap-1.5">
                                        <a
                                          href={att.storageUrl}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-50"
                                        >
                                          เปิดดู
                                        </a>
                                        <a
                                          href={att.storageUrl}
                                          download={att.fileName}
                                          className="rounded-lg bg-[#142B49] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-slate-800"
                                        >
                                          ดาวน์โหลด
                                        </a>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                      </div>
                    ))
                )}
              </div>

              {/* AI Recommendations */}
              {aiReview && (
                <div
                  className={`space-y-3 rounded-xl p-4 sm:p-5 ${
                    isAdminVariant
                      ? "border-indigo-200/80 bg-indigo-50/30"
                      : "border-indigo-200/80 bg-indigo-50/30"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <svg
                        className="h-4 w-4 text-indigo-600"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M12 3l1.912 5.813a2 2 0 0 0 1.275 1.275L21 12l-5.813 1.912a2 2 0 0 0-1.275 1.275L12 21l-1.912-5.813a2 2 0 0 0-1.275-1.275L3 12l5.813-1.912a2 2 0 0 0 1.275-1.275L12 3z" />
                      </svg>
                      <h3 className="text-xs font-bold text-slate-900 sm:text-sm">
                        คำแนะนำเบื้องต้นจาก AI (ตอนส่งบทคัดย่อ)
                      </h3>
                      <span className="rounded-md bg-indigo-100/80 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                        วิเคราะห์อัตโนมัติ
                      </span>
                    </div>

                    {typeof aiReview.consistencyScore === "number" && (
                      <span className="rounded-lg bg-white px-2.5 py-0.5 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200/80">
                        ความสอดคล้อง {aiReview.consistencyScore}%
                      </span>
                    )}
                  </div>

                  {aiReview.summaryFeedback && (
                    <p className="text-sm leading-relaxed text-slate-700">
                      {aiReview.summaryFeedback}
                    </p>
                  )}

                  {Array.isArray(aiReview.recommendations) &&
                    aiReview.recommendations.length > 0 && (
                      <div className="space-y-1.5 rounded-xl border border-indigo-100 bg-white/80 p-3.5">
                        <p className="text-xs font-bold text-slate-800">
                          ข้อเสนอแนะเพิ่มเติม
                        </p>
                        <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-700 sm:text-sm">
                          {aiReview.recommendations.map((rec, idx) => (
                            <li key={idx}>{rec}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                  {((Array.isArray(aiReview.inconsistencies) &&
                    aiReview.inconsistencies.length > 0) ||
                    (Array.isArray(aiReview.missingFields) &&
                      aiReview.missingFields.length > 0)) && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {Array.isArray(aiReview.inconsistencies) &&
                        aiReview.inconsistencies.length > 0 && (
                          <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-3">
                            <p className="text-xs font-bold text-amber-800">
                              จุดที่ควรตรวจสอบความสอดคล้อง
                            </p>
                            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-amber-900/90">
                              {aiReview.inconsistencies.map((item, idx) => (
                                <li key={idx}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                      {Array.isArray(aiReview.missingFields) &&
                        aiReview.missingFields.length > 0 && (
                          <div className="rounded-xl border border-rose-200/80 bg-rose-50/50 p-3">
                            <p className="text-xs font-bold text-rose-800">
                              ข้อมูลที่ยังไม่พบในบทคัดย่อ
                            </p>
                            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-rose-900/90">
                              {aiReview.missingFields.map((item, idx) => (
                                <li key={idx}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })()}

        {activeTab === "HISTORY" && (
          <div className="space-y-3">
            {totalHistoryCount === 0 ? (
              <p className="py-8 text-center text-sm text-slate-400">
                ยังไม่มีประวัติการดำเนินการ
              </p>
            ) : (
              project.latestCycle?.statusHistories.map((item) => (
                <div
                  key={item.statusHistoryId}
                  className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/40 px-4 py-3 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-xs font-bold text-slate-900">
                      {item.actionLabel}
                    </p>
                    {item.changeReason && (
                      <p className="mt-0.5 whitespace-pre-line break-words text-xs text-slate-600">
                        {item.changeReason}
                      </p>
                    )}
                    <p className="mt-1 text-[11px] text-slate-400">
                      โดย {item.changedByUser?.fullName || item.actorRole} ·{" "}
                      {item.newStage} / {item.newStatus}
                    </p>
                  </div>

                  <span className="shrink-0 text-[11px] text-slate-500">
                    {formatThaiDateTime(item.createdAt)}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </section>
    </>
  );
}
