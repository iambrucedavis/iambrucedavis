import type { Metadata } from "next";
import { ShadowvetExperience } from "@/components/ShadowvetExperience";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "SHADOWVET — Shadow AI & SaaS Vendor Risk Dossier | Bruce Eric Davis",
  description:
    "Project 02: AI and SaaS vendor threat vetting dossier with 5-area risk scoring, permission blast radius, custom calculator, and guardrail simulation.",
};

export default function ShadowvetProjectPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <ShadowvetExperience />
      </main>
      <SiteFooter />
    </div>
  );
}
