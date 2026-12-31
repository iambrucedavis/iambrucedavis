import type { Metadata } from "next";
import { ShadowvetExperience } from "@/components/ShadowvetExperience";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "SHADOWVET — Shadow AI & SaaS Vendor Risk Dossier | Bruce Eric Davis",
  description:
    "Project 02: AI and SaaS vendor threat vetting dossier with exposure scoring, OAuth permission blast radius, and interactive guardrail controls.",
};

export default function ShadowvetProjectPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <SiteHeader />
      <main className="flex-1">
        <ShadowvetExperience />
      </main>
      <SiteFooter />
    </div>
  );
}
