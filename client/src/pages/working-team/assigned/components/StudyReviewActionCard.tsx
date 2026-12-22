import { useRef, useState } from "react";
import { useAuth } from "../../../../hooks/useAuth";
import {
  fetchWorkingTeamEvaluationSetup,
  type StudyEvaluationCriterion,
  type StudyEvaluationSetup,
  type StudyScorePayload,
} from "../../../../services/workingTeamService";
import type { AdminProjectDetail } from "../../../../types/adminProject";
import {
  formatFileSize,
  formatThaiDateTime,
} from "../../../../utils/projectHelpers";

interface StudyReviewActionCardProps {
  project: AdminProjectDetail;
  onSubmitStudyReview: (payload: {
    decision: "PASS" | "REVISION";
    comment?: string;
    scores?: StudyScorePayload[];
    assessedLevel?: string;
    assessedProjectTypeId?: number;
    files?: File[];
  }) => Promise<void>;
  isSubmitting: boolean;
}

interface RatingOption {
  label: string;
  score: number;
}

function parseRatingOptions(raw: unknown): RatingOption[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is { label: string; score: number } =>
        Boolean(item) &&
        typeof item === "object" &&
        "label" in item &&
        "score" in item
    )
    .map((item) => ({
      label: String(item.label),
      score: Number(item.score) || 0,
    }));
}

function getEffectiveCriterionMax(criterion: StudyEvaluationCriterion): number {
  if (criterion.subCriteria && criterion.subCriteria.length > 0) {
    return criterion.subCriteria.reduce(
      (sum, sub) => sum + getEffectiveCriterionMax(sub),
      0
    );
  }
  const opts = parseRatingOptions(criterion.ratingOptions);
  if (criterion.scoreType === "RATING" && opts.length > 0) {
    return Math.max(...opts.map((o) => o.score), 0);
  }
  return Number(criterion.maxScore) || 0;
}

