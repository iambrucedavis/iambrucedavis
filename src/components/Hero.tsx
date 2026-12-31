"use client";

import React from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { CONTACT_INFO, HERO_CONTENT } from "@/data/portfolio";
import { usePortfolio } from "./PortfolioContext";
import { ScrambleText } from "./ScrambleText";
import { SpatialHeroCanvas } from "./SpatialHeroCanvas";

export function Hero() {
  const { lens, lensGeneration, triggerClick } = usePortfolio();

  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="relative overflow-hidden"
    >
      {/* Full-Bleed 3D Spatial Coordinate Grid + Governance Prism Backdrop */}
      <SpatialHeroCanvas />

      {/* Subtle Ambient Atmospheric Rim Over the 3D Space */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[var(--bg)] to-transparent z-[1]"
      />

      <div className="relative z-10 mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 lg:pt-14 pb-12 sm:pb-16">
        {/* Floating Spatial Coordinate Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-7 sm:mb-9">
          <div className="glass-panel inline-flex items-center gap-2.5 rounded-full px-3.5 py-1.5 font-mono text-[10px] sm:text-[11px] font-medium tracking-[0.11em] uppercase text-[var(--ink)]">
            <span
              className="h-2 w-2 rounded-full led-accent shrink-0"
              aria-hidden="true"
            />
            <span>{HERO_CONTENT.eyebrow}</span>
          </div>

          <div className="hidden md:flex items-center gap-2.5 font-mono text-[10px] tracking-[0.12em] uppercase">
            <span className="glass-panel rounded-full px-3 py-1.5 text-[var(--ink)]">
              ACTIVE LENS:{" "}
              <span
                className={`font-bold ${
                  lens === "executive"
                    ? "text-[var(--accent)]"
                    : "text-[var(--signal)]"
                }`}
              >
                {lens === "executive" ? "EXECUTIVE" : "ARCHITECT"}
              </span>
            </span>
            <span className="glass-panel rounded-full px-3 py-1.5 text-[var(--muted)]">
              HUD // 2027.01
            </span>
          </div>
        </div>

        {/* Main Spatial Split: Floating Frosted Hero Card Left + 3D Prism HUD Viewport Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left: Frosted VisionOS Glass Briefing Card floating over the 3D Spatial Grid */}
          <div className="lg:col-span-7 glass-panel rounded-3xl p-5 sm:p-8 lg:p-10 flex flex-col justify-between gap-7 min-w-0">
            <div className="space-y-6">
              <h1
                id="hero-heading"
                className="font-syne font-extrabold text-[1.72rem] sm:text-[3.05rem] xl:text-[3.65rem] leading-[1.02] sm:leading-[0.98] tracking-[-0.03em] text-[var(--ink)] break-words"
              >
                {HERO_CONTENT.headline}
              </h1>

              {/* Dynamic Dual-Lens Sub-headline */}
              <div>
                <div className="mb-2.5 inline-flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--muted)]">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      lens === "executive" ? "led-accent" : "led-signal"
                    }`}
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
                  className="lens-animate text-[15px] sm:text-[1.06rem] leading-[1.7] text-[var(--ink)]/90 font-normal max-w-[60ch]"
                >
                  {HERO_CONTENT.subheadline[lens]}
                </p>
              </div>

              {/* Framework Tags with ScrambleText Declassification */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="font-mono text-[10px] tracking-[0.12em] uppercase text-[var(--muted)] mr-1">
                  FRAMEWORKS:
                </span>
                {HERO_CONTENT.frameworkTags.map((tag) => (
                  <span
                    key={tag}
                    className="glass-recessed rounded-full px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.1em] uppercase text-[var(--ink)]"
                  >
                    <ScrambleText text={tag} triggerKey={lensGeneration} />
                  </span>
                ))}
              </div>
            </div>

            {/* Action Pills */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <a
                href="#artifacts"
                onClick={() => triggerClick("tick")}
                className="inline-flex items-center justify-between gap-4 rounded-full bg-[var(--accent)] px-6 py-3.5 font-mono text-xs font-bold tracking-[0.09em] uppercase text-[var(--accent-ink)] shadow-[var(--accent-glow)] transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-[1px]"
              >
                <span>Explore Live Artifacts</span>
                <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>

              <a
                href={CONTACT_INFO.glassbox}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => triggerClick("tick")}
                className="glass-pill inline-flex items-center justify-between gap-4 rounded-full px-6 py-3.5 font-mono text-xs font-semibold tracking-[0.09em] uppercase text-[var(--ink)] hover:border-[var(--signal)]"
              >
                <span>Launch GLASSBOX Sandbox</span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--signal)]" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right: Open Spatial 3D Governance Prism Viewport + 45-Degree SVG HUD Callouts */}
          <div className="lg:col-span-5 relative min-h-[340px] sm:min-h-[380px] lg:min-h-[460px] flex flex-col justify-between p-4 sm:p-5 rounded-3xl border border-[var(--glass-border)] bg-transparent">
            {/* Top HUD Telemetry Bar */}
            <div className="flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.11em] uppercase">
              <span className="glass-panel rounded-full px-3 py-1.5 inline-flex items-center gap-2 text-[var(--ink)] font-semibold">
                <span className="h-1.5 w-1.5 rounded-full led-accent" aria-hidden="true" />
                <span>GOVERNANCE PRISM // 3D</span>
              </span>
              <span className="glass-panel rounded-full px-3 py-1.5 text-[var(--muted)]">
                ROT:{" "}
                <span className="text-[var(--signal)] font-bold">
                  {lens === "executive" ? "000°" : "180°"}
                </span>
              </span>
            </div>

            {/* Clean SVG 45-Degree Angled Telemetry Leader Lines connecting Floating HUD Badges to Prism */}
            <div className="relative flex-1 my-2 flex items-center justify-between">
              {/* Left Incoming Telemetry Tag */}
              <div className="glass-panel rounded-xl px-2.5 py-1.5 font-mono text-[9px] tracking-[0.1em] uppercase self-start mt-4 z-10">
                <span className="text-[var(--danger)] font-bold">IN //</span>{" "}
                <span className="text-[var(--ink)]">RAW TELEMETRY</span>
                <span className="block text-[8px] text-[var(--muted)]">
                  SHADOW AI SPRAWL
                </span>
              </div>

              {/* 45-Degree Angled SVG Leader Lines */}
              <svg
                viewBox="0 0 420 260"
                className="pointer-events-none absolute inset-0 w-full h-full"
                aria-hidden="true"
              >
                {/* Leader 01: TAXONOMY (45-deg elbow from prism top-right beam to badge) */}
                <polyline
                  points="210,96 254,52 308,52"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="1.25"
                  strokeOpacity="0.85"
                />
                <circle cx="210" cy="96" r="3.5" fill="var(--accent)" />
                <circle
                  cx="210"
                  cy="96"
                  r="7"
                  fill="none"
                  stroke="var(--accent)"
                  strokeOpacity="0.4"
                  strokeWidth="1"
                />

                {/* Leader 02: SIGNAL (crisp horizontal + 45-deg tick to middle beam) */}
                <polyline
                  points="222,130 248,130 264,130 308,130"
                  fill="none"
                  stroke="var(--signal)"
                  strokeWidth="1.25"
                  strokeOpacity="0.9"
                />
                <circle cx="222" cy="130" r="3.5" fill="var(--signal)" />
                <circle
                  cx="222"
                  cy="130"
                  r="7"
                  fill="none"
                  stroke="var(--signal)"
                  strokeOpacity="0.4"
                  strokeWidth="1"
                />

                {/* Leader 03: PROVENANCE (45-deg elbow downward from lower beam to badge) */}
                <polyline
                  points="210,164 254,208 308,208"
                  fill="none"
                  stroke="var(--ink)"
                  strokeWidth="1.25"
                  strokeOpacity="0.65"
                />
                <circle cx="210" cy="164" r="3.5" fill="var(--ink)" />
              </svg>

              {/* Floating Right-Side Output HUD Badges anchored to the 45-deg leaders */}
              <div className="relative z-10 ml-auto flex flex-col justify-between h-[216px] py-2">
                <div className="glass-panel-elevated rounded-full px-3 py-1.5 flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.1em] uppercase text-[var(--ink)]">
                  <span className="h-1.5 w-1.5 rounded-full led-accent" aria-hidden="true" />
                  <span>TAXONOMY</span>
                </div>

                <div className="glass-panel-elevated rounded-full px-3 py-1.5 flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.1em] uppercase text-[var(--ink)]">
                  <span className="h-1.5 w-1.5 rounded-full led-signal" aria-hidden="true" />
                  <span>SIGNAL</span>
                </div>

                <div className="glass-panel-elevated rounded-full px-3 py-1.5 flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.1em] uppercase text-[var(--ink)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--ink)]" aria-hidden="true" />
                  <span>PROVENANCE</span>
                </div>
              </div>
            </div>

            {/* Bottom Coordinate Readout Pill */}
            <div className="glass-panel rounded-2xl px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[9px] sm:text-[10px] tracking-[0.1em] uppercase text-[var(--muted)]">
              <span>
                LATTICE:{" "}
                <span className="text-[var(--ink)] font-bold">
                  {lens === "executive"
                    ? "EXECUTIVE FACADE"
                    : "INTERNAL ARCHITECTURE"}
                </span>
              </span>
              <span>XYZ PARALLAX ACTIVE</span>
            </div>
          </div>
        </div>

        {/* Floating Enterprise Pedigree Glass Dock */}
        <div className="mt-8 sm:mt-10 glass-panel rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[var(--glass-border)]">
            <span className="font-mono text-[10px] font-semibold tracking-[0.14em] uppercase text-[var(--muted)]">
              ENTERPRISE IAM / PAM PEDIGREE {"//"} VERIFIED PRODUCTION TENURE
            </span>
            <span className="font-mono text-[10px] font-semibold tracking-[0.12em] uppercase text-[var(--accent)] hidden sm:inline">
              15+ YEARS
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {HERO_CONTENT.pedigree.map((item) => (
              <div
                key={item.org}
                className="glass-recessed rounded-xl px-4 py-3.5 flex flex-col justify-between gap-1 hover:-translate-y-0.5 transition-transform duration-200"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-heading text-sm sm:text-[15px] font-bold tracking-[0.12em] uppercase text-[var(--ink)]">
                    {item.org}
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.1em] text-[var(--accent)]">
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
