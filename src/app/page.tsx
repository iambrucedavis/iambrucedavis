import { ArtifactsSection } from "@/components/ArtifactsSection";
import { BriefingDossier } from "@/components/BriefingDossier";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { ManifestoSection } from "@/components/ManifestoSection";
import { ThreatRadarSection } from "@/components/ThreatRadarSection";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <Header />
      <main className="flex-1">
        <Hero />
        <ManifestoSection />
        <ArtifactsSection />
        <ThreatRadarSection />
      </main>
      <Footer />
      <BriefingDossier />
    </div>
  );
}
