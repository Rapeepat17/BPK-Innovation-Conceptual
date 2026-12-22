import { useRef, useState } from "react";
import { resubmitMyProjectPlan } from "../../../../services/userProjectService";
import type { MyProjectDetail } from "../../../../types/userProject";
import { formatFileSize } from "../../../../utils/projectHelpers";

interface ResubmitPlanActionCardProps {
  project: MyProjectDetail;
  onSubmitted: (updated: MyProjectDetail) => void;
}

const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024;
const ALLOWED_EXTENSIONS = [".pdf", ".docx", ".doc"];

export default function ResubmitPlanActionCard({
  project,
  onSubmitted,
}: ResubmitPlanActionCardProps) {
  const cycle = project.latestCycle;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (
    !cycle ||
    cycle.currentStage !== "PLAN" ||
    cycle.cycleStatus !== "REVISION_REQUIRED" ||
    project.isOwner === false
  ) {
    return null;
  }

  const handleFilePicked = (fileList: FileList | null) => {
    const file = fileList?.[0];
    if (!file) return;
    setError(null);

    const lowerName = file.name.toLowerCase();
    const isValidExt = ALLOWED_EXTENSIONS.some((ext) =>
      lowerName.endsWith(ext)
    );
    if (!isValidExt) {
      setError("รองรับเฉพาะไฟล์ .pdf, .docx หรือ .doc เท่านั้น");
      return;
    }
    if (file.size <= 0) {
      setError("ไฟล์ที่เลือกต้องไม่เป็นไฟล์ว่าง");
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError("ขนาดไฟล์ต้องไม่เกิน 15 MB");
      return;
    }

    setSelectedFile(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);

    if (!selectedFile) {
      setError("กรุณาเลือกไฟล์แผนงาน / บทคัดย่อฉบับแก้ไขก่อนส่ง");
      return;
    }

    setIsSubmitting(true);
    try {
      const updated = await resubmitMyProjectPlan(project.projectId, {
        file: selectedFile,
        note,
      });
      setSelectedFile(null);
      setNote("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      onSubmitted(updated);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "ไม่สามารถส่งไฟล์แผนงานแก้ไขได้ กรุณาลองใหม่อีกครั้ง"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="rounded-2xl border border-[#C62845]/30 bg-white p-5 shadow-2xs sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C62845]/25 bg-[#FCECEF] px-3 py-0.5 text-[11px] font-bold text-[#C62845]">
            ต้องแก้ไขแผนงาน (PLAN)
          </span>
          <h2 className="mt-2 text-base font-bold text-slate-900 sm:text-lg">
            ส่งไฟล์แผนงาน / บทคัดย่อฉบับแก้ไข
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            กรุณาตรวจสอบข้อเสนอแนะจากแท็บ &ldquo;ความคิดเห็น&rdquo; ด้านล่าง
            แล้วอัปโหลดไฟล์แผนงานฉบับปรับปรุง ระบบจะเก็บเวอร์ชันเดิมไว้ให้อัตโนมัติ
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.doc,application/pdf"
            onChange={(e) => handleFilePicked(e.target.files)}
            className="hidden"
          />

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isSubmitting}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-[#142B49] hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>เลือกไฟล์แผนงานฉบับแก้ไข (.pdf / .docx / .doc)</span>
            </button>

            {selectedFile && (
              <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                <span className="max-w-[240px] truncate font-semibold">
                  {selectedFile.name}
                </span>
                <span className="text-[11px] text-emerald-700">
                  ({formatFileSize(selectedFile.size)})
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedFile(null)}
                  className="ml-1 cursor-pointer font-bold text-emerald-700 hover:text-rose-600"
                  aria-label="ลบไฟล์ที่เลือก"
                >
                  ×
                </button>
              </div>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="resubmit-plan-note"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            หมายเหตุสรุปสิ่งที่ปรับปรุงแก้ไข (ถ้ามี)
          </label>
          <textarea
            id="resubmit-plan-note"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            disabled={isSubmitting}
            placeholder="ระบุรายละเอียดที่แก้ไขตามข้อเสนอแนะ..."
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#142B49] focus:ring-2 focus:ring-[#142B49]/15 focus:outline-none"
          />
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting || !selectedFile}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#142B49] px-5 py-2.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#10355B] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "กำลังส่งแผนงานฉบับแก้ไข..." : "ส่งแผนงานฉบับแก้ไข"}
          </button>
        </div>
      </form>
    </section>
  );
}
