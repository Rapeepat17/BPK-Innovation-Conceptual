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
    <div className="mx-auto max-w-5xl text-center">
      <p className="text-xs font-semibold tracking-wider text-sky-300 uppercase">
        ตรวจสอบสถานะสาธารณะ
      </p>
      <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
        ค้นหาและตรวจสอบสถานะผลงานพัฒนาคุณภาพ
      </h2>
      <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
        ค้นหาด้วยรหัสโครงการ ชื่อโครงการ หรือหน่วยงาน เพื่อดูสถานะ PDCA ปัจจุบัน กำหนดการนัดหมาย และเอกสาร PDF
      </p>

      {/* Centered Search Input */}
      <div className="mx-auto mt-5 max-w-4xl">
        <div className="relative flex items-center overflow-hidden rounded-2xl border border-white/15 bg-white p-1.5 shadow-lg shadow-slate-950/25 transition-all duration-200 focus-within:ring-3 focus-within:ring-sky-400/40">
          <span className="pointer-events-none flex items-center pl-3 text-slate-400">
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
            className="w-full bg-transparent px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none sm:text-[15px]"
          />

          {query && (
            <button
              type="button"
              onClick={() => onChangeQuery("")}
              aria-label="ล้างคำค้นหา"
              title="กด Esc เพื่อล้าง"
              className="mr-1.5 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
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
            className="hidden shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#0b1f3b] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700 sm:inline-flex"
          >
            <span>ค้นหา</span>
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="font-medium text-slate-300">คำค้นหาแนะนำ:</span>
          {QUICK_SEARCH_TAGS.map((tag) => {
            const isSelected =
              query.trim().toLowerCase() === tag.toLowerCase();
            return (
              <button
                key={tag}
                type="button"
                onClick={() => onSelectTag(tag)}
                className={`cursor-pointer rounded-full border px-3 py-1 font-medium transition-all duration-150 ${
                  isSelected
                    ? "border-white bg-white text-[#0b1f3b] shadow-2xs"
                    : "border-white/15 bg-white/10 text-slate-200 hover:bg-white/20 hover:text-white"
                }`}
              >
                {tag}
              </button>
            );
          })}

          {query.trim() && (
            <button
              type="button"
              onClick={() => onChangeQuery("")}
              className="ml-1 cursor-pointer text-xs font-semibold text-sky-300 transition hover:text-white"
            >
              ล้างคำค้นหา (Esc)
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
