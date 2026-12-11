import bpkLogo from "../../assets/bpk-logo.png";

export default function PublicFooter() {
  return (
    <footer className="border-t border-white/10 bg-[#060c22] text-white">
      <div className="mx-auto flex max-w-[1360px] flex-col items-start justify-between gap-4 px-6 py-6 sm:flex-row sm:items-center lg:px-10">
        <div className="flex items-center gap-3.5">
          <div className="flex shrink-0 items-center justify-center rounded-lg bg-white px-2.5 py-1.5">
            <img
              src={bpkLogo}
              alt="Bangkok Hospital Phuket"
              className="h-7 w-auto object-contain"
            />
          </div>
          <div>
            <p className="text-sm font-bold tracking-tight text-white">
              BPK Innovation Conceptual
            </p>
            <p className="text-xs text-slate-400">
              ระบบบริหารจัดการผลงานพัฒนาคุณภาพโรงพยาบาล
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-400">
          ศูนย์พัฒนาคุณภาพ โรงพยาบาลกรุงเทพภูเก็ต · ระบบบริหารจัดการผลงาน PDCA
        </p>
      </div>
    </footer>
  );
}
