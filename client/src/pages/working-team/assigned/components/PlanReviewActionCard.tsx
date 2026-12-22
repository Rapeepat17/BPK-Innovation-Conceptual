import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../../../hooks/useAuth";
import type { AdminProjectDetail } from "../../../../types/adminProject";
import { formatFileSize } from "../../../../utils/projectHelpers";

interface PlanReviewActionCardProps {
  project: AdminProjectDetail;
  onSubmitReview: (payload: {
    decision: "PASS" | "REVISION";
    comment: string;
    file?: File | null;
  }) => Promise<void>;
  isSubmitting: boolean;
}

export default function PlanReviewActionCard({
  project,
  onSubmitReview,
  isSubmitting,
}: PlanReviewActionCardProps) {
  const { user } = useAuth();
  const cycle = project.latestCycle;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [comment, setComment] = useState("");
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSummaryExpanded, setIsSummaryExpanded] = useState(false);
  const [isSummaryOverflowing, setIsSummaryOverflowing] = useState(false);
  const summaryRef = useRef<HTMLParagraphElement>(null);

  const aiSummaryText =
    cycle?.latestAiJob?.resultSummary?.trim() ||
    cycle?.planSummary?.trim() ||
    "ยังไม่มีบทสรุปโครงการจาก AI";

  useEffect(() => {
    const checkOverflow = () => {
      const el = summaryRef.current;
      if (!el || isSummaryExpanded) return;
      setIsSummaryOverflowing(el.scrollHeight > el.clientHeight + 1);
    };

    checkOverflow();
    window.addEventListener("resize", checkOverflow);
    return () => window.removeEventListener("resize", checkOverflow);
  }, [aiSummaryText, isSummaryExpanded]);

  if (
    !cycle ||
    cycle.currentStage !== "PLAN" ||
    cycle.cycleStatus === "REVISION_REQUIRED"
  ) {
    return null;
  }

  const latestRound =
    cycle.reviewRounds.find((r) => r.reviewStage === "PLAN") ?? null;

  const myReview = latestRound?.reviews.find((r) => {
    const revUserId = r.reviewer.userId ?? r.reviewerId;
    return revUserId && user?.userId
      ? revUserId === user.userId
      : r.reviewer.fullName === user?.fullName;
  });
  const hasAlreadyReviewed = Boolean(myReview?.reviewedAt || myReview?.decision);

  const workingTeams = cycle.workingTeams ?? [];
  const requiredCount = workingTeams.length || 1;
  const approvedCount =
    latestRound?.reviews.filter(
      (r) => Boolean(r.reviewedAt || r.decision) && r.decision === "PASS"
    ).length ?? 0;
  const progressPercent = Math.min(
    100,
    Math.round((approvedCount / requiredCount) * 100)
  );
  const roundLabel = (latestRound?.versionLabel ?? "Plan v1.0").replace(
    /_/g,
    " "
  );

  const planFile =
    cycle.files.find((f) => f.fileStage === "PLAN") ?? cycle.files[0] ?? null;
  const latestPlanFile =
    planFile?.versions.find((v) => v.isLatest) ?? planFile?.versions[0] ?? null;

  const aiSummary = aiSummaryText;

  const handleAction = async (decision: "PASS" | "REVISION") => {
    setFormError(null);
    if (!comment.trim()) {
      setFormError("กรุณากรอกความเห็น / ข้อเสนอแนะเชิงพัฒนา ก่อนส่งผล");
      return;
    }

    try {
      await onSubmitReview({
        decision,
        comment: comment.trim(),
        file: attachedFile,
      });
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "ไม่สามารถบันทึกผลการพิจารณาได้"
      );
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
          พิจารณาบทสรุปจาก AI ควบคู่กับไฟล์บทคัดย่อ (ไม่มีการให้คะแนน)
        </h1>
        <p className="text-xs text-slate-500">
          ต้องได้รับการอนุมัติจากสมาชิก Working Team ครบทุกคน ({requiredCount}{" "}
          คน) จึงจะเข้าสู่ขั้นตอน DO โดยอัตโนมัติ
        </p>
      </div>

      {/* Approval Progress Box */}
      <div className="mt-5 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <p className="text-xs font-bold text-slate-800">
              ความคืบหน้าการอนุมัติ
            </p>
            <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600">
              {roundLabel}
            </span>
          </div>
          <span className="text-xs font-bold text-slate-700">
            {approvedCount} / {requiredCount} คน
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
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                  passed
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : returned
                      ? "border-[#C62845]/25 bg-[#FCECEF] text-[#C62845]"
                      : "border-slate-200/90 bg-white text-slate-700"
                }`}
              >
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    passed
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

      {/* AI Summary & Plan File */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col rounded-2xl border border-indigo-100 bg-indigo-50/35 p-4">
          <div className="flex items-center gap-2 text-sm font-bold text-indigo-700">
            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-indigo-100/80 text-indigo-600">
              <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
              </svg>
            </span>
            <span>บทสรุปโครงการโดย AI</span>
          </div>
          <p
            ref={summaryRef}
            className={`mt-3 text-sm leading-relaxed text-slate-700 whitespace-pre-line ${
              isSummaryExpanded ? "" : "line-clamp-4"
            }`}
          >
            {aiSummary}
          </p>
          {(isSummaryOverflowing || isSummaryExpanded) && (
            <button
              type="button"
              onClick={() => setIsSummaryExpanded((prev) => !prev)}
              className="mt-2 self-start cursor-pointer text-xs font-semibold text-indigo-600 transition hover:text-indigo-700 hover:underline"
            >
              {isSummaryExpanded ? "ย่อลง" : "เพิ่มเติม"}
            </button>
          )}
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-slate-50/40 p-4">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-[#C62845]">
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-rose-100/80 text-[#C62845]">
                <svg
                  className="h-3.5 w-3.5"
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
              <span>ไฟล์บทคัดย่อ</span>
            </div>

            {latestPlanFile ? (
              <div className="mt-3 rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-2xs">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl border border-rose-100 bg-rose-50 text-[#C62845]">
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
                      <line x1="8" y1="13" x2="16" y2="13" />
                      <line x1="8" y1="17" x2="13" y2="17" />
                    </svg>
                  </div>

                  <div className="min-w-0 flex-1">
                    <p
                      title={latestPlanFile.fileName}
                      className="truncate text-sm font-bold text-slate-900"
                    >
                      {latestPlanFile.fileName}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                      <span className="rounded bg-[#142B49]/8 px-1.5 py-0.5 font-semibold text-[#142B49]">
                        {latestPlanFile.versionLabel.replace(/_/g, " ")}
                      </span>
                      <span>·</span>
                      <span>{latestPlanFile.fileType}</span>
                      <span>·</span>
                      <span>{formatFileSize(latestPlanFile.fileSize)}</span>
                    </div>
                  </div>
                </div>

                {latestPlanFile.storageUrl && (
                  <div className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-2.5">
                    <a
                      href={latestPlanFile.storageUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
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
                        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                      เปิดดูไฟล์บทคัดย่อ
                    </a>

                    <a
                      href={latestPlanFile.storageUrl}
                      download={latestPlanFile.fileName}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#142B49] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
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
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="7 10 12 15 17 10" />
                        <line x1="12" y1="15" x2="12" y2="3" />
                      </svg>
                      ดาวน์โหลด
                    </a>
                  </div>
                )}
              </div>
            ) : (
              <p className="mt-3 text-xs text-slate-400">
                ไม่พบไฟล์แผนงานที่อัปโหลด
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Review Form or Completed Banner */}
      {hasAlreadyReviewed ? (
        <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs font-semibold text-emerald-800">
          คุณได้ส่งผลการพิจารณาแผนงานรอบนี้เรียบร้อยแล้ว (
          {myReview?.decision === "PASS" ? "อนุมัติแผนงาน" : "ส่งกลับแก้ไข"})
        </div>
      ) : (
        <div className="mt-5 space-y-4 border-t border-slate-100 pt-5">
          <div>
            <label
              htmlFor="plan-review-comment"
              className="block text-xs font-bold text-slate-800"
            >
              ความเห็น / ข้อเสนอแนะเชิงพัฒนา (Comment / Coaching){" "}
              <span className="text-[#C62845]">*</span>
            </label>
            <textarea
              id="plan-review-comment"
              rows={4}
              value={comment}
              onChange={(e) => {
                setComment(e.target.value);
                setFormError(null);
              }}
              placeholder="เช่น วัตถุประสงค์และตัวชี้วัดมีความชัดเจน แนะนำให้ระบุเกณฑ์การวัดผล Baseline ก่อนเริ่มดำเนินการ..."
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none sm:text-sm"
            />
          </div>

          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/40 px-4 py-3 sm:flex-row sm:items-center">
            <div className="flex min-w-0 items-center gap-2 text-xs text-slate-600">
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
                {attachedFile
                  ? `${attachedFile.name} (${formatFileSize(attachedFile.size)})`
                  : "แนบไฟล์ PDF ประกอบการตีกลับ / ข้อเสนอแนะ (ไม่บังคับ)"}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {attachedFile && (
                <button
                  type="button"
                  onClick={() => {
                    setAttachedFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  className="cursor-pointer rounded-lg px-2 py-1 text-xs font-semibold text-[#C62845] hover:bg-rose-50"
                >
                  ลบไฟล์
                </button>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) => {
                  const picked = e.target.files?.[0] ?? null;
                  setAttachedFile(picked);
                }}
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
                เลือกไฟล์ PDF
              </button>
            </div>
          </div>

          {formError && (
            <p className="text-xs font-semibold text-[#C62845]">{formError}</p>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => void handleAction("REVISION")}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#C62845]/25 bg-[#FCECEF] px-4 py-2.5 text-xs font-semibold text-[#C62845] transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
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
              ไม่ผ่าน · ส่งกลับ User แก้ไข
            </button>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => void handleAction("PASS")}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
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
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
              {isSubmitting ? "กำลังบันทึก..." : "อนุมัติแผนงาน"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
