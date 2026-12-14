import { Link } from "react-router-dom";

interface SubmissionBannerCardProps {
  authTarget: string;
}

export default function SubmissionBannerCard({
  authTarget,
}: SubmissionBannerCardProps) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#06132b] via-[#0b2248] to-[#142042] p-6 text-white shadow-[0_14px_35px_-12px_rgba(7,28,58,0.45)]">
      <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-red-500/18 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-12 left-8 h-36 w-36 rounded-full bg-sky-400/18 blur-2xl" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)",
          backgroundSize: "18px 18px",
        }}
      />

      <div className="relative z-10">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold text-sky-200 backdrop-blur-xs">
          <svg
            className="h-3.5 w-3.5 text-red-400"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
          </svg>
          PDCA Quality Center
        </span>

        <h2 className="mt-4 text-xl font-bold tracking-tight text-white">
          ส่งผลงานพัฒนาคุณภาพออนไลน์
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
          เช็คสถานะผลงานแบบเรียลไทม์ หรือเข้าสู่ระบบเพื่อส่งแผนงาน PDCA ของหน่วยงาน
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Link
            to={authTarget}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-slate-900 shadow-sm transition hover:bg-slate-100"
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
            className="inline-flex items-center rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-xs transition hover:bg-white/20"
          >
            เช็คสถานะผลงาน
          </Link>
        </div>
      </div>
    </div>
  );
}
