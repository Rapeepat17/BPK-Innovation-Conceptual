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
    <div className="mx-auto max-w-4xl text-center">
      <div className="inline-flex items-center gap-2 rounded-full border border-[#C5A46D]/30 bg-[#FCECEF] px-3.5 py-1 text-xs font-semibold tracking-wide text-[#C62845]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#C5A46D]" />
        <span>ตรวจสอบสถานะสาธารณะ</span>
      </div>

      <h2 className="mt-3.5 text-2xl font-bold tracking-tight text-[#1B2D40] sm:text-[30px]">
        ค้นหาและตรวจสอบสถานะผลงานพัฒนาคุณภาพ
      </h2>
      <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-[#64748B] sm:text-[15px]">
        ค้นหาด้วยรหัสโครงการ ชื่อโครงการ หรือหน่วยงาน เพื่อดูสถานะ PDCA ปัจจุบัน
        กำหนดการนัดหมาย และเอกสาร PDF
      </p>

      {/* Recessed Luxury Search Pill */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onChangeQuery(query.trim());
        }}
        className="mx-auto mt-6 max-w-3xl"
      >
        <div className="relative flex items-center gap-2 rounded-full border border-[#142B49]/12 bg-[#F5F6F8] p-1.5 shadow-inner transition-all duration-200 focus-within:border-[#C5A46D]/60 focus-within:bg-white focus-within:shadow-[0_14px_34px_-14px_rgba(10,27,54,0.18)] focus-within:ring-4 focus-within:ring-[#C5A46D]/15">
          <span className="pointer-events-none flex items-center pl-3.5 text-[#64748B]">
            <svg
              className="h-5 w-5 text-[#142B49]/70"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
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
            placeholder="กรอกรหัสโครงการ (เช่น QC-2026-001) ชื่อโครงการ หรือหน่วยงาน..."
            aria-label="ค้นหารหัสโครงการ ชื่อโครงการ หรือหน่วยงาน"
            className="min-w-0 flex-1 bg-transparent px-2 py-2.5 text-sm text-[#1B2D40] placeholder-[#64748B]/80 focus:outline-none sm:text-[15px]"
          />

          {query && (
            <button
              type="button"
              onClick={() => onChangeQuery("")}
              aria-label="ล้างคำค้นหา"
              title="กด Esc เพื่อล้าง"
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#64748B] transition hover:bg-slate-200/70 hover:text-[#1B2D40]"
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
            type="submit"
            className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[#142B49] hover:bg-[#1D3B60] px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-[#142B49]/20 transition hover:brightness-110 focus-visible:ring-2 focus-visible:ring-[#C5A46D]/50 focus-visible:outline-none active:scale-[0.98] sm:px-6 sm:text-sm"
          >
            <span>ค้นหา</span>
          </button>
        </div>

        {/* Suggested Search Chips */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="font-medium text-[#64748B]">คำค้นหาแนะนำ:</span>
          {QUICK_SEARCH_TAGS.map((tag) => {
            const isSelected =
              query.trim().toLowerCase() === tag.toLowerCase();
            return (
              <button
                key={tag}
                type="button"
                onClick={() => onSelectTag(tag)}
                className={`cursor-pointer rounded-full border px-3.5 py-1 font-medium transition-all duration-150 focus-visible:ring-2 focus-visible:ring-[#C5A46D]/40 focus-visible:outline-none ${
                  isSelected
                    ? "border-[#142B49] bg-[#142B49] text-white shadow-xs"
                    : "border-[#142B49]/10 bg-white text-[#64748B] hover:border-[#C5A46D]/50 hover:bg-[#FCECEF] hover:text-[#1B2D40]"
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
              className="ml-1 cursor-pointer text-xs font-semibold text-[#C62845] transition hover:text-[#142B49]"
            >
              ล้างคำค้นหา (Esc)
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
