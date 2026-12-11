interface TrackingEmptyStateProps {
  query: string;
  onReset: () => void;
}

export default function TrackingEmptyState({
  query,
  onReset,
}: TrackingEmptyStateProps) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
        <svg
          className="h-6 w-6"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
      </div>

      <h3 className="mt-4 text-base font-bold text-slate-900">
        ไม่พบผลงานที่ตรงกับ &ldquo;{query}&rdquo;
      </h3>
      <p className="mt-1.5 text-sm text-slate-500">
        กรุณาตรวจสอบรหัสโครงการ (เช่น QC-2569-001) หรือลองค้นหาด้วยชื่อหน่วยงาน/คำสำคัญอื่น
      </p>

      <button
        type="button"
        onClick={onReset}
        className="mt-5 cursor-pointer rounded-xl bg-[#0b1f3b] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#12396b]"
      >
        แสดงรายการตัวอย่างทั้งหมด
      </button>
    </div>
  );
}
