"use client";

import React from "react";
import { ChevronDown, FileText } from "lucide-react";
import { INTELLIGENCE_BRIEFS } from "@/data/portfolio";
import { usePortfolio } from "./PortfolioContext";

export function IntelligenceDeskSection() {
  const { lens, triggerClick } = usePortfolio();

  return (
    <section
      id="intelligence"
      aria-labelledby="intelligence-heading"
      className="border-b border-[var(--border)]"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.12em] uppercase text-[var(--accent)] mb-2.5">
              <span>02 // INTELLIGENCE DESK</span>
            </div>
            <h2
              id="intelligence-heading"
              className="font-display font-bold text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.06] tracking-[-0.03em] text-[var(--ink)]"
            >
              Active Threat Intelligence Briefs.
            </h2>
          </div>

          <div className="font-mono text-[11px] font-semibold tracking-[0.1em] uppercase text-[var(--muted)] self-start md:self-auto">
            03 RESEARCH BRIEFS ·{" "}
            <span className="text-[var(--ink)]">
              {lens === "executive" ? "EXECUTIVE VIEW" : "TECHNICAL VIEW"}
            </span>
          </div>
        </div>

        {/* 3-Card Intelligence Desk Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {INTELLIGENCE_BRIEFS.map((brief) => (
            <article
              key={brief.id}
              className="rounded-[2px] border border-[var(--border)] bg-[var(--card)] flex flex-col justify-between"
            >
              <div>
                {/* Top Metadata Strip */}
                <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface)] px-5 py-3">
                  <span className="font-mono text-[10px] font-bold tracking-[0.11em] uppercase text-[var(--ink)]">
                    {brief.briefCode}
                  </span>
                  <span
                    className={`rounded-[2px] border px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-[0.1em] uppercase ${
                      brief.severity === "CRITICAL"
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                        : "border-[var(--warning)] bg-[var(--warning-soft)] text-[var(--warning)]"
                    }`}
                  >
                    {brief.severity}
                  </span>
                </div>

                {/* Main Card Body */}
                <div className="p-5 sm:p-6 space-y-4">
                  {/* Open Neo-Brutalist Framework Tag + Category */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="gallery-tag inline-flex items-center gap-1.5 px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.09em] uppercase cursor-default">
                      <span
                        className="h-1.5 w-1.5 bg-[var(--accent)]"
                        aria-hidden="true"
                      />
                      {brief.framework}
                    </span>
                    <span className="font-mono text-[10px] tracking-[0.06em] uppercase text-[var(--muted)]">
                      {brief.categoryLabel}
                    </span>
                  </div>

                  {/* Brief Title */}
                  <h3 className="font-display font-bold text-xl sm:text-[1.3rem] leading-[1.2] tracking-[-0.02em] text-[var(--ink)]">
                    {brief.title}
                  </h3>

                  {/* Dual Executive / Technical Summary */}
                  <p
                    key={`${brief.id}-${lens}`}
                    className="lens-animate text-sm leading-[1.7] text-[var(--muted)]"
                  >
                    {brief.summary[lens]}
                  </p>
                </div>
              </div>

              {/* Expandable Brief Drawer + Technique Reference */}
              <div className="px-5 sm:px-6 pb-5 sm:pb-6 space-y-3">
                <div className="font-mono text-[10px] tracking-[0.08em] uppercase text-[var(--muted)] border-t border-[var(--border)] pt-3">
                  REF: <span className="text-[var(--ink)]">{brief.techniqueId}</span>
                </div>

                <details
                  className="editorial-drawer group rounded-[2px] border border-[var(--border)] bg-[var(--surface)]"
                  onToggle={() => triggerClick("drawer")}
                >
                  <summary className="flex items-center justify-between gap-2 px-3.5 py-2.5 font-mono text-[10px] font-bold tracking-[0.1em] uppercase text-[var(--ink)] hover:bg-[var(--surface-recessed)]">
                    <span className="inline-flex items-center gap-2">
                      <ChevronDown
                        className="h-3.5 w-3.5 text-[var(--accent)] transition-transform group-open:rotate-180"
                        aria-hidden="true"
                      />
                      <span>READ FULL BRIEF</span>
                    </span>
                    <FileText
                      className="h-3.5 w-3.5 text-[var(--muted)]"
                      aria-hidden="true"
                    />
                  </summary>

                  <div className="border-t border-[var(--border)] bg-[var(--card)] p-4 space-y-3.5 text-xs leading-relaxed">
                    <div className="border-l-2 border-[var(--accent)] pl-3">
                      <div className="font-mono text-[10px] font-bold tracking-[0.1em] uppercase text-[var(--accent)] mb-1">
                        ATTACK MECHANISM
                      </div>
                      <p className="text-[var(--muted)]">
                        {brief.attackMechanism[lens]}
                      </p>
                    </div>

                    <div className="border-l-2 border-[var(--ink)] pl-3">
                      <div className="font-mono text-[10px] font-bold tracking-[0.1em] uppercase text-[var(--ink)] mb-1">
                        DEFENSIVE CONTROL
                      </div>
                      <p className="text-[var(--muted)]">
                        {brief.defensiveControl[lens]}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-[var(--border)] font-mono text-[10px] text-[var(--muted)]">
                      ARTIFACT:{" "}
                      <span className="text-[var(--ink)] font-semibold">
                        {brief.auditArtifact}
                      </span>
                    </div>
                  </div>
                </details>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
