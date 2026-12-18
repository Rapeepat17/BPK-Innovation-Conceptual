import { useRef, useState } from "react";
import type { AiStatusResponse } from "../../../../types/userProject";

interface AbstractUploadCardProps {
  selectedFile: File | null;
  aiStatus: AiStatusResponse | null;
  isExtracting: boolean;
  extractionMeta: {
    extractionSource: "LLM" | "RULE_FALLBACK";
    modelName: string;
    durationMs: number;
  } | null;
  extractError: string | null;
  onSelectFile: (file: File) => void;
  onClearFile: () => void;
  onReExtract: () => void;
}

const ACCEPTED_EXTENSIONS = [".pdf", ".docx", ".doc"];
const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024;

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function AbstractUploadCard({
  selectedFile,
  aiStatus,
  isExtracting,
  extractionMeta,
  extractError,
  onSelectFile,
  onClearFile,
  onReExtract,
}: AbstractUploadCardProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const validateAndPick = (file: File | undefined) => {
    if (!file) return;
    setLocalError(null);

    const lower = file.name.toLowerCase();
    const hasValidExt = ACCEPTED_EXTENSIONS.some((ext) => lower.endsWith(ext));
    if (!hasValidExt) {
      setLocalError("รองรับเฉพาะไฟล์ .pdf, .docx และ .doc เท่านั้น");
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setLocalError("ขนาดไฟล์ต้องไม่เกิน 15 MB");
      return;
    }

    onSelectFile(file);
  };

  const displayError = localError || extractError;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
          <svg
            className="h-4 w-4 text-indigo-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z"
            />
          </svg>
          <span>
            อัปโหลดไฟล์บทคัดย่อ <span className="text-rose-500">*</span>
          </span>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
            aiStatus?.configured
              ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
              : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              aiStatus?.configured ? "bg-emerald-500" : "bg-amber-500"
            }`}
          />
          {aiStatus?.configured
            ? "AI พร้อมใช้งาน"
            : "โหมดสกัดข้อความอัตโนมัติ"}
        </span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx,.doc"
        className="hidden"
        onChange={(e) => {
          validateAndPick(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      {!selectedFile ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            validateAndPick(e.dataTransfer.files?.[0]);
          }}
          className={`flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition ${
            isDragging
              ? "border-indigo-400 bg-indigo-50/50"
              : "border-slate-200 bg-slate-50/40 hover:border-indigo-300 hover:bg-slate-50"
          }`}
        >
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200">
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.8}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m6.75 12l-3-3m0 0l-3 3m3-3v6m-1.5-15H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
              />
            </svg>
          </div>
          <p className="text-sm font-semibold text-slate-700">
            คลิกเพื่อเลือกไฟล์บทคัดย่อ
          </p>
          <p className="mt-1 text-xs text-slate-500">
            รองรับไฟล์ .pdf, .docx, .doc (ขนาดไม่เกิน 15 MB) หรือลากไฟล์มาวางที่นี่
          </p>
        </button>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
                {isExtracting ? (
                  <svg
                    className="h-5 w-5 animate-spin"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                    />
                  </svg>
                ) : (
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.8}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
                    />
                  </svg>
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-800">
                  {selectedFile.name}
                </p>
                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span>{formatFileSize(selectedFile.size)}</span>
                  {isExtracting && (
                    <span className="font-medium text-indigo-600">
                      AI กำลังอ่านและวิเคราะห์ข้อมูลโครงการ...
                    </span>
                  )}
                  {!isExtracting && extractionMeta && (
                    <span className="inline-flex items-center rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200">
                      {extractionMeta.extractionSource === "LLM"
                        ? `วิเคราะห์ด้วย AI (${(extractionMeta.durationMs / 1000).toFixed(1)}s)`
                        : "สกัดข้อความอัตโนมัติ (Fallback)"}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isExtracting}
                onClick={onReExtract}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <svg
                  className={`h-3.5 w-3.5 ${isExtracting ? "animate-spin" : ""}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
                  />
                </svg>
                วิเคราะห์ใหม่
              </button>
              <button
                type="button"
                disabled={isExtracting}
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                เปลี่ยนไฟล์
              </button>
              <button
                type="button"
                disabled={isExtracting}
                onClick={onClearFile}
                aria-label="ลบไฟล์"
                className="inline-flex items-center justify-center rounded-lg border border-rose-200 bg-white p-1.5 text-[#C62845] transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.8}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {displayError && (
        <p className="rounded-xl border border-[#C62845]/25 bg-[#FCECEF] px-3.5 py-2 text-xs text-[#C62845]">
          {displayError}
        </p>
      )}
    </div>
  );
}
