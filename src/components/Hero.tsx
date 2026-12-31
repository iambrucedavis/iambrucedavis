"use client";

import React from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { CONTACT_INFO, HERO_CONTENT } from "@/data/portfolio";
import { GovernancePrismCanvas } from "./GovernancePrismCanvas";
import { usePortfolio } from "./PortfolioContext";
import { SectionCrosshairs } from "./RegistrationCrosshair";
import { ScrambleText } from "./ScrambleText";

export function Hero() {
  const { lens, lensGeneration, triggerClick } = usePortfolio();

  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="relative border-b border-[var(--border)]"
    >
      <SectionCrosshairs top={false} bottom />

      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 lg:pt-14 pb-10 sm:pb-14">
        {/* Top Metadata Eyebrow Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4 mb-8 sm:mb-10">
          <p className="inline-flex items-center gap-2.5 font-mono text-[11px] sm:text-xs font-medium tracking-[0.11em] uppercase text-[var(--muted)]">
            <span
              className="inline-block h-2 w-2 bg-[var(--accent)] shrink-0"
              aria-hidden="true"
            />
            <span>{HERO_CONTENT.eyebrow}</span>
          </p>

          <div className="hidden md:flex items-center gap-3 font-mono text-[11px] tracking-[0.1em] uppercase text-[var(--muted)]">
            <span className="border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 py-1 text-[var(--ink)]">
              ACTIVE LENS:{" "}
              <span className="text-[var(--accent)] font-bold">
                {lens === "executive" ? "EXECUTIVE" : "ARCHITECT"}
              </span>
            </span>
            <span>SPEC // 2027.01</span>
          </div>
        </div>

        {/* Main 2-Column Hero Grid: Editorial Copy Left + 3D Governance Prism Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Column: Brutalist Swiss Display & Dual-Lens Briefing */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-7">
            <div className="space-y-6">
              <h1
                id="hero-heading"
                className="font-display font-bold text-[2.45rem] sm:text-[3.5rem] xl:text-[4.25rem] leading-[0.98] tracking-[-0.04em] text-[var(--ink)]"
              >
                {HERO_CONTENT.headline}
              </h1>

              {/* Dynamic Dual-Lens Sub-headline */}
              <div>
                <div className="mb-2.5 flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase text-[var(--muted)]">
                  <span
                    className="h-px w-5 bg-[var(--accent)]"
                    aria-hidden="true"
                  />
                  <span>
                    {lens === "executive"
                      ? "EXECUTIVE BRIEFING VIEW"
                      : "SECURITY ARCHITECTURE VIEW"}
                  </span>
                </div>
                <p
                  key={lens}
                  className="lens-animate text-[16px] sm:text-[1.08rem] leading-[1.68] text-[var(--ink)]/90 font-normal max-w-[62ch]"
                >
                  {HERO_CONTENT.subheadline[lens]}
                </p>
              </div>

              {/* Declassification Framework Tags (Scramble on Lens Switch) */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="font-mono text-[10px] tracking-[0.12em] uppercase text-[var(--muted)] mr-1">
                  FRAMEWORKS:
                </span>
                {HERO_CONTENT.frameworkTags.map((tag) => (
                  <span
                    key={tag}
                    className="border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.1em] uppercase text-[var(--ink)]"
                  >
                    <ScrambleText text={tag} triggerKey={lensGeneration} />
                  </span>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <a
                href="#artifacts"
                onClick={() => triggerClick("tick")}
                className="tactile-btn inline-flex items-center justify-between gap-4 border border-[var(--ink)] bg-[var(--ink)] px-5 py-3.5 font-mono text-xs font-semibold tracking-[0.09em] uppercase text-[var(--bg)] hover:bg-[var(--accent)] hover:border-[var(--accent)] hover:text-[var(--accent-ink)]"
              >
                <span>Explore Live Artifacts</span>
                <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>

              <a
                href={CONTACT_INFO.glassbox}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => triggerClick("tick")}
                className="tactile-btn inline-flex items-center justify-between gap-4 border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-3.5 font-mono text-xs font-semibold tracking-[0.09em] uppercase text-[var(--ink)] hover:border-[var(--accent-secondary)] hover:text-[var(--accent-secondary)]"
              >
                <span>Launch GLASSBOX Sandbox</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right Column: Interactive Three.js 3D Governance Prism */}
          <div className="lg:col-span-5 flex flex-col">
            <GovernancePrismCanvas />
          </div>
        </div>

        {/* Enterprise Pedigree Strip */}
        <div className="mt-10 sm:mt-14 border border-[var(--border-strong)] bg-[var(--surface)]">
          <div className="border-b border-[var(--border)] px-4 py-2 flex items-center justify-between">
            <span className="font-mono text-[10px] font-semibold tracking-[0.14em] uppercase text-[var(--muted)]">
              ENTERPRISE IAM / PAM PEDIGREE {"//"} VERIFIED PRODUCTION TENURE
            </span>
            <span className="font-mono text-[10px] tracking-[0.12em] uppercase text-[var(--muted)] hidden sm:inline">
              15+ YEARS
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--border)]">
            {HERO_CONTENT.pedigree.map((item) => (
              <div
                key={item.org}
                className="px-5 py-4 sm:py-5 flex flex-col justify-between gap-1.5 bg-[var(--surface)] hover:bg-[var(--surface-elevated)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm sm:text-[15px] font-bold tracking-[0.14em] uppercase text-[var(--ink)]">
                    {item.org}
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.1em] text-[var(--muted)]">
                    {item.code}
                  </span>
                </div>
                <span className="font-mono text-xs text-[var(--muted)]">
                  {item.role}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
