import { BriefingDossier } from "@/components/BriefingDossier";
import { EasterEggHud } from "@/components/EasterEggHud";
import { ExhibitionGrid } from "@/components/ExhibitionGrid";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { LabVaultDrawer } from "@/components/LabVaultDrawer";
import { PulseTimeline } from "@/components/PulseTimeline";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <Header />
      <main className="flex-1">
        <Hero />
        <ExhibitionGrid />
        <PulseTimeline />
      </main>
      <Footer />
      <BriefingDossier />
      <LabVaultDrawer />
      <EasterEggHud />
    </div>
  );
}
