import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";
import { getDashboardPathByRole } from "../../../utils/roleRoutes";
import SmokeBackground from "../../auth/components/SmokeBackground";
import PublicDashboardSection from "../dashboard/components/PublicDashboardSection";
import AwardsSection from "../awards/components/AwardsSection";
import PdcaWorkflowSection from "../pdca/components/PdcaWorkflowSection";
import PortfolioSection from "../portfolio/components/PortfolioSection";
import TrackingSection from "../tracking/components/TrackingSection";
import HeroCarousel from "./components/HeroCarousel";
import HeroContent from "./components/HeroContent";
import RevealOnScroll from "./components/RevealOnScroll";
import ScrollToTopButton from "./components/ScrollToTopButton";

export default function HomePage() {
  const { isAuthenticated, user } = useAuth();
  const { hash } = useLocation();

  const authTarget =
    isAuthenticated && user ? getDashboardPathByRole(user.role) : "/login";

  useEffect(() => {
    if (
      hash === "#pdca" ||
      hash === "#tracking" ||
      hash === "#portfolio" ||
      hash === "#awards" ||
      hash === "#dashboard"
    ) {
      document
        .getElementById(hash.slice(1))
        ?.scrollIntoView({ behavior: "smooth" });
    }
  }, [hash]);

  return (
    <main className="bg-[#FFFFFF] text-[#1B2D40]">
      {/* Section 1: Hero */}
      <section className="relative flex min-h-[calc(100dvh-76px)] flex-col justify-center overflow-hidden bg-[#142B49] text-white">
        <SmokeBackground />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#142B49]/35 via-transparent to-[#142B49]/60" />

        <div className="relative mx-auto grid w-full max-w-[1360px] items-center gap-10 px-6 py-12 lg:grid-cols-12 lg:gap-12 lg:px-10 lg:py-16">
          <HeroContent authTarget={authTarget} />
          <HeroCarousel />
        </div>

        {/* Scroll Down Cue */}
        <button
          type="button"
          onClick={() =>
            document
              .getElementById("pdca")
              ?.scrollIntoView({ behavior: "smooth" })
          }
          className="relative z-10 mx-auto mb-5 hidden cursor-pointer flex-col items-center gap-1 text-[11px] font-medium text-slate-300/80 transition hover:text-white lg:flex"
        >
          <span>เลื่อนลงเพื่อดูขั้นตอน PDCA</span>
          <svg
            className="h-4 w-4 animate-bounce"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </section>

      {/* Section 2: PDCA 4-Step Workflow */}
      <RevealOnScroll>
        <PdcaWorkflowSection />
      </RevealOnScroll>

      {/* Section 3: Quality & Innovation Awards */}
      <RevealOnScroll delayMs={100}>
        <AwardsSection />
      </RevealOnScroll>

      {/* Section 4: Public Tracking Search */}
      <RevealOnScroll delayMs={100}>
        <TrackingSection />
      </RevealOnScroll>

      {/* Section 5: Quality Portfolio */}
      <RevealOnScroll delayMs={100}>
        <PortfolioSection />
      </RevealOnScroll>

      {/* Section 6: Public Dashboard */}
      <RevealOnScroll delayMs={100}>
        <PublicDashboardSection />
      </RevealOnScroll>

      <ScrollToTopButton />
    </main>
  );
}
