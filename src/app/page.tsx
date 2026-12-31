import { BriefingDossier } from "@/components/BriefingDossier";
import { FeaturedArtifactSection } from "@/components/FeaturedArtifactSection";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { IntelligenceDeskSection } from "@/components/IntelligenceDeskSection";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <Header />
      <main className="flex-1">
        <Hero />
        <FeaturedArtifactSection />
        <IntelligenceDeskSection />
      </main>
      <Footer />
      <BriefingDossier />
    </div>
  );
}
