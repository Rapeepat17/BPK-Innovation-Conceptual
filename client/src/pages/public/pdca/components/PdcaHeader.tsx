import SectionHeader from "../../../../components/public/SectionHeader";

export default function PdcaHeader() {
  return (
    <SectionHeader
      eyebrow="มาตรฐานกระบวนการคุณภาพ"
      title="Workflow การดำเนินงาน 4 ขั้นตอน (PDCA)"
      description="คลิกเลือกแต่ละขั้นตอนเพื่อดูรายละเอียดกระบวนการทำงาน เงื่อนไข และผลการพิจารณาในแต่ละระยะ"
      badge={
        <div className="inline-flex w-fit items-center gap-2.5 rounded-full border border-[#C5A46D]/30 bg-[#FCECEF] px-4 py-2 text-xs font-semibold text-[#C62845] shadow-2xs">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#C5A46D]/15 text-[#C62845]">
            <svg
              className="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          </span>
          <span>ควบคุมลำดับขั้นตอนทีละขั้น</span>
        </div>
      }
    />
  );
}
