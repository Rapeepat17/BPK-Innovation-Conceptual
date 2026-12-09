export default function PdcaHeader() {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p className="text-xs font-bold tracking-wide text-red-600">
          มาตรฐานกระบวนการคุณภาพ
        </p>
        <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Workflow การดำเนินงาน 4 ขั้นตอน (PDCA)
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          คลิกเลือกแต่ละขั้นตอนเพื่อดูรายละเอียดกระบวนการทำงานและเงื่อนไขการผ่านสู่ขั้นถัดไป
        </p>
      </div>

      <div className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 shadow-2xs">
        <svg
          className="h-4 w-4 text-red-500"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="m9 12 2 2 4-4" />
        </svg>
        <span>ควบคุมลำดับขั้นตอนทีละขั้น</span>
      </div>
    </div>
  );
}
