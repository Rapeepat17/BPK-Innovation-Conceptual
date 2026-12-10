import { Link } from "react-router-dom";
import SmokeBackground from "./SmokeBackground";

export default function AuthWelcomePanel() {
  return (
    <section className="relative flex min-h-[240px] flex-col items-center justify-center overflow-hidden bg-[#060c22] p-10 text-center text-white sm:p-12 md:col-span-5 md:min-h-[560px]">
      <SmokeBackground />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#060c22]/25 via-transparent to-[#060c22]/50" />
      <div className="absolute inset-x-0 top-0 z-10 h-1 bg-red-600" />

      <Link
        to="/"
        className="absolute top-6 left-6 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur-xs transition hover:bg-white/20 hover:text-white"
      >
        ← กลับหน้าแรก
      </Link>

      <div className="relative z-10 max-w-sm px-2">
        <p className="text-[11px] font-semibold tracking-[0.28em] text-blue-200/80 uppercase">
          BPK &amp; DPK Innovation
        </p>
        <h2 className="mt-3 text-4xl font-bold tracking-[0.08em] text-white sm:text-[42px]">
          WELCOME
        </h2>
        <div className="mx-auto my-5 h-[2px] w-10 rounded-full bg-red-500" />
        <p className="text-sm font-light leading-relaxed text-slate-200/90">
          แพลตฟอร์มบริหารจัดการนวัตกรรมและพัฒนาคุณภาพ
        </p>
      </div>
    </section>
  );
}
