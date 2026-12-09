import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";
import { getDashboardPathByRole } from "../../../utils/roleRoutes";
import PdcaWorkflowSection from "../pdca/components/PdcaWorkflowSection";
import HeroCarousel from "./components/HeroCarousel";
import HeroContent from "./components/HeroContent";

export default function HomePage() {
  const { isAuthenticated, user } = useAuth();
  const { hash } = useLocation();

  const authTarget =
    isAuthenticated && user ? getDashboardPathByRole(user.role) : "/login";

  useEffect(() => {
    if (hash === "#pdca") {
      document.getElementById("pdca")?.scrollIntoView({ behavior: "smooth" });
    }
  }, [hash]);

  return (
    <main className="bg-[#f8fafc] text-slate-900">
      {/* Section 1: Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#07142b] via-[#0c2147] to-[#231942] text-white">
        <div className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-rose-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-80 w-80 rounded-full bg-sky-500/10 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-6 py-16 lg:grid-cols-12 lg:py-20">
          <HeroContent authTarget={authTarget} />
          <HeroCarousel />
        </div>
      </section>

      {/* Section 2: PDCA 4-Step Workflow */}
      <PdcaWorkflowSection />
    </main>
  );
}
