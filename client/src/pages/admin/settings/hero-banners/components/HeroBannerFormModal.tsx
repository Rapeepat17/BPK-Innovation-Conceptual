import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import type {
  AdminHeroBannerItem,
  CreateHeroBannerPayload,
  UpdateHeroBannerPayload,
} from "../../../../../types/adminHeroBanner";

interface HeroBannerFormModalProps {
  isOpen: boolean;
  mode: "create" | "edit";
  initialBanner: AdminHeroBannerItem | null;
  nextSortOrder: number;
  onClose: () => void;
  onCreate: (payload: CreateHeroBannerPayload) => Promise<void>;
  onUpdate: (bannerId: string, payload: UpdateHeroBannerPayload) => Promise<void>;
}

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

export default function HeroBannerFormModal({
  isOpen,
  mode,
  initialBanner,
  nextSortOrder,
  onClose,
  onCreate,
  onUpdate,
}: HeroBannerFormModalProps) {
  const [title, setTitle] = useState("");
  const [altText, setAltText] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [sortOrder, setSortOrder] = useState(1);
  const [isActive, setIsActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    setError(null);
    if (mode === "edit" && initialBanner) {
      setTitle(initialBanner.title);
      setAltText(initialBanner.altText ?? "");
      setImageUrl(initialBanner.imageUrl);
      setSortOrder(initialBanner.sortOrder);
      setIsActive(initialBanner.isActive);
    } else {
      setTitle("");
      setAltText("");
      setImageUrl("");
      setSortOrder(nextSortOrder);
      setIsActive(true);
    }
  }, [isOpen, mode, initialBanner, nextSortOrder]);

  if (!isOpen) {
    return null;
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("กรุณาเลือกไฟล์รูปภาพเท่านั้น (PNG, JPG, WebP)");
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError("ขนาดไฟล์รูปภาพต้องไม่เกิน 5 MB");
      return;
    }

    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError("กรุณาระบุชื่อรูปภาพ");
      return;
    }

    if (!imageUrl.trim()) {
      setError("กรุณาอัปโหลดรูปภาพ");
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "create") {
        await onCreate({
          title: title.trim(),
          altText: altText.trim() || undefined,
          imageUrl: imageUrl.trim(),
          sortOrder,
          isActive,
        });
      } else if (initialBanner) {
        await onUpdate(initialBanner.bannerId, {
          title: title.trim(),
          altText: altText.trim() || "",
          imageUrl: imageUrl.trim(),
          sortOrder,
          isActive,
        });
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "บันทึกข้อมูลรูปภาพไม่สำเร็จ");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-xs">
      <div className="w-full max-w-xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600">
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                <circle cx="9" cy="9" r="2" />
                <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
              </svg>
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {mode === "create" ? "เพิ่มรูปภาพหน้าแรก" : "แก้ไขรูปภาพหน้าแรก"}
              </h2>
              <p className="text-xs text-slate-500">
                รูปภาพจะแสดงในสไลด์หน้าแรกของระบบ
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl p-2 text-slate-400 transition hover:bg-slate-200/60 hover:text-slate-700"
            aria-label="ปิดหน้าต่าง"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="max-h-[80vh] space-y-4 overflow-y-auto px-6 py-5">
          {error && (
            <div className="rounded-xl border border-[#C62845]/25 bg-[#FCECEF] px-4 py-2.5 text-sm font-medium text-[#C62845]">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              ชื่อรูปภาพ <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              maxLength={255}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="ระบุชื่อรูปภาพ..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-3 focus:ring-blue-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              คำอธิบายรูปภาพ (Alt Text)
            </label>
            <input
              type="text"
              maxLength={255}
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="ระบุคำอธิบายรูปภาพ (ไม่บังคับ)..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-3 focus:ring-blue-100"
            />
          </div>

          {/* File Upload Only */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              รูปภาพ <span className="text-rose-500">*</span>
            </label>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-4 text-center transition hover:border-blue-400 hover:bg-blue-50/30">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <span className="text-xs font-semibold text-blue-600">
                คลิกเพื่อเลือกรูปภาพจากเครื่อง
              </span>
              <span className="mt-0.5 text-[11px] text-slate-400">
                รองรับ PNG, JPG, WebP (ไม่เกิน 5 MB)
              </span>
            </label>

            {imageUrl && (
              <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                <img
                  src={imageUrl}
                  alt={altText || title || "ตัวอย่างรูปภาพ"}
                  className="aspect-video w-full object-cover"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                ลำดับการแสดงผล
              </label>
              <input
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(Math.max(0, Number(e.target.value)))}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-3 focus:ring-blue-100"
              />
            </div>

            <div className="flex items-end pb-2">
              <label className="inline-flex cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-slate-700">
                  แสดงผลบนหน้าแรก
                </span>
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="cursor-pointer rounded-xl bg-[#142B49] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#1D3B60] disabled:opacity-60"
            >
              {submitting
                ? "กำลังบันทึก..."
                : mode === "create"
                ? "เพิ่มรูปภาพ"
                : "บันทึกการเปลี่ยนแปลง"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
