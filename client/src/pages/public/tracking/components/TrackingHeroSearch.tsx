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
    <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
      <p className="text-xs font-medium tracking-wide text-slate-300 sm:text-sm">
        ตรวจสอบสถานะสาธารณะ{" "}
        <span className="mx-1.5 text-slate-500">/</span>{" "}
        <span className="font-semibold text-sky-400">ไม่ต้องเข้าสู่ระบบ</span>
      </p>

      <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-4xl">
        ค้นหาและตรวจสอบสถานะผลงานพัฒนาคุณภาพ
      </h2>

      <p className="mx-auto mt-3 max-w-2xl text-xs leading-relaxed text-slate-300 sm:text-sm">
        ค้นหาสถานะปัจจุบัน ความคืบหน้าตามวงจร PDCA กำหนดการนัดหมาย และเปิดดูเอกสาร
        PDF ได้ทันที
      </p>

      <div className="mx-auto mt-8 max-w-2xl">
        <div className="relative flex items-center overflow-hidden rounded-2xl border border-white/20 bg-white shadow-xl shadow-slate-950/30 focus-within:ring-2 focus-within:ring-sky-400">
          <span className="pointer-events-none flex items-center pl-4 text-slate-400 sm:pl-5">
            <svg
              className="h-5 w-5"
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
            placeholder="กรอกรหัสโครงการ (เช่น QC-2569-001) หรือ ชื่อโครงการ..."
            aria-label="ค้นหารหัสโครงการหรือชื่อโครงการ"
            className="w-full bg-transparent px-3.5 py-4 text-sm text-slate-900 placeholder-slate-400 focus:outline-none sm:text-base"
          />

          {query && (
            <button
              type="button"
              onClick={() => onChangeQuery("")}
              aria-label="ล้างคำค้นหา"
              className="mr-3 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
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
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="text-slate-300">ลองค้นหา:</span>
          {QUICK_SEARCH_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => onSelectTag(tag)}
              className={`cursor-pointer rounded-lg border px-2.5 py-1 font-medium transition ${
                query.trim().toLowerCase() === tag.toLowerCase()
                  ? "border-sky-400 bg-sky-500/25 text-white"
                  : "border-white/15 bg-white/10 text-slate-200 hover:bg-white/20"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
