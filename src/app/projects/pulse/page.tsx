import type { Metadata } from "next";
import { BriefingDossier } from "@/components/BriefingDossier";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { LabVaultDrawer } from "@/components/LabVaultDrawer";
import { PulseExperience } from "@/components/PulseExperience";

export const metadata: Metadata = {
  title: "PULSE — Interactive Attack-Chain Scrubber | Bruce Davis",
  description:
    "Project 03: Interactive 3D breaking-breach time-scrubber visualizing OAuth token theft, indirect AI prompt injection, and IT help-desk identity pivots.",
};

export default function PulseProjectPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <Header />
      <main className="flex-1">
        <PulseExperience />
      </main>
      <Footer />
      <BriefingDossier />
      <LabVaultDrawer />
    </div>
  );
}
