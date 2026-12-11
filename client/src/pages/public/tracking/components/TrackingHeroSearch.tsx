import SectionHeader from "../../../../components/public/SectionHeader";
import { QUICK_SEARCH_TAGS } from "./trackingData";

interface TrackingHeroSearchProps {
  query: string;
  onChangeQuery: (value: string) => void;
  onSelectTag: (tag: string) => void;
}

export default function TrackingHeroSearch({
  query,
  onChangeQuery,
  onSelectTag,
}: TrackingHeroSearchProps) {
  return (
    <div>
      <SectionHeader
        eyebrow="ตรวจสอบสถานะสาธารณะ"
        title="ค้นหาและตรวจสอบสถานะผลงานพัฒนาคุณภาพ"
        description="ค้นหาด้วยรหัสโครงการ ชื่อโครงการ หรือหน่วยงาน เพื่อดูสถานะ PDCA ปัจจุบัน กำหนดการนัดหมาย และเอกสาร PDF"
        badge={
          <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200/90 bg-slate-50/90 px-3.5 py-2 text-xs font-medium text-slate-600">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-sky-500" />
            </span>
            <span>ค้นหาจากรหัส / ชื่อ / หน่วยงาน</span>
          </div>
        }
      />

      {/* Unified Search Panel */}
      <div className="mt-8 rounded-2xl border border-slate-200/80 bg-gradient-to-br from-white via-sky-50/45 to-blue-50/60 p-4 sm:p-5">
        <div className="relative flex items-center overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs transition-all duration-200 focus-within:border-[#0b1f3b] focus-within:shadow-md focus-within:shadow-slate-900/5 focus-within:ring-2 focus-within:ring-[#0b1f3b]/10">
          <span className="pointer-events-none flex items-center pl-4 text-slate-400">
            <svg
              className="h-5 w-5 text-[#0b1f3b]/60"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </span>

          <input
            type="text"
            value={query}
            onChange={(e) => onChangeQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape" && query) {
                onChangeQuery("");
              }
            }}
            placeholder="กรอกรหัสโครงการ (เช่น QC-2569-001) ชื่อโครงการ หรือหน่วยงาน..."
            aria-label="ค้นหารหัสโครงการ ชื่อโครงการ หรือหน่วยงาน"
            className="w-full bg-transparent px-3.5 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none sm:py-3.5 sm:text-[15px]"
          />

          {query && (
            <button
              type="button"
              onClick={() => onChangeQuery("")}
              aria-label="ล้างคำค้นหา"
              title="กด Esc เพื่อล้าง"
              className="mr-2 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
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
          )}

          <button
            type="button"
            onClick={() => onChangeQuery(query.trim())}
            className="mr-1.5 hidden shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#071c3a] to-[#12396b] px-5 py-2 text-xs font-semibold text-white shadow-xs transition hover:from-[#0b2750] hover:to-[#184885] sm:inline-flex"
          >
            <span>ค้นหา</span>
          </button>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 px-0.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-slate-500">คำค้นหาแนะนำ:</span>
            {QUICK_SEARCH_TAGS.map((tag) => {
              const isSelected =
                query.trim().toLowerCase() === tag.toLowerCase();
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onSelectTag(tag)}
                  className={`cursor-pointer rounded-lg border px-3 py-1 font-medium transition-all duration-150 ${
                    isSelected
                      ? "border-[#0b1f3b] bg-[#0b1f3b] text-white shadow-2xs"
                      : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:text-blue-700"
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>

          {query.trim() && (
            <button
              type="button"
              onClick={() => onChangeQuery("")}
              className="cursor-pointer text-xs font-semibold text-blue-700 transition hover:text-blue-900"
            >
              ล้างคำค้นหา (Esc)
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
