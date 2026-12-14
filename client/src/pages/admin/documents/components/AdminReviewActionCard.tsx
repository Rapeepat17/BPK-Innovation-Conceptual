import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  assignWorkingTeam,
  closeAdminProject,
  fetchWorkingTeamCandidates,
  returnProjectRevision,
} from "../../../../services/adminProjectService";
import type {
  AdminProjectDetail,
  WorkingTeamCandidate,
} from "../../../../types/adminProject";
import { resolveAdminProjectStatus } from "../../../../utils/adminProjectHelpers";

interface AdminReviewActionCardProps {
  project: AdminProjectDetail;
  onUpdated: (updated: AdminProjectDetail) => void;
}

export default function AdminReviewActionCard({
  project,
  onUpdated,
}: AdminReviewActionCardProps) {
  const statusInfo = resolveAdminProjectStatus(project.latestCycle);
  const isPlanReview = statusInfo.key === "PLAN_AWAITING_ADMIN";
  const isCloseReview = statusInfo.key === "STUDY_AWAITING_ADMIN_CLOSE";

  const [candidates, setCandidates] = useState<WorkingTeamCandidate[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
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
          <p className="text-xs font-semibold text-rose-600">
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
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700">
          {actionError}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
        <button
          type="button"
          onClick={() => void handleReturnRevision()}
          disabled={isSubmitting}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/70 px-4 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-100/70 disabled:opacity-50"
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
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#1d63ed] px-4 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#1554d0] disabled:cursor-not-allowed disabled:opacity-50"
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
