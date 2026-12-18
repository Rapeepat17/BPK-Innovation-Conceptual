interface TrackingEmptyStateProps {
  query: string;
  onReset: () => void;
}

export default function TrackingEmptyState({
  query,
  onReset,
}: TrackingEmptyStateProps) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-[#F5F6F8]/60 p-10 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white text-[#142B49] shadow-2xs">
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
      </div>

      <h3 className="mt-4 text-base font-bold text-[#1B2D40]">
        ไม่พบผลงานที่ตรงกับ &ldquo;{query}&rdquo;
      </h3>
      <p className="mt-1.5 text-sm text-[#64748B]">
        กรุณาตรวจสอบรหัสโครงการ (เช่น QC-2026-001) หรือลองค้นหาด้วยชื่อหน่วยงานหรือคำสำคัญอื่น
      </p>

      <button
        type="button"
        onClick={onReset}
        className="mt-5 cursor-pointer rounded-xl bg-[#142B49] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1D3B60] active:scale-[0.98]"
      >
        ล้างคำค้นหา
      </button>
    </div>
  );
}
