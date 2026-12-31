"use client";

import React, { useState } from "react";
import { Check, Newspaper, Radio, ShieldCheck, Terminal } from "lucide-react";
import { THREAT_RADAR_ITEMS } from "@/data/portfolio";
import { usePortfolio } from "./PortfolioContext";
import { ScrambleText } from "./ScrambleText";

export function ThreatRadarSection() {
  const { lens, lensGeneration, triggerClick } = usePortfolio();
  const [selectedId, setSelectedId] = useState<string>(THREAT_RADAR_ITEMS[0].id);

  const activeThreat =
    THREAT_RADAR_ITEMS.find((item) => item.id === selectedId) ??
    THREAT_RADAR_ITEMS[0];

  const handleSelect = (id: string) => {
    if (id === selectedId) return;
    triggerClick("toggle");
    setSelectedId(id);
  };

  return (
    <section id="radar" aria-labelledby="radar-heading" className="relative">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.14em] uppercase text-[var(--accent)] mb-3">
              <span
                className="h-1.5 w-1.5 rounded-full led-accent"
                aria-hidden="true"
              />
              <span>SECTION 03</span>
              <span className="text-[var(--muted)]">{"//"}</span>
              <span className="text-[var(--muted)]">
                2026 NEWS-TO-CONTROL SWITCHBOARD
              </span>
            </div>
            <h2
              id="radar-heading"
              className="font-syne font-extrabold text-3xl sm:text-[2.75rem] xl:text-[3.1rem] leading-[1.05] tracking-[-0.03em] text-[var(--ink)] max-w-4xl"
            >
              In the News: Real 2026 Threats Affecting Every Organization.
            </h2>
          </div>

          <div className="glass-panel rounded-full inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.1em] uppercase text-[var(--muted)] px-4 py-2 self-start lg:self-auto shrink-0">
            <Radio
              className="h-3.5 w-3.5 text-[var(--accent)]"
              aria-hidden="true"
            />
            <span>PICK A 2026 HEADLINE TO SEE THE FIX</span>
          </div>
        </div>

        {/* 2-Column Floating Spatial Glass Switchboard */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Column: 4 Selectable 2026 News Headlines */}
          <div
            role="tablist"
            aria-label="Real 2026 AI & Access Threats"
            aria-orientation="vertical"
            className="lg:col-span-5 glass-panel rounded-3xl p-4 sm:p-5 flex flex-col gap-2.5"
          >
            <div className="px-2 py-1.5 flex items-center justify-between font-mono text-[10px] font-semibold tracking-[0.14em] uppercase text-[var(--muted)]">
              <span>2026 HEADLINES {"//"} SELECT THREAT</span>
              <span className="text-[var(--accent)]">04 STORIES</span>
            </div>

            {THREAT_RADAR_ITEMS.map((threat) => {
              const isSelected = threat.id === activeThreat.id;
              return (
                <button
                  key={threat.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={`radar-panel-${threat.id}`}
                  id={`radar-tab-${threat.id}`}
                  onClick={() => handleSelect(threat.id)}
                  className={`w-full text-left rounded-2xl px-4 py-4 flex items-start justify-between gap-3 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 active:translate-y-[1px] ${
                    isSelected
                      ? "glass-panel-elevated border-[var(--accent)]/60 text-[var(--ink)]"
                      : "glass-recessed text-[var(--muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="font-heading text-sm sm:text-[15px] font-bold leading-snug tracking-[-0.01em] text-[var(--ink)]">
                      {threat.title}
                    </div>
                    <div className="font-mono text-[10px] tracking-[0.09em] uppercase text-[var(--muted)]">
                      {threat.shortTag}
                    </div>
                  </div>

                  {/* Glowing HUD Status LED */}
                  <div className="flex flex-col items-end gap-1.5 shrink-0 pt-1">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        isSelected ? "led-accent" : "bg-[var(--muted)]/35"
                      }`}
                      aria-hidden="true"
                    />
                    <span className="font-mono text-[9px] tracking-[0.1em] uppercase text-[var(--muted)]">
                      {threat.severity}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Column: What's Happening in the News + How My Solution Fixes It + Frameworks */}
          <div
            role="tabpanel"
            id={`radar-panel-${activeThreat.id}`}
            aria-labelledby={`radar-tab-${activeThreat.id}`}
            key={`${activeThreat.id}-${lens}`}
            className="lg:col-span-7 glass-panel rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6 lens-animate"
          >
            <div className="space-y-5">
              {/* Headline Title */}
              <div className="pb-4 border-b border-[var(--glass-border)]">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--danger)]/45 bg-[var(--danger-soft)] px-3 py-1 font-mono text-[10px] font-bold tracking-[0.12em] uppercase text-[var(--danger)]">
                    <Newspaper className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      2026 BRIEFING #{activeThreat.index} {"//"}{" "}
                      {activeThreat.severity} RISK
                    </span>
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.1em] uppercase text-[var(--signal)] font-semibold">
                    PRACTICAL FIX READY
                  </span>
                </div>

                <h3 className="font-heading font-bold text-xl sm:text-2xl leading-[1.18] tracking-[-0.02em] text-[var(--ink)]">
                  {activeThreat.title}
                </h3>
              </div>

              {/* Block 1: WHAT'S HAPPENING IN THE NEWS */}
              <div className="glass-recessed rounded-2xl p-5">
                <div className="inline-flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--danger)] mb-2">
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[var(--danger)]"
                    aria-hidden="true"
                  />
                  <span>WHAT&apos;S HAPPENING IN THE NEWS</span>
                </div>
                <p className="text-[14px] sm:text-[15px] leading-[1.7] text-[var(--ink)]/90">
                  {activeThreat.inTheNews}
                </p>
              </div>

              {/* Block 2: HOW MY SOLUTION FIXES IT */}
              <div className="glass-panel-elevated rounded-2xl p-5 border-[var(--accent)]/30">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--signal)]">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>HOW MY SOLUTION FIXES IT</span>
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.1em] uppercase text-[var(--muted)]">
                    {lens === "plain" ? "PLAIN ENGLISH" : "TECHNICAL DEEP DIVE"}
                  </span>
                </div>
                <h4 className="font-heading text-base sm:text-lg font-bold tracking-[-0.015em] text-[var(--ink)] mb-2">
                  {activeThreat.solutionTitle}
                </h4>
                <p className="text-[14px] sm:text-[15px] leading-[1.7] text-[var(--muted)]">
                  {activeThreat.howItFixes[lens]}
                </p>
              </div>

              {/* Aligned Security Standards Matrix */}
              <div>
                <div className="font-mono text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--muted)] mb-2.5">
                  ALIGNED SECURITY STANDARDS &amp; CONTROLS
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activeThreat.activeFrameworks.map((fw) => (
                    <div
                      key={fw.name}
                      className={`rounded-2xl p-3 flex flex-col justify-between gap-1 ${
                        fw.applicable
                          ? "glass-panel"
                          : "glass-recessed opacity-65"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-[var(--ink)]">
                          <ScrambleText
                            text={fw.name}
                            triggerKey={`${activeThreat.id}-${lensGeneration}`}
                          />
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full font-mono text-[9px] font-bold tracking-[0.1em] uppercase px-2 py-0.5 border ${
                            fw.applicable
                              ? "border-[var(--accent)]/50 bg-[var(--accent-soft)] text-[var(--accent)]"
                              : "border-[var(--glass-border)] text-[var(--muted)]"
                          }`}
                        >
                          {fw.applicable && (
                            <Check className="h-2.5 w-2.5" aria-hidden="true" />
                          )}
                          {fw.applicable ? "PRIMARY" : "SUPPORTING"}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-[var(--muted)]">
                        {fw.controlRef}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Verification Readout */}
            <div className="pt-4 border-t border-[var(--glass-border)] flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
              <span className="inline-flex items-center gap-2 text-[var(--muted)]">
                <Terminal
                  className="h-3.5 w-3.5 text-[var(--accent)]"
                  aria-hidden="true"
                />
                <span className="uppercase tracking-[0.08em]">
                  VERIFIABLE PROOF:
                </span>
              </span>
              <span className="text-[var(--ink)] font-semibold">
                {activeThreat.verificationArtifact}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
