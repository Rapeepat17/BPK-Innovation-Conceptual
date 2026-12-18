import { useEffect, useState } from "react";
import { AWARD_TIER_META, loadAwards, type AwardItem } from "../awardsData";

const INITIAL_VISIBLE_CARDS = 4;

export default function AwardsSection() {
  const [awards] = useState<AwardItem[]>(() =>
    loadAwards().filter((item) => item.isPublished)
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [visibleCards, setVisibleCards] = useState(INITIAL_VISIBLE_CARDS);
  const [activeAward, setActiveAward] = useState<AwardItem | null>(null);

  const total = awards.length;

  useEffect(() => {
    if (isPaused || total <= 1 || activeAward) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [isPaused, total, activeAward]);

  const handlePrev = () => {
    if (total === 0) return;
    setActiveIndex((prev) => (prev === 0 ? total - 1 : prev - 1));
  };

  const handleNext = () => {
    if (total === 0) return;
    setActiveIndex((prev) => (prev + 1) % total);
  };

  if (total === 0) {
    return null;
  }

  const prevIndex = (activeIndex - 1 + total) % total;
  const nextIndex = (activeIndex + 1) % total;
  const currentAward = awards[activeIndex];
  const prevAward = awards[prevIndex];
  const nextAward = awards[nextIndex];

  return (
    <section
      id="awards"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="scroll-mt-20 overflow-hidden border-t border-[#E2E8F0] bg-[#F5F6F8] py-14 text-[#1B2D40] sm:py-18"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Centered Header */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2">
            <span className="h-[3px] w-5 rounded-full bg-[#C62845]" />
            <p className="text-xs font-semibold tracking-wider text-[#C62845] uppercase">
              QUALITY &amp; INNOVATION AWARDS
            </p>
            <span className="h-[3px] w-5 rounded-full bg-[#C5A46D]" />
          </div>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#142B49] sm:text-[32px]">
            รางวัลและความภาคภูมิใจ
          </h2>
          <p className="mx-auto mt-1.5 max-w-xl text-sm text-[#64748B]">
            ผลงานพัฒนาคุณภาพและนวัตกรรมของโรงพยาบาลที่ได้รับรางวัลระดับองค์กรและระดับประเทศ
          </p>
        </div>

        {/* Center-Focus Coverflow Carousel (Wide Rectangular Cards) */}
        <div className="relative mx-auto mt-10 flex max-w-6xl items-center justify-center">
          {/* Left Peeking Card (Desktop/Tablet) */}
          {total > 1 && (
            <button
              type="button"
              onClick={handlePrev}
              aria-label="รางวัลก่อนหน้า"
              className="group relative z-10 -mr-20 hidden w-[36%] shrink-0 cursor-pointer overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white opacity-75 shadow-md transition-all duration-300 hover:opacity-95 md:block"
              style={{ transform: "scale(0.86)" }}
            >
              <AwardVisual award={prevAward} compact />
              <div className="px-4 py-3 text-left">
                <p className="truncate text-xs font-bold text-[#142B49]">
                  {prevAward.awardTitle}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-[#64748B]">
                  {prevAward.departmentName}
                </p>
              </div>
              <div className="absolute inset-0 bg-[#142B49]/15 transition group-hover:bg-[#142B49]/5" />
            </button>
          )}

          {/* Center Main Active Rectangular Card */}
          <article
            key={currentAward.id}
            onClick={() => setActiveAward(currentAward)}
            className="animate-pdca-enter relative z-20 w-full max-w-[680px] shrink-0 cursor-pointer overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_24px_56px_-18px_rgba(20,43,73,0.28)] ring-1 ring-[#142B49]/5 transition-transform duration-300 hover:-translate-y-1"
          >
            <div className="h-[3px] w-full bg-gradient-to-r from-[#142B49] via-[#D6294B] to-[#C5A46D]" />
            <AwardVisual award={currentAward} />

            <div className="px-5 py-4 sm:px-6 sm:py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                    AWARD_TIER_META[currentAward.awardTier].badgeClass
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      AWARD_TIER_META[currentAward.awardTier].dotClass
                    }`}
                  />
                  {AWARD_TIER_META[currentAward.awardTier].label}
                </span>

                <span className="rounded-lg border border-[#D6294B]/25 bg-[#FCECEF] px-2.5 py-0.5 text-[11px] font-bold text-[#D6294B]">
                  {currentAward.projectCode} · ปี {currentAward.year}
                </span>
              </div>

              <div className="mt-2.5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div className="min-w-0">
                  <h3 className="truncate text-base font-bold text-[#142B49] sm:text-lg">
                    {currentAward.awardTitle}
                  </h3>
                  <p className="mt-0.5 truncate text-xs font-medium text-[#64748B] sm:text-sm">
                    {currentAward.projectTitle} · {currentAward.departmentName}
                  </p>
                </div>

                <span className="shrink-0 text-xs font-semibold text-[#D6294B]">
                  ดูรายละเอียด →
                </span>
              </div>
            </div>
          </article>

          {/* Right Peeking Card (Desktop/Tablet) */}
          {total > 1 && (
            <button
              type="button"
              onClick={handleNext}
              aria-label="รางวัลถัดไป"
              className="group relative z-10 -ml-20 hidden w-[36%] shrink-0 cursor-pointer overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white opacity-75 shadow-md transition-all duration-300 hover:opacity-95 md:block"
              style={{ transform: "scale(0.86)" }}
            >
              <AwardVisual award={nextAward} compact />
              <div className="px-4 py-3 text-left">
                <p className="truncate text-xs font-bold text-[#142B49]">
                  {nextAward.awardTitle}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-[#64748B]">
                  {nextAward.departmentName}
                </p>
              </div>
              <div className="absolute inset-0 bg-[#142B49]/15 transition group-hover:bg-[#142B49]/5" />
            </button>
          )}

          {/* Left / Right Arrow Buttons */}
          {total > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="รางวัลก่อนหน้า"
                className="absolute left-1 top-1/2 z-30 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#E2E8F0] bg-white/95 text-[#142B49] shadow-lg transition hover:scale-105 hover:border-[#142B49] hover:bg-[#142B49] hover:text-white md:left-4"
              >
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>

              <button
                type="button"
                onClick={handleNext}
                aria-label="รางวัลถัดไป"
                className="absolute right-1 top-1/2 z-30 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#E2E8F0] bg-white/95 text-[#142B49] shadow-lg transition hover:scale-105 hover:border-[#142B49] hover:bg-[#142B49] hover:text-white md:right-4"
              >
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </>
          )}
        </div>

        {/* Pagination Dots */}
        {total > 1 && (
          <div className="mt-6 flex items-center justify-center gap-2">
            {awards.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                aria-label={`รางวัลที่ ${idx + 1}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                  idx === activeIndex
                    ? "w-7 bg-[#D6294B]"
                    : "w-2 bg-slate-300 hover:bg-[#142B49]/50"
                }`}
              />
            ))}
          </div>
        )}

        {/* 5-Column Award Cards Grid + "เพิ่มเติม" Button */}
        <div className="mx-auto mt-12 max-w-7xl">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="text-sm font-bold text-[#142B49] sm:text-base">
              รายการรางวัลทั้งหมด ({total})
            </h3>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {awards.slice(0, visibleCards).map((award) => {
              const tierMeta = AWARD_TIER_META[award.awardTier];
              return (
                <article
                  key={award.id}
                  onClick={() => setActiveAward(award)}
                  className="bpk-card-interactive group flex cursor-pointer flex-col overflow-hidden"
                >
                  <AwardVisual award={award} thumb />

                  <div className="flex flex-1 flex-col justify-between p-3.5">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${tierMeta.badgeClass}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${tierMeta.dotClass}`}
                          />
                          {tierMeta.label.split(" / ")[0]}
                        </span>
                        <span className="text-[11px] font-bold text-[#D6294B] tabular-nums">
                          {award.year}
                        </span>
                      </div>

                      <h4 className="mt-2 line-clamp-2 text-xs font-bold leading-snug text-[#142B49] transition-colors group-hover:text-[#D6294B]">
                        {award.awardTitle}
                      </h4>
                      <p className="mt-1 line-clamp-2 text-[11px] text-[#64748B]">
                        {award.projectTitle}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-[11px]">
                      <span className="truncate font-semibold text-[#274766]">
                        {award.projectCode}
                      </span>
                      <span className="shrink-0 font-semibold text-[#D6294B]">
                        ดูรายละเอียด →
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {total > INITIAL_VISIBLE_CARDS && (
            <div className="mt-6 flex justify-center">
              {visibleCards < total ? (
                <button
                  type="button"
                  onClick={() =>
                    setVisibleCards((prev) => Math.min(total, prev + 4))
                  }
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#142B49]/20 bg-white px-6 py-2 text-xs font-semibold text-[#142B49] shadow-2xs transition hover:border-[#142B49] hover:bg-[#142B49] hover:text-white"
                >
                  <span>
                    เพิ่มเติม (อีก {total - visibleCards} รายการ)
                  </span>
                  <svg
                    className="h-3.5 w-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setVisibleCards(INITIAL_VISIBLE_CARDS)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-5 py-2 text-xs font-semibold text-[#64748B] transition hover:bg-[#F5F6F8] hover:text-[#142B49]"
                >
                  <span>ย่อรายการ</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Award Detail Modal */}
      {activeAward && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#101F40]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="award-carousel-modal-title"
        >
          <div className="bpk-card animate-pdca-enter max-h-[90vh] w-full max-w-2xl overflow-y-auto">
            {activeAward.imageUrl && (
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#142B49]">
                <img
                  src={activeAward.imageUrl}
                  alt={activeAward.awardTitle}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <div className="p-6 sm:p-7">
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-bold ${
                        AWARD_TIER_META[activeAward.awardTier].badgeClass
                      }`}
                    >
                      {AWARD_TIER_META[activeAward.awardTier].label}
                    </span>
                    <span className="rounded-lg border border-[#D6294B]/25 bg-[#FCECEF] px-2.5 py-0.5 text-xs font-bold text-[#D6294B]">
                      {activeAward.projectCode}
                    </span>
                    <span className="text-xs font-semibold text-[#64748B]">
                      ปี {activeAward.year}
                    </span>
                  </div>

                  <h3
                    id="award-carousel-modal-title"
                    className="mt-3 text-xl font-bold text-[#142B49]"
                  >
                    {activeAward.awardTitle}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#64748B]">
                    {activeAward.eventName} · {activeAward.levelLabel}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveAward(null)}
                  aria-label="ปิดหน้าต่าง"
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#64748B] transition hover:bg-slate-100 hover:text-[#1B2D40]"
                >
                  ✕
                </button>
              </div>

              <div className="mt-4 space-y-4">
                <div>
                  <p className="text-xs font-semibold text-[#64748B]">
                    ชื่อโครงการพัฒนาคุณภาพ
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#1B2D40]">
                    {activeAward.projectTitle}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#F5F6F8] p-4">
                  <p className="text-xs font-semibold text-[#64748B]">
                    สรุปผลงานและความสำเร็จ
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#1B2D40]">
                    {activeAward.summary}
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-[#E2E8F0] p-3.5">
                    <p className="text-xs font-semibold text-[#64748B]">
                      หน่วยงานเจ้าของผลงาน
                    </p>
                    <p className="mt-1 text-xs font-bold text-[#142B49]">
                      {activeAward.departmentName}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#E2E8F0] p-3.5">
                    <p className="text-xs font-semibold text-[#64748B]">
                      ผู้รับผิดชอบ / ทีมพัฒนาคุณภาพ
                    </p>
                    <p className="mt-1 text-xs font-bold text-[#142B49]">
                      {activeAward.teamLead}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setActiveAward(null)}
                  className="cursor-pointer rounded-xl bg-[#142B49] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1D3B60]"
                >
                  ปิดหน้าต่าง
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function AwardVisual({
  award,
  compact = false,
  thumb = false,
}: {
  award: AwardItem;
  compact?: boolean;
  thumb?: boolean;
}) {
  const heightClass = thumb
    ? "h-32"
    : compact
    ? "h-44 sm:h-48"
    : "h-56 sm:h-64";

  if (award.imageUrl) {
    return (
      <div className={`relative ${heightClass} w-full overflow-hidden bg-[#142B49]`}>
        <img
          src={award.imageUrl}
          alt={award.awardTitle}
          className="h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101F40]/55 via-transparent to-transparent" />
      </div>
    );
  }

  return (
    <div className={`relative flex ${heightClass} w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#101F40] via-[#142B49] to-[#1B3261] px-6 text-center`}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, #C5A46D 1px, transparent 0)",
          backgroundSize: "18px 18px",
        }}
      />
      <span
        className={`relative flex items-center justify-center rounded-2xl border border-[#C5A46D]/40 bg-white/10 text-[#C5A46D] shadow-md ${
          thumb ? "h-9 w-9 rounded-xl" : compact ? "h-11 w-11" : "h-14 w-14"
        }`}
      >
        <svg
          className={thumb ? "h-4 w-4" : compact ? "h-5 w-5" : "h-7 w-7"}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
          <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
          <path d="M4 22h16" />
          <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
          <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
          <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
        </svg>
      </span>
      {!thumb && (
        <p className="relative mt-2.5 text-xs font-semibold tracking-wide text-[#C7D1E0]">
          {award.eventName}
        </p>
      )}
    </div>
  );
}
