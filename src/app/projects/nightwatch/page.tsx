import type { Metadata } from "next";
import { PulseExperience } from "@/components/PulseExperience";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "NIGHTWATCH — Interactive Attack-Chain Replay | Bruce Eric Davis",
  description:
    "Project 03: Interactive attack-chain time-scrubber visualizing OAuth token theft, indirect AI prompt injection, and IT help-desk identity pivots.",
};

export default function NightwatchProjectPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <SiteHeader />
      <main className="flex-1">
        <PulseExperience />
      </main>
      <SiteFooter />
    </div>
  );
}
