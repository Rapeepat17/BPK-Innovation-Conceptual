import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";
import { getDashboardPathByRole } from "../../../utils/roleRoutes";
import SmokeBackground from "../../auth/components/SmokeBackground";
import PdcaWorkflowSection from "../pdca/components/PdcaWorkflowSection";
import TrackingSection from "../tracking/components/TrackingSection";
import HeroCarousel from "./components/HeroCarousel";
import HeroContent from "./components/HeroContent";

export default function HomePage() {
  const { isAuthenticated, user } = useAuth();
  const { hash } = useLocation();

  const authTarget =
    isAuthenticated && user ? getDashboardPathByRole(user.role) : "/login";

  useEffect(() => {
    if (hash === "#pdca" || hash === "#tracking") {
      document
        .getElementById(hash.slice(1))
        ?.scrollIntoView({ behavior: "smooth" });
    }
  }, [hash]);

  return (
    <main className="bg-[#f8fafc] text-slate-900">
      {/* Section 1: Hero */}
      <section className="relative flex min-h-[calc(100dvh-76px)] items-center overflow-hidden bg-[#060c22] text-white">
        <SmokeBackground />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#060c22]/25 via-transparent to-[#060c22]/50" />

        <div className="relative mx-auto grid w-full max-w-[1360px] items-center gap-10 px-6 py-12 lg:grid-cols-12 lg:gap-12 lg:px-10 lg:py-16">
          <HeroContent authTarget={authTarget} />
          <HeroCarousel />
        </div>
      </section>

      {/* Section 2: PDCA 4-Step Workflow */}
      <PdcaWorkflowSection />

      {/* Section 3: Public Tracking Search */}
      <TrackingSection />
    </main>
  );
}
