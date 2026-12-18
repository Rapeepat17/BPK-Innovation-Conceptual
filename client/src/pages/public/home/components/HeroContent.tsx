import { Link } from "react-router-dom";

interface HeroContentProps {
  authTarget: string;
}

export default function HeroContent({ authTarget }: HeroContentProps) {
  return (
    <div className="lg:col-span-5">
      <p className="text-xs font-medium tracking-wide text-slate-300 sm:text-sm">
        โรงพยาบาลกรุงเทพภูเก็ต{" "}
        <span className="mx-1.5 text-slate-400">/</span>{" "}
        <span className="font-semibold text-[#C5A46D]">ศูนย์พัฒนาคุณภาพ</span>
      </p>

      <h1 className="mt-4 text-3xl font-bold leading-snug tracking-tight text-white sm:text-4xl lg:text-[42px] lg:leading-[1.2]">
        ระบบบริหารจัดการการ
        <br />
        ส่งผลงานพัฒนาคุณภาพ
      </h1>

      <p className="mt-5 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-[15px]">
        รองรับกระบวนการส่งผลงานคุณภาพโรงพยาบาล ตามวงจร PDCA 4 ขั้นตอนอย่างเป็นระบบ
        ตั้งแต่การส่งบทคัดย่อ การให้คำแนะนำแบบ Coaching ไปจนถึงการปิดโครงการสมบูรณ์
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-3.5">
        <Link
          to={authTarget}
          className="inline-flex items-center justify-center rounded-xl bg-[#C62845] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#A91F39]"
        >
          เข้าใช้งานระบบ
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
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:border-[#C5A46D]/60 hover:bg-white/15"
        >
          <svg
            className="h-4 w-4 text-[#C5A46D]"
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
          <span>เช็คสถานะผลงาน</span>
        </Link>
      </div>
    </div>
  );
}
