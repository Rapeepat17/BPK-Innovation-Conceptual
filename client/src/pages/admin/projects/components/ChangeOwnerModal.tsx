import { useEffect, useState } from "react";
import {
  changeAdminProjectOwner,
  fetchEligibleProjectOwners,
} from "../../../../services/adminProjectService";
import type {
  AdminProjectDetail,
  EligibleProjectOwner,
} from "../../../../types/adminProject";

interface ChangeOwnerModalProps {
  project: AdminProjectDetail;
  onClose: () => void;
  onSuccess: (updated: AdminProjectDetail) => void;
}

export default function ChangeOwnerModal({
  project,
  onClose,
  onSuccess,
}: ChangeOwnerModalProps) {
  const [owners, setOwners] = useState<EligibleProjectOwner[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedOwnerId, setSelectedOwnerId] = useState<string>("");
  const [reason, setReason] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setLoadError(null);
    fetchEligibleProjectOwners(project.projectId)
      .then((data) => {
        if (!active) return;
        setOwners(data);
        const firstOther = data.find(
          (u) => u.userId !== project.owner.userId
        );
        if (firstOther) {
          setSelectedOwnerId(firstOther.userId);
        }
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(
          err instanceof Error
            ? err.message
            : "ไม่สามารถโหลดรายชื่อสมาชิกที่มีสิทธิ์ได้"
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [project.projectId, project.owner.userId]);

  const selectableOwners = owners.filter(
    (u) => u.userId !== project.owner.userId
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOwnerId) return;

    setIsSaving(true);
    setSubmitError(null);
    try {
      const updated = await changeAdminProjectOwner(project.projectId, {
        ownerId: selectedOwnerId,
        reason: reason.trim() || undefined,
      });
      onSuccess(updated);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "ไม่สามารถเปลี่ยนผู้ดำเนินโครงการได้"
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="change-owner-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 p-5">
          <div>
            <h2
              id="change-owner-title"
              className="text-base font-bold text-slate-900"
            >
              เปลี่ยนผู้ดำเนินโครงการ
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              เลือกได้เฉพาะสมาชิกในโครงการที่มีบัญชีผู้ใช้งาน (USER) ในระบบ
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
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
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div className="rounded-xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5 text-xs">
            <span className="text-slate-500">ผู้ดำเนินโครงการปัจจุบัน: </span>
            <span className="font-bold text-slate-900">
              {project.owner.fullName}
            </span>{" "}
            <span className="text-slate-500">({project.owner.employeeId})</span>
          </div>

          {isLoading ? (
            <div className="space-y-2">
              <div className="h-14 animate-pulse rounded-xl bg-slate-100" />
              <div className="h-14 animate-pulse rounded-xl bg-slate-100" />
            </div>
          ) : loadError ? (
            <div className="rounded-xl border border-[#C62845]/25 bg-[#FCECEF] p-3 text-xs font-semibold text-[#C62845]">
              {loadError}
            </div>
          ) : selectableOwners.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-5 text-center">
              <p className="text-xs font-semibold text-slate-700">
                ไม่มีสมาชิกคนอื่นที่มีบัญชี USER ในระบบ
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                สมาชิกที่จะรับช่วงต่อต้องมีรายชื่อในโครงการนี้และมีบัญชีผู้ใช้งาน (USER) ที่เปิดใช้งานอยู่
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  เลือกผู้ดำเนินโครงการคนใหม่
                </label>
                <div className="max-h-56 space-y-1.5 overflow-y-auto pr-0.5">
                  {selectableOwners.map((candidate) => {
                    const isSelected = candidate.userId === selectedOwnerId;
                    return (
                      <label
                        key={candidate.userId}
                        className={`flex cursor-pointer items-start justify-between gap-3 rounded-xl border p-3 text-xs transition ${
                          isSelected
                            ? "border-blue-500 bg-blue-50/40 ring-1 ring-blue-500/20"
                            : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60"
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <input
                            type="radio"
                            name="newOwnerId"
                            value={candidate.userId}
                            checked={isSelected}
                            onChange={() => setSelectedOwnerId(candidate.userId)}
                            className="mt-0.5 accent-blue-600"
                          />
                          <div>
                            <p className="font-bold text-slate-900">
                              {candidate.fullName}{" "}
                              <span className="font-normal text-slate-500">
                                ({candidate.employeeId})
                              </span>
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-500">
                              {candidate.position || "ผู้ใช้งาน"} ·{" "}
                              {candidate.department.departmentName}
                            </p>
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="change-owner-reason"
                  className="block text-xs font-semibold text-slate-700"
                >
                  เหตุผลการเปลี่ยน (ไม่บังคับ)
                </label>
                <input
                  id="change-owner-reason"
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="เช่น ส่งมอบงานให้หัวหน้าทีมคนใหม่"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
                />
              </div>
            </>
          )}

          {submitError && (
            <div className="rounded-xl border border-[#C62845]/25 bg-[#FCECEF] px-3 py-2 text-xs font-semibold text-[#C62845]">
              {submitError}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={
                isLoading ||
                isSaving ||
                selectableOwners.length === 0 ||
                !selectedOwnerId
              }
              className="cursor-pointer rounded-xl bg-[#142B49] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#10355B] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? "กำลังบันทึก..." : "ยืนยันการเปลี่ยน"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
