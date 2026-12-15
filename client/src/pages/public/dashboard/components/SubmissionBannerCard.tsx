import { Link } from "react-router-dom";

interface SubmissionBannerCardProps {
  authTarget: string;
}

export default function SubmissionBannerCard({
  authTarget,
}: SubmissionBannerCardProps) {
  return (
    <div className="bpk-executive-surface relative overflow-hidden p-6 text-white sm:p-7">
      {/* Delicate Champagne Gold Top Accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#E2C275]/80 to-transparent"
      />

      {/* Soft Executive Gold Ambient Sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-16 h-52 w-52 rounded-full bg-[radial-gradient(circle,rgba(226,194,117,0.18)_0%,rgba(16,42,80,0)_70%)]"
      />

      <div className="relative z-10">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#E2C275]/30 bg-white/[0.07] px-3.5 py-1 text-xs font-semibold text-[#E2C275]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#E2C275]" />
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
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#0A1B36] shadow-md shadow-black/15 transition hover:bg-[#FBF6EC] focus-visible:ring-2 focus-visible:ring-[#E2C275] focus-visible:outline-none active:scale-[0.98]"
          >
            <span>เข้าสู่ระบบส่งผลงาน</span>
            <span aria-hidden="true" className="text-[#9E7829]">
              →
            </span>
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
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.08] px-5 py-2.5 text-xs font-semibold text-white transition hover:border-[#E2C275]/50 hover:bg-white/[0.14] focus-visible:ring-2 focus-visible:ring-[#E2C275] focus-visible:outline-none active:scale-[0.98]"
          >
            <span>ตรวจสอบสถานะผลงาน</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