export default function StudyReviewActionCard({
  project,
  onSubmitStudyReview,
  isSubmitting,
}: StudyReviewActionCardProps) {
  const { user } = useAuth();
  const cycle = project.latestCycle;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<"REVIEW" | "SCORE">("REVIEW");
  const [comment, setComment] = useState("");
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  const [setup, setSetup] = useState<StudyEvaluationSetup | null>(null);
  const [isLoadingSetup, setIsLoadingSetup] = useState(false);
  const [scoreMap, setScoreMap] = useState<
    Record<number, { score?: number; ratingLabel?: string }>
  >({});
  const [assessedProjectTypeId, setAssessedProjectTypeId] = useState<number>(
    project.projectType.projectTypeId
  );

  if (
    !cycle ||
    cycle.currentStage !== "STUDY" ||
    cycle.cycleStatus === "REVISION_REQUIRED"
  ) {
    return null;
  }

  const latestRound =
    cycle.reviewRounds.find((r) => r.reviewStage === "STUDY") ?? null;

  const myReview = latestRound?.reviews.find((r) => {
    const revUserId = r.reviewer.userId ?? r.reviewerId;
    return revUserId && user?.userId
      ? revUserId === user.userId
      : r.reviewer.fullName === user?.fullName;
  });
  const hasAlreadyReviewed = Boolean(myReview?.reviewedAt || myReview?.decision);

  const workingTeams = cycle.workingTeams ?? [];
  const requiredCount = workingTeams.length || 1;
  const reviewedCount =
    latestRound?.reviews.filter((r) => Boolean(r.reviewedAt || r.decision))
      .length ?? 0;
  const progressPercent = Math.min(
    100,
    Math.round((reviewedCount / requiredCount) * 100)
  );
  const roundLabel = (latestRound?.versionLabel ?? "STUDY v1.0").replace(
    /_/g,
    " "
  );

  const doFiles = cycle.files.filter((f) => f.fileStage === "DO");
  const latestDoVersions = doFiles.flatMap((f) =>
    f.versions.filter((v) => v.isLatest)
  );

  const handleFilesPicked = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setFormError(null);
    const incoming = Array.from(fileList);
    const nonPdf = incoming.find(
      (f) => !f.name.toLowerCase().endsWith(".pdf")
    );
    if (nonPdf) {
      setFormError("รองรับเฉพาะไฟล์ .pdf เท่านั้น");
      return;
    }

    setAttachedFiles((prev) => {
      const merged = [...prev];
      for (const file of incoming) {
        if (
          !merged.some(
            (f) =>
              f.name === file.name &&
              f.size === file.size &&
              f.lastModified === file.lastModified
          )
        ) {
          merged.push(file);
        }
      }
      return merged.slice(0, 10);
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleRevision = async () => {
    setFormError(null);
    if (!comment.trim()) {
      setFormError("กรุณากรอกความเห็น / ข้อเสนอแนะก่อนส่งกลับแก้ไข");
      return;
    }

    try {
      await onSubmitStudyReview({
        decision: "REVISION",
        comment: comment.trim(),
        files: attachedFiles,
      });
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "ไม่สามารถส่งกลับแก้ไขได้"
      );
    }
  };

  const handleProceedToScoring = async () => {
    setFormError(null);
    if (!setup) {
      setIsLoadingSetup(true);
      try {
        const data = await fetchWorkingTeamEvaluationSetup();
        setSetup(data);
        setAssessedProjectTypeId(project.projectType.projectTypeId);
      } catch (err) {
        setFormError(
          err instanceof Error
            ? err.message
            : "ไม่สามารถโหลดเกณฑ์ประเมินได้ กรุณาลองใหม่"
        );
        setIsLoadingSetup(false);
        return;
      } finally {
        setIsLoadingSetup(false);
      }
    }
    setStep("SCORE");
  };

  const scorableCriteria: StudyEvaluationCriterion[] = (
    setup?.criteria ?? []
  ).flatMap((sec) =>
    sec.subCriteria && sec.subCriteria.length > 0 ? sec.subCriteria : [sec]
  );

  const totalMaxScore = (setup?.criteria ?? []).reduce(
    (sum, sec) => sum + getEffectiveCriterionMax(sec),
    0
  );

  const totalGivenScore = scorableCriteria.reduce((sum, crit) => {
    const val = scoreMap[crit.criterionId]?.score;
    return sum + (val != null ? val : 0);
  }, 0);

  const handleSubmitScore = async () => {
    setFormError(null);

    if (scorableCriteria.length === 0) {
      setFormError("ไม่พบเกณฑ์การประเมินในระบบ กรุณาติดต่อผู้ดูแลระบบ");
      return;
    }

    const missing = scorableCriteria.find((c) => {
      const score = scoreMap[c.criterionId]?.score;
      return score == null || !Number.isFinite(score);
    });
    if (missing) {
      setFormError(`กรุณาให้คะแนนหัวข้อ "${missing.criterionName}"`);
      return;
    }

    if (!assessedProjectTypeId) {
      setFormError("กรุณาเลือกประเภทโครงการที่ประเมิน");
      return;
    }

    const scores: StudyScorePayload[] = scorableCriteria.map((c) => ({
      criterionId: c.criterionId,
      score: scoreMap[c.criterionId]?.score ?? 0,
      ratingLabel: scoreMap[c.criterionId]?.ratingLabel,
    }));

    try {
      await onSubmitStudyReview({
        decision: "PASS",
        comment: comment.trim(),
        scores,
        assessedProjectTypeId,
        files: attachedFiles,
      });
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "ไม่สามารถบันทึกผลการประเมินได้"
      );
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
          {step === "REVIEW"
            ? "ตรวจสอบผลงานฉบับเต็ม (STUDY)"
            : "ประเมินคะแนนและระดับผลงาน (STUDY)"}
        </h1>
        <p className="text-xs text-slate-500">
          {step === "REVIEW"
            ? "พิจารณาไฟล์ผลงานและให้ข้อเสนอแนะ (หากผ่านจะเข้าสู่การประเมินคะแนน)"
            : "ให้คะแนนตามเกณฑ์ที่ผู้ดูแลระบบกำหนด พร้อมประเมินประเภทโครงการ"}
        </p>
      </div>

      {/* Progress Box */}
      <div className="mt-5 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <p className="text-xs font-bold text-slate-800">
              ความคืบหน้าการตรวจและประเมิน
            </p>
            <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600">
              {roundLabel}
            </span>
          </div>
          <span className="text-xs font-bold text-slate-700">
            {reviewedCount} / {requiredCount} คน
          </span>
        </div>

        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {workingTeams.map((wt) => {
            const rev = latestRound?.reviews.find((r) => {
              const revUserId = r.reviewer.userId ?? r.reviewerId;
              return revUserId
                ? revUserId === wt.user.userId
                : r.reviewer.fullName === wt.user.fullName;
            });
            const isCompleted = Boolean(rev?.reviewedAt || rev?.decision);
            const passed = isCompleted && rev?.decision === "PASS";
            const returned = isCompleted && rev?.decision === "REVISION";
            const isMe = wt.user.userId === user?.userId;

            return (
              <span
                key={wt.user.userId}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${passed
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : returned
                    ? "border-[#B84040]/30 bg-[#FDF2F2] text-[#B84040]"
                    : "border-slate-200/90 bg-white text-slate-700"
                  }`}
              >
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${passed
                    ? "bg-emerald-500"
                    : returned
                      ? "bg-rose-500"
                      : "bg-amber-400"
                    }`}
                />
                <span>{wt.user.fullName}</span>
                {isMe && (
                  <span className="text-[11px] font-normal text-slate-400">
                    (คุณ)
                  </span>
                )}
              </span>
            );
          })}
        </div>
      </div>

      {/* Review Form or Completed Banner */}
      {hasAlreadyReviewed ? (
        <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs font-semibold text-emerald-800">
          คุณได้ส่งผลการตรวจผลงานฉบับเต็มรอบนี้เรียบร้อยแล้ว (
          {myReview?.decision === "PASS" ? "ผ่านการประเมิน" : "ส่งกลับแก้ไข"})
        </div>
      ) : step === "REVIEW" ? (
        <>
          {/* DO Files Box */}
          <div className="mt-4 rounded-2xl border border-slate-200/80 bg-slate-50/40 p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#B84040]">
                <svg
                  className="h-4 w-4 shrink-0"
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
                <span>
                  ไฟล์ผลงานฉบับเต็ม ({latestDoVersions.length} ไฟล์)
                </span>
              </div>
            </div>

            {latestDoVersions.length === 0 ? (
              <p className="mt-2.5 text-xs text-slate-400">
                ไม่พบไฟล์ผลงานฉบับเต็มที่อัปโหลด
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {latestDoVersions.map((ver) => (
                  <div
                    key={ver.versionId}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-rose-100 bg-rose-50 text-[#B84040]">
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
                          title={ver.fileName}
                          className="truncate text-xs font-bold text-slate-900 sm:text-sm"
                        >
                          {ver.fileName}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {ver.fileType} · {formatFileSize(ver.fileSize)} ·{" "}
                          {formatThaiDateTime(ver.uploadedAt)}
                        </p>
                      </div>
                    </div>

                    {ver.storageUrl && (
                      <div className="flex shrink-0 items-center gap-2">
                        <a
                          href={ver.storageUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                          เปิดดูไฟล์
                        </a>
                        <a
                          href={ver.storageUrl}
                          download={ver.fileName}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
                        >
                          ดาวน์โหลด
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-5 space-y-4 border-t border-slate-100 pt-5">
            {/* Overall Comment */}
            <div>
              <label
                htmlFor="study-review-comment"
                className="block text-xs font-bold text-slate-800"
              >
                สรุปข้อเสนอแนะภาพรวม (Comment / Coaching)
              </label>
              <textarea
                id="study-review-comment"
                rows={4}
                value={comment}
                onChange={(e) => {
                  setComment(e.target.value);
                  setFormError(null);
                }}
                placeholder="เช่น ผลลัพธ์หลังการปรับกระบวนการชัดเจน แนะนำเพิ่มการวิเคราะห์ความยั่งยืน..."
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none sm:text-sm"
              />
            </div>

            {/* Multi-PDF Attachment Bar */}
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/40 px-4 py-3">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex min-w-0 items-center gap-2.5 text-xs text-slate-600">
                  <svg
                    className="h-4 w-4 shrink-0 text-slate-400"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                  <span className="truncate">
                    {attachedFiles.length > 0
                      ? `แนบแล้ว ${attachedFiles.length} ไฟล์ (รองรับหลายไฟล์ .pdf)`
                      : "แนบไฟล์ PDF ประกอบข้อเสนอแนะ (ไม่บังคับ · เลือกได้หลายไฟล์)"}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {attachedFiles.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setAttachedFiles([])}
                      className="cursor-pointer rounded-lg px-2 py-1 text-xs font-semibold text-[#B84040] hover:bg-rose-50"
                    >
                      ล้างทั้งหมด
                    </button>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept=".pdf,application/pdf"
                    onChange={(e) => handleFilesPicked(e.target.files)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50"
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
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                    {attachedFiles.length > 0 ? "เพิ่มไฟล์ PDF" : "เลือกไฟล์ PDF"}
                  </button>
                </div>
              </div>

              {attachedFiles.length > 0 && (
                <ul className="mt-3 space-y-1.5 border-t border-slate-200/70 pt-2.5">
                  {attachedFiles.map((file, idx) => (
                    <li
                      key={`${file.name}-${file.size}-${file.lastModified}`}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-xs"
                    >
                      <span className="min-w-0 truncate font-semibold text-slate-700">
                        {file.name}{" "}
                        <span className="font-normal text-slate-400">
                          ({formatFileSize(file.size)})
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setAttachedFiles((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        className="shrink-0 cursor-pointer text-xs font-semibold text-[#B84040] hover:underline"
                      >
                        ลบ
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {formError && (
              <p className="text-xs font-semibold text-[#B84040]">{formError}</p>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void handleRevision()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#B84040]/30 bg-[#FDF2F2] px-4 py-2.5 text-xs font-semibold text-[#B84040] transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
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
                  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                  <path d="M3 3v5h5" />
                </svg>
                ส่งกลับแก้ไข
              </button>

              <button
                type="button"
                disabled={isSubmitting || isLoadingSetup}
                onClick={() => void handleProceedToScoring()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0B1F3A] px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#163A5F] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span>
                  {isLoadingSetup
                    ? "กำลังโหลดเกณฑ์ประเมิน..."
                    : "ผ่าน · ประเมินคะแนนต่อ"}
                </span>
                {!isLoadingSetup && <span aria-hidden="true">→</span>}
              </button>
            </div>
          </div>
        </>
      ) : (
        /* Step 2: Scoring & Project Type / Program Level Evaluation */
        <div className="mt-5 space-y-5 border-t border-slate-100 pt-5">
          {/* Live Score Summary Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/40 px-4 py-3">
            <button
              type="button"
              onClick={() => {
                setFormError(null);
                setStep("REVIEW");
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900"
            >
              <span>←</span>
              <span>ย้อนกลับแก้ไขข้อเสนอแนะ</span>
            </button>

            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-slate-600">
                คะแนนรวมที่ประเมิน:
              </span>
              <span className="rounded-lg bg-[#0B1F3A] px-3 py-1 text-xs font-bold text-white">
                {totalGivenScore} / {totalMaxScore} คะแนน
              </span>
            </div>
          </div>

          {/* Admin Evaluation Criteria */}
          {setup?.criteria.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
              ยังไม่มีเกณฑ์การประเมินที่เปิดใช้งานในระบบ กรุณาติดต่อ Admin
            </div>
          ) : (
            <div className="space-y-4">
              {setup?.criteria.map((section, sIdx) => {
                const sectionMax = getEffectiveCriterionMax(section);
                const items =
                  section.subCriteria && section.subCriteria.length > 0
                    ? section.subCriteria
                    : [section];

                return (
                  <div
                    key={section.criterionId}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-100/90 px-4 py-3.5">
                      <div>
                        <p className="text-sm font-bold text-slate-900 sm:text-base">
                          {sIdx + 1}. {section.criterionName}
                        </p>
                        {section.description && (
                          <p className="mt-0.5 text-xs text-slate-600">
                            {section.description}
                          </p>
                        )}
                      </div>
                      <span className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-800 shadow-2xs">
                        เต็ม {sectionMax} คะแนน
                      </span>
                    </div>

                    <div className="divide-y divide-slate-100">
                      {items.map((item, iIdx) => {
                        const ratingOpts = parseRatingOptions(
                          item.ratingOptions
                        );
                        const isRating =
                          item.scoreType === "RATING" && ratingOpts.length > 0;
                        const currentEntry = scoreMap[item.criterionId];
                        const itemMax = getEffectiveCriterionMax(item);

                        return (
                          <div
                            key={item.criterionId}
                            className={`flex flex-col gap-3 py-3.5 pr-4 pl-6 transition hover:bg-slate-50/50 ${isRating
                              ? ""
                              : "sm:flex-row sm:items-center sm:justify-between"
                              }`}
                          >
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-slate-700 sm:text-sm">
                                {section.subCriteria &&
                                  section.subCriteria.length > 0
                                  ? `${sIdx + 1}.${iIdx + 1} `
                                  : ""}
                                {item.criterionName}
                              </p>
                              {item.description && (
                                <p className="mt-0.5 text-xs text-slate-400">
                                  {item.description}
                                </p>
                              )}
                            </div>

                            {isRating ? (
                              <div className="flex flex-wrap gap-2">
                                {ratingOpts.map((opt) => {
                                  const selected =
                                    currentEntry?.ratingLabel === opt.label &&
                                    currentEntry?.score === opt.score;
                                  return (
                                    <button
                                      key={opt.label}
                                      type="button"
                                      onClick={() => {
                                        setFormError(null);
                                        setScoreMap((prev) => ({
                                          ...prev,
                                          [item.criterionId]: {
                                            score: opt.score,
                                            ratingLabel: opt.label,
                                          },
                                        }));
                                      }}
                                      className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${selected
                                        ? "border-[#1d63ed] bg-[#0B1F3A] text-white shadow-2xs"
                                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                                        }`}
                                    >
                                      {opt.label} ({opt.score})
                                    </button>
                                  );
                                })}
                              </div>
                            ) : (
                              <div className="flex shrink-0 items-center gap-2">
                                <input
                                  type="number"
                                  min={0}
                                  max={itemMax}
                                  step="0.5"
                                  value={
                                    currentEntry?.score != null
                                      ? currentEntry.score
                                      : ""
                                  }
                                  onChange={(e) => {
                                    setFormError(null);
                                    const raw = e.target.value;
                                    if (raw === "") {
                                      setScoreMap((prev) => {
                                        const next = { ...prev };
                                        delete next[item.criterionId];
                                        return next;
                                      });
                                      return;
                                    }
                                    const parsed = Number(raw);
                                    if (!Number.isFinite(parsed)) {
                                      return;
                                    }
                                    const clamped = Math.max(
                                      0,
                                      Math.min(itemMax, parsed)
                                    );
                                    setScoreMap((prev) => ({
                                      ...prev,
                                      [item.criterionId]: { score: clamped },
                                    }));
                                  }}
                                  placeholder="0"
                                  className="h-9 w-20 rounded-xl border border-slate-200 bg-white px-2.5 text-center text-sm font-bold text-slate-900 focus:border-[#1d63ed] focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
                                />
                                <span className="w-16 text-xs font-medium text-slate-400">
                                  / {itemMax} คะแนน
                                </span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Project Type Evaluation */}
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/40 p-4 sm:flex-row sm:items-center">
            <div>
              <label
                htmlFor="assessed-project-type"
                className="block text-xs font-bold text-slate-800 sm:text-sm"
              >
                ประเมินประเภทโครงการ <span className="text-[#B84040]">*</span>
              </label>
              <p className="mt-0.5 text-xs text-slate-500">
                ประเภทที่ผู้ส่งผลงานเลือกมา: {project.projectType.typeName}
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <select
                id="assessed-project-type"
                value={assessedProjectTypeId}
                onChange={(e) => {
                  setAssessedProjectTypeId(Number(e.target.value));
                  setFormError(null);
                }}
                className="h-10 w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-white pr-9 pl-3.5 text-xs font-semibold text-slate-800 focus:border-[#0B1F3A] focus:outline-none"
              >
                {(setup?.projectTypes ?? []).map((pt) => (
                  <option key={pt.projectTypeId} value={pt.projectTypeId}>
                    {pt.typeName}
                  </option>
                ))}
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

          {formError && (
            <p className="text-xs font-semibold text-[#B84040]">{formError}</p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => setStep("REVIEW")}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              ← ย้อนกลับ
            </button>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => void handleSubmitScore()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "กำลังบันทึกผล..." : "บันทึกผลการประเมิน"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
