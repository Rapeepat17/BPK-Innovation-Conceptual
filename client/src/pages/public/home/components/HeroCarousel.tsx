import { useEffect, useState } from "react";
import bpkHospitalDayImg from "../../../../assets/bpk-hospital-day.webp";
import bpkHospitalImg from "../../../../assets/bpk-hospital.jpg";
import pdcaQualityCenterImg from "../../../../assets/pdca-quality-center.jpg";
import { fetchPublicHeroBanners } from "../../../../services/masterService";

interface HeroSlide {
  id: string;
  src: string;
  alt: string;
}

const DEFAULT_HERO_SLIDES: HeroSlide[] = [
  {
    id: "default-1",
    src: bpkHospitalImg,
    alt: "อาคารโรงพยาบาลกรุงเทพภูเก็ต",
  },
  {
    id: "default-2",
    src: bpkHospitalDayImg,
    alt: "อาคารโรงพยาบาลกรุงเทพภูเก็ต บรรยากาศช่วงกลางวัน",
  },
  {
    id: "default-3",
    src: pdcaQualityCenterImg,
    alt: "วงจร PDCA ศูนย์พัฒนาคุณภาพ โรงพยาบาลกรุงเทพภูเก็ต",
  },
];

const AUTO_SLIDE_INTERVAL_MS = 3000;

export default function HeroCarousel() {
  const [slides, setSlides] = useState<HeroSlide[]>(DEFAULT_HERO_SLIDES);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchPublicHeroBanners()
      .then((banners) => {
        if (!cancelled && banners.length > 0) {
          setSlides(
            banners.map((b) => ({
              id: b.bannerId,
              src: b.imageUrl,
              alt: b.altText || b.title,
            }))
          );
          setActiveSlide(0);
        }
      })
      .catch(() => {
        // Fallback to default slides when API is unavailable
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handlePrev = () => {
    setActiveSlide((prev) =>
      prev === 0 ? slides.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setActiveSlide((prev) =>
      prev === slides.length - 1 ? 0 : prev + 1
    );
  };

  useEffect(() => {
    if (isPaused || slides.length <= 1) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveSlide((prev) =>
        prev === slides.length - 1 ? 0 : prev + 1
      );
    }, AUTO_SLIDE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [activeSlide, isPaused, slides.length]);

  return (
    <div className="relative lg:col-span-7">
      <div className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-tr from-sky-400/20 via-blue-500/15 to-blue-600/20 opacity-80 blur-2xl" />
      <div
        className="animate-hero-float group relative overflow-hidden rounded-2xl border border-white/15 bg-slate-900/40 shadow-[0_28px_70px_-15px_rgba(2,6,23,0.9)] ring-1 ring-white/10"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div className="relative aspect-[16/10] w-full lg:aspect-[16/10.5]">
          {slides.map((slide, idx) => (
            <img
              key={slide.id}
              src={slide.src}
              alt={slide.alt}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-in-out ${
                idx === activeSlide ? "opacity-100" : "opacity-0"
              }`}
            />
          ))}
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-950/45 to-transparent" />

        <button
          type="button"
          aria-label="ภาพก่อนหน้า"
          onClick={handlePrev}
          className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-slate-900/45 text-white backdrop-blur-sm transition hover:bg-slate-900/75 sm:opacity-0 sm:group-hover:opacity-100"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>

        <button
          type="button"
          aria-label="ภาพถัดไป"
          onClick={handleNext}
          className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-slate-900/45 text-white backdrop-blur-sm transition hover:bg-slate-900/75 sm:opacity-0 sm:group-hover:opacity-100"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>

        <div className="absolute inset-x-0 bottom-3.5 flex items-center justify-center gap-2">
          {slides.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              aria-label={`สไลด์ที่ ${idx + 1}`}
              onClick={() => setActiveSlide(idx)}
              className={`h-1.5 cursor-pointer rounded-full transition-all ${
                idx === activeSlide
                  ? "w-5 bg-slate-900 ring-1 ring-white/70"
                  : "w-1.5 bg-white/60 hover:bg-white"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
