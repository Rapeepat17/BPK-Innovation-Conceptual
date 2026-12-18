import type { AdminHeroBannerItem } from "../../../../../types/adminHeroBanner";

interface HeroBannerCardProps {
  banner: AdminHeroBannerItem;
  index: number;
  totalCount: number;
  isBusy: boolean;
  onEdit: (banner: AdminHeroBannerItem) => void;
  onDelete: (banner: AdminHeroBannerItem) => void;
  onToggleActive: (banner: AdminHeroBannerItem) => void;
  onMove: (index: number, direction: "up" | "down") => void;
}

export default function HeroBannerCard({
  banner,
  index,
  totalCount,
  isBusy,
  onEdit,
  onDelete,
  onToggleActive,
  onMove,
}: HeroBannerCardProps) {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition hover:border-slate-300">
      <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
        <img
          src={banner.imageUrl}
          alt={banner.altText || banner.title}
          className={`h-full w-full object-cover transition ${
            banner.isActive ? "" : "opacity-50 grayscale"
          }`}
        />

        <span className="absolute top-2.5 left-2.5 rounded-lg bg-slate-900/80 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-xs">
          ลำดับ #{index + 1}
        </span>

        <span
          className={`absolute top-2.5 right-2.5 rounded-full px-2.5 py-1 text-xs font-semibold backdrop-blur-xs ${
            banner.isActive
              ? "bg-emerald-500/90 text-white"
              : "bg-slate-700/80 text-slate-100"
          }`}
        >
          {banner.isActive ? "แสดงผล" : "ซ่อน"}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div>
          <h3 className="line-clamp-1 text-sm font-bold text-slate-900">
            {banner.title}
          </h3>
          <p className="mt-0.5 line-clamp-1 text-xs text-slate-400">
            {banner.altText || "ไม่มีคำอธิบาย"}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              disabled={isBusy || index === 0}
              onClick={() => onMove(index, "up")}
              title="เลื่อนขึ้น"
              className="cursor-pointer rounded-lg border border-slate-200 p-1.5 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="m18 15-6-6-6 6" />
              </svg>
            </button>
            <button
              type="button"
              disabled={isBusy || index === totalCount - 1}
              onClick={() => onMove(index, "down")}
              title="เลื่อนลง"
              className="cursor-pointer rounded-lg border border-slate-200 p-1.5 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
          </div>

          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onToggleActive(banner)}
              className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-semibold transition disabled:opacity-50 ${
                banner.isActive
                  ? "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
              }`}
            >
              {banner.isActive ? "ซ่อน" : "แสดง"}
            </button>

            <button
              type="button"
              disabled={isBusy}
              onClick={() => onEdit(banner)}
              className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              แก้ไข
            </button>

            <button
              type="button"
              disabled={isBusy}
              onClick={() => onDelete(banner)}
              className="cursor-pointer rounded-lg border border-[#C62845]/25 bg-[#FCECEF] px-2.5 py-1 text-xs font-semibold text-[#C62845] transition hover:bg-rose-100 disabled:opacity-50"
            >
              ลบ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
