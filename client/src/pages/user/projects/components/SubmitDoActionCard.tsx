import { useRef, useState } from "react";
import { submitMyProjectDoStage } from "../../../../services/userProjectService";
import type { MyProjectDetail } from "../../../../types/userProject";
import { formatFileSize } from "../../../../utils/projectHelpers";

interface SubmitDoActionCardProps {
  project: MyProjectDetail;
  onSubmitted: (updated: MyProjectDetail) => void;
}

const MAX_FILES = 10;

export default function SubmitDoActionCard({
  project,
  onSubmitted,
}: SubmitDoActionCardProps) {
  const cycle = project.latestCycle;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!cycle || cycle.currentStage !== "DO" || project.isOwner === false) {
    return null;
  }

  const handleFilesPicked = (pickedList: FileList | null) => {
    if (!pickedList || pickedList.length === 0) return;
    setError(null);

    const incoming = Array.from(pickedList);
    setSelectedFiles((prev) => {
      const merged = [...prev];
      for (const file of incoming) {
        const alreadyExists = merged.some(
          (f) =>
            f.name === file.name &&
            f.size === file.size &&
            f.lastModified === file.lastModified
        );
        if (!alreadyExists) {
          merged.push(file);
        }
      }
      if (merged.length > MAX_FILES) {
        setError(`อัปโหลดได้สูงสุด ${MAX_FILES} ไฟล์ต่อครั้ง`);
        return merged.slice(0, MAX_FILES);
      }
      return merged;
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleRemoveFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, idx) => idx !== index));
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (selectedFiles.length === 0) {
      setError(
        "กรุณาเลือกไฟล์ผลงานฉบับเต็มอย่างน้อย 1 ไฟล์ (PDF, PPT, PPTX หรือ DOCX)"
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const updated = await submitMyProjectDoStage(project.projectId, {
        files: selectedFiles,
        note,
      });
      setSelectedFiles([]);
      setNote("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      onSubmitted(updated);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "ไม่สามารถส่งผลงานฉบับเต็มได้ กรุณาลองใหม่อีกครั้ง"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="rounded-2xl border border-emerald-200/80 bg-white p-5 shadow-2xs sm:p-6">
      <div className="space-y-1">
        <p className="text-xs font-semibold text-emerald-600">
          Step 2: DO · ดำเนินงานและส่งผลงานฉบับเต็ม
        </p>
        <h2 className="text-base font-bold text-slate-900 sm:text-lg">
          อัปโหลดผลงานฉบับเต็มเพื่อส่งต่อให้ Working Team ประเมินผล (STUDY)
        </h2>
        <p className="text-xs text-slate-500">
          รองรับไฟล์รายงานหรือสไลด์นำเสนอ (.pdf, .ppt, .pptx, .docx) ได้หลายไฟล์
          (สูงสุด {MAX_FILES} ไฟล์, ไฟล์ละไม่เกิน 15 MB)
        </p>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 space-y-4">
        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50 text-emerald-600">
                <svg
                  className="h-5 w-5"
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

              <div>
                <p className="text-xs font-bold text-slate-800 sm:text-sm">
                  {selectedFiles.length > 0
                    ? `เลือกแล้ว ${selectedFiles.length} ไฟล์`
                    : "ยังไม่ได้เลือกไฟล์ผลงานฉบับเต็ม"}
                </p>
                <p className="text-[11px] text-slate-500">
                  เลือกได้หลายไฟล์พร้อมกันหรือกดเพิ่มไฟล์ทีละชุด (PDF, PPT, PPTX,
                  DOCX)
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {selectedFiles.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedFiles([])}
                  className="cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#C62845] transition hover:bg-rose-50"
                >
                  ล้างทั้งหมด
                </button>
              )}
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.ppt,.pptx,.docx,application/pdf,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={(e) => handleFilesPicked(e.target.files)}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50"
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
                {selectedFiles.length > 0 ? "เพิ่มไฟล์" : "เลือกไฟล์ผลงาน"}
              </button>
            </div>
          </div>

          {selectedFiles.length > 0 && (
            <ul className="mt-3 space-y-2 border-t border-slate-200/70 pt-3">
              {selectedFiles.map((file, idx) => (
                <li
                  key={`${file.name}-${file.size}-${file.lastModified}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-3 py-2"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-100 text-[11px] font-bold text-slate-600">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p
                        title={file.name}
                        className="truncate text-xs font-semibold text-slate-800"
                      >
                        {file.name}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {formatFileSize(file.size)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveFile(idx)}
                    className="shrink-0 cursor-pointer rounded-lg px-2 py-1 text-xs font-semibold text-[#C62845] transition hover:bg-rose-50"
                  >
                    ลบ
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <label
            htmlFor="do-submit-note"
            className="block text-xs font-bold text-slate-800"
          >
            สรุปผลการดำเนินงาน / หมายเหตุเพิ่มเติม (ไม่บังคับ)
          </label>
          <textarea
            id="do-submit-note"
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="เช่น ดำเนินการเก็บข้อมูลครบตามแผนแล้ว พร้อมแนบรายงานฉบับเต็มและสไลด์นำเสนอ..."
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 focus:outline-none sm:text-sm"
          />
        </div>

        {error && (
          <p className="text-xs font-semibold text-[#C62845]">{error}</p>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting || selectedFiles.length === 0}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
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
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
            {isSubmitting
              ? "กำลังส่งผลงาน..."
              : `ส่งผลงานฉบับเต็ม (${selectedFiles.length} ไฟล์) เข้าสู่ขั้นตอน STUDY`}
          </button>
        </div>
      </form>
    </section>
  );
}
