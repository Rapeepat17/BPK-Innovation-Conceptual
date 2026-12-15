import SectionHeader from "../../../../components/public/SectionHeader";

export interface PortfolioItem {
  id: number | string;
  projectCode: string;
  title: string;
  departmentName: string;
  projectType?: string;
  fiscalYear?: number;
  summary?: string;
}

interface PortfolioSectionProps {
  items?: PortfolioItem[];
}

export default function PortfolioSection({
  items = [],
}: PortfolioSectionProps) {
  return (
    <section
      id="portfolio"
      className="scroll-mt-20 border-t border-[#102A50]/[0.06] bg-white py-16 text-[#0F1C33] sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader
          eyebrow="คลังความรู้และนวัตกรรมองค์กร"
          title="คลังผลงานคุณภาพ"
          description="รวบรวมและเผยแพร่ผลงานพัฒนาคุณภาพและนวัตกรรมที่ผ่านการพิจารณาและปิดโครงการ เพื่อใช้เป็นแหล่งเรียนรู้และต่อยอดภายในโรงพยาบาล"
          badge={
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C59B43]/30 bg-[#FBF6EC] px-4 py-2 text-xs font-semibold text-[#8C691F] tabular-nums">
              <svg
                className="h-4 w-4 text-[#C59B43]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
              </svg>
              <span>เผยแพร่แล้ว {items.length} ผลงาน</span>
            </div>
          }
        />

        {items.length > 0 ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <article
                key={item.id}
                className="bpk-card-interactive flex flex-col justify-between p-6"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full border border-[#C59B43]/35 bg-[#FBF6EC] px-3 py-0.5 text-xs font-bold text-[#8C691F]">
                      {item.projectCode}
                    </span>
                    {item.fiscalYear && (
                      <span className="text-xs font-semibold text-[#5B6B82] tabular-nums">
                        ปี {item.fiscalYear}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3.5 text-base font-bold leading-snug text-[#0F1C33]">
                    {item.title}
                  </h3>

                  {item.summary && (
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#5B6B82]">
                      {item.summary}
                    </p>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs text-[#5B6B82]">
                  <span className="font-semibold text-[#102A50]">
                    {item.departmentName}
                  </span>
                  {item.projectType && (
                    <span className="rounded-full bg-[#F6F8FC] px-2.5 py-0.5 font-medium text-[#5B6B82]">
                      {item.projectType}
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-3xl border border-[#102A50]/[0.07] bg-gradient-to-br from-[#FAFBFD] via-white to-[#FDFBF6] px-6 py-14 text-center shadow-[0_12px_32px_-16px_rgba(10,27,54,0.08)] sm:px-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FBF6EC] text-[#9E7829] ring-1 ring-[#C59B43]/25">
              <svg
                className="h-6 w-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
                <path d="M8 7h8" />
                <path d="M8 11h6" />
              </svg>
            </div>

            <h3 className="mt-4 text-lg font-bold text-[#0F1C33]">
              ยังไม่มีผลงานคุณภาพที่เผยแพร่ในคลังข้อมูล
            </h3>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-[#5B6B82]">
              ผลงานพัฒนาคุณภาพและนวัตกรรมที่ผ่านการพิจารณาครบวงจร PDCA และปิดโครงการสมบูรณ์แล้ว
              จะถูกนำมาจัดแสดงในส่วนนี้เพื่อเผยแพร่และแลกเปลี่ยนเรียนรู้ระดับองค์กร
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#tracking"
                onClick={(e) => {
                  const target = document.getElementById("tracking");
                  if (target) {
                    e.preventDefault();
                    target.scrollIntoView({ behavior: "smooth" });
                  }
                }}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-[#102A50] shadow-2xs transition hover:border-[#C59B43]/50 hover:bg-[#FBF6EC] active:scale-[0.98]"
              >
                <svg
                  className="h-3.5 w-3.5 text-[#9E7829]"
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
                <span>ตรวจสอบสถานะโครงการ</span>
              </a>

              <a
                href="#dashboard"
                onClick={(e) => {
                  const target = document.getElementById("dashboard");
                  if (target) {
                    e.preventDefault();
                    target.scrollIntoView({ behavior: "smooth" });
                  }
                }}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#0A1B36] to-[#16386B] px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-[#0A1B36]/20 transition hover:brightness-110 active:scale-[0.98]"
              >
                <span>ดูภาพรวมแดชบอร์ด</span>
                <span aria-hidden="true" className="text-[#E2C275]">
                  →
                </span>
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
