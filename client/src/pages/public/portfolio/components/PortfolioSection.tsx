export default function PortfolioSection() {
  return (
    <section
      id="portfolio"
      className="scroll-mt-20 border-t border-slate-200/70 bg-white py-14 text-slate-900 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="rounded-3xl border border-slate-200/80 bg-slate-50/60 p-8 shadow-xs sm:p-10">
          <p className="text-xs font-semibold tracking-wide text-red-600">
            คลังความรู้และนวัตกรรมองค์กร
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            คลังผลงานคุณภาพ
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            รวบรวมผลงานนวัตกรรมที่ผ่านการพิจารณาและเผยแพร่ (อยู่ระหว่างเตรียมข้อมูลเพิ่มเติม)
          </p>
        </div>
      </div>
    </section>
  );
}
