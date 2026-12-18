import { Link } from "react-router-dom";

interface SubmissionBannerCardProps {
  authTarget: string;
}

export default function SubmissionBannerCard({
  authTarget,
}: SubmissionBannerCardProps) {
  return (
    <div className="bpk-executive-surface relative overflow-hidden p-6 text-white sm:p-7">
      {/* Top Ruby Red & Champagne Gold Accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#C62845] via-[#C62845]/80 to-[#C5A46D]"
      />

      <div className="relative z-10">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold text-white/95">
          <span className="h-1.5 w-1.5 rounded-full bg-[#C62845]" />
          PDCA Quality Center
        </span>

        <h2 className="mt-4 text-xl font-bold tracking-tight text-white sm:text-[22px]">
          ส่งผลงานพัฒนาคุณภาพออนไลน์
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          เข้าสู่ระบบเพื่อส่งแผนงานและติดตามความคืบหน้า PDCA ของหน่วยงาน
          หรือตรวจสอบสถานะผลงานได้ทันที
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            to={authTarget}
            className="inline-flex items-center gap-2 rounded-xl bg-[#C62845] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#A91F39] focus-visible:ring-2 focus-visible:ring-[#C5A46D] focus-visible:outline-none active:scale-[0.98]"
          >
            <span>เข้าสู่ระบบส่งผลงาน</span>
            <span aria-hidden="true">→</span>
          </Link>

          <Link
            to="/#tracking"
            onClick={(e) => {
              const target = document.getElementById("tracking");
              if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: "smooth" });
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white transition hover:border-white/40 hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:outline-none active:scale-[0.98]"
          >
            <span>ตรวจสอบสถานะผลงาน</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
