interface TrackingHeroSearchProps {
  query: string;
  onChangeQuery: (value: string) => void;
  resultCount: number;
  isLoading: boolean;
}

export default function TrackingHeroSearch({
  query,
  onChangeQuery,
  resultCount,
  isLoading,
}: TrackingHeroSearchProps) {
  const hasQuery = query.trim().length > 0;

  return (
    <div className="mx-auto max-w-4xl text-center">
      {/* Eyebrow Pill with Ruby Red accent */}
      <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1 text-xs font-semibold tracking-wide text-[#C7D1E0] backdrop-blur-xs">
        <span className="h-1.5 w-1.5 rounded-full bg-[#D6294B]" />
        <span>ตรวจสอบสถานะสาธารณะ</span>
      </div>

      <h2 className="mt-3.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
        ค้นหาและตรวจสอบสถานะผลงานพัฒนาคุณภาพ
      </h2>
      <p className="mx-auto mt-2 max-w-3xl text-sm leading-relaxed text-[#C7D1E0] sm:text-[15px]">
        ค้นหาด้วยรหัสโครงการ ชื่อโครงการ หรือหน่วยงาน เพื่อดูสถานะ PDCA และรายละเอียดล่าสุด
      </p>

      {/* White Rounded Pill Search Input with Ruby Red Search CTA */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onChangeQuery(query.trim());
        }}
        className="mx-auto mt-6 max-w-3xl"
      >
        <div className="relative flex items-center gap-1.5 rounded-2xl bg-white p-1.5 pl-4 shadow-[0_18px_40px_-14px_rgba(6,14,34,0.65)] ring-1 ring-white/20 transition focus-within:ring-2 focus-within:ring-[#D6294B]">
          <span className="pointer-events-none flex items-center text-[#64748B]">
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
            className="min-w-0 flex-1 bg-transparent px-1.5 py-2.5 text-sm text-[#1B2D40] placeholder-[#94A3B8] focus:outline-none sm:text-[15px]"
          />

          {query && (
            <button
              type="button"
              onClick={() => onChangeQuery("")}
              className="shrink-0 cursor-pointer rounded-xl px-2.5 py-1.5 text-xs font-semibold text-[#64748B] transition hover:bg-[#F5F6F8] hover:text-[#1B2D40]"
            >
              ล้างคำค้นหา
            </button>
          )}

          <button
            type="submit"
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#D6294B] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#BE2040] focus-visible:ring-2 focus-visible:ring-[#142B49] focus-visible:outline-none active:scale-[0.98] sm:px-5 sm:text-sm"
          >
            <span>ค้นหา</span>
          </button>
        </div>

        {/* Result Count Pill */}
        {hasQuery && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-1 font-semibold text-emerald-200 tabular-nums">
              {isLoading ? (
                "กำลังค้นหา..."
              ) : (
                <>พบ {resultCount} โครงการ</>
              )}
            </span>
          </div>
        )}
      </form>
    </div>
  );
}
