import SectionHeader from "../../../../components/public/SectionHeader";

export default function PdcaHeader() {
  return (
    <SectionHeader
      eyebrow="มาตรฐานกระบวนการคุณภาพ"
      title="Workflow การดำเนินงาน 4 ขั้นตอน (PDCA)"
      description="คลิกเลือกแต่ละขั้นตอนเพื่อดูรายละเอียดกระบวนการทำงาน เงื่อนไข และผลการพิจารณา"
      badge={
        <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200/90 bg-slate-50/90 px-3.5 py-2 text-xs font-medium text-slate-600">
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
      }
    />
  );
}
