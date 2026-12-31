"use client";

import React from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { FEATURED_PROJECT, SUPPORTING_DOSSIERS } from "@/data/portfolio";
import { DossierCrosshairs } from "./DossierCrosshairs";
import { usePortfolio } from "./PortfolioContext";
import { RedactionReveal } from "./RedactionReveal";
import { SignalNoiseSlider } from "./SignalNoiseSlider";
import { TopologyCanvas } from "./TopologyCanvas";

export function FeaturedArtifactSection() {
  const { lens, setLens, triggerClick } = usePortfolio();

  return (
    <section
      id="featured"
      aria-labelledby="featured-heading"
      className="relative border-b border-[var(--border)]"
    >
      <DossierCrosshairs bottom />

      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 sm:mb-10">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.14em] uppercase text-[var(--accent)] mb-2.5">
              <span>SECTION 01</span>
              <span className="text-[var(--muted)]">{"//"}</span>
              <span className="text-[var(--muted)]">FEATURED ARTIFACT</span>
            </div>
            <h2
              id="featured-heading"
              className="font-display font-bold text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.06] tracking-[-0.03em] text-[var(--ink)]"
            >
              Interactive Security Workbench.
            </h2>
          </div>

          <p className="font-mono text-xs text-[var(--muted)] max-w-md leading-relaxed">
            Built to close the gap between raw cloud permissions and clear
            decision-making—flip between Executive and Technical framing below.
          </p>
        </div>

        {/* Flagship Featured Project Card: GLASSBOX */}
        <article className="relative rounded-[2px] border border-[var(--border)] bg-[var(--card)]">
          {/* Card Dossier Header + Dual Executive vs. Technical Switch */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface)] px-5 sm:px-7 py-3.5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-[11px] font-bold tracking-[0.12em] uppercase text-[var(--accent)]">
                {FEATURED_PROJECT.fileCode}
              </span>
              <span className="rounded-[2px] border border-[var(--amber)] bg-[var(--amber-soft)] px-2 py-0.5 font-mono text-[10px] font-semibold tracking-[0.1em] uppercase text-[var(--amber)]">
                {FEATURED_PROJECT.status}
              </span>
            </div>

            {/* Inline Executive vs. Technical Framing Toggle */}
            <div
              className="inline-flex items-center rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] p-0.5"
              role="radiogroup"
              aria-label="GLASSBOX Framing Mode"
            >
              <button
                type="button"
                role="radio"
                aria-checked={lens === "executive"}
                onClick={() => setLens("executive")}
                className={`rounded-[2px] px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.08em] uppercase cursor-pointer ${
                  lens === "executive"
                    ? "bg-[var(--ink)] text-[var(--bg)]"
                    : "text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                EXECUTIVE FRAMING
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={lens === "technical"}
                onClick={() => setLens("technical")}
                className={`rounded-[2px] px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.08em] uppercase cursor-pointer ${
                  lens === "technical"
                    ? "bg-[var(--ink)] text-[var(--bg)]"
                    : "text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                TECHNICAL FRAMING
              </button>
            </div>
          </div>

          {/* Card Body */}
          <div className="p-5 sm:p-7 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
              <div className="max-w-3xl space-y-3">
                <h3 className="font-display font-bold text-2xl sm:text-[2rem] leading-[1.1] tracking-[-0.025em] text-[var(--ink)]">
                  {FEATURED_PROJECT.title}
                </h3>

                <p
                  key={lens}
                  className="lens-animate text-[15px] sm:text-base leading-[1.7] text-[var(--muted)]"
                >
                  {FEATURED_PROJECT.framing[lens]}
                </p>
              </div>

              <a
                href={FEATURED_PROJECT.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => triggerClick("tick")}
                className="dossier-btn inline-flex items-center gap-2 border border-[var(--accent)] bg-[var(--accent)] px-5 py-3 font-mono text-xs font-semibold tracking-[0.09em] uppercase text-[var(--accent-ink)] hover:opacity-90 shrink-0 self-start"
              >
                <span>{FEATURED_PROJECT.liveLabel}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            {/* Highlight Tags with Interactive Redaction Reveal */}
            <div className="flex flex-wrap items-center gap-2">
              {FEATURED_PROJECT.tags.map((tag, idx) => (
                <RedactionReveal
                  key={tag.label}
                  label={tag.label}
                  tone={tag.tone}
                  defaultRevealed={idx < 2}
                />
              ))}
            </div>

            {/* 3-Column Dual-Framing Metric Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 rounded-[2px] border border-[var(--border)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--border)] bg-[var(--surface)]">
              {FEATURED_PROJECT.metrics.map((m) => (
                <div key={m.label} className="px-4 py-3">
                  <div className="font-mono text-[10px] tracking-[0.12em] uppercase text-[var(--muted)]">
                    {m.label}
                  </div>
                  <div
                    key={`${m.label}-${lens}`}
                    className="lens-animate font-mono text-xs font-bold text-[var(--ink)] mt-1"
                  >
                    {m[lens]}
                  </div>
                </div>
              ))}
            </div>

            {/* Interactive Signal-to-Noise Split Inspector + 3D Blast-Radius Topology */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch pt-1">
              <div className="xl:col-span-7">
                <SignalNoiseSlider />
              </div>
              <div className="xl:col-span-5">
                <TopologyCanvas />
              </div>
            </div>
          </div>
        </article>

        {/* Supporting Exhibits (2-Column Compact Dossiers) */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {SUPPORTING_DOSSIERS.map((exhibit) => (
            <article
              key={exhibit.id}
              className="rounded-[2px] border border-[var(--border)] bg-[var(--card)] flex flex-col justify-between"
            >
              <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface)] px-5 py-3">
                <span className="font-mono text-[10px] font-bold tracking-[0.12em] uppercase text-[var(--ink)]">
                  {exhibit.fileCode}
                </span>
                <RedactionReveal
                  label={exhibit.frameworkTag}
                  tone="amber"
                  defaultRevealed
                />
              </div>

              <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-2.5">
                  <h3 className="font-display font-bold text-xl leading-snug tracking-[-0.02em] text-[var(--ink)]">
                    {exhibit.title}
                  </h3>
                  <p
                    key={`${exhibit.id}-${lens}`}
                    className="lens-animate text-sm leading-[1.68] text-[var(--muted)]"
                  >
                    {exhibit.summary[lens]}
                  </p>
                </div>

                <details
                  className="editorial-drawer group rounded-[2px] border border-[var(--border)] bg-[var(--surface)]"
                  onToggle={() => triggerClick("drawer")}
                >
                  <summary className="flex items-center justify-between gap-2 px-4 py-3 font-mono text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--ink)] hover:bg-[var(--surface-recessed)]">
                    <span className="inline-flex items-center gap-2">
                      <ChevronDown
                        className="h-4 w-4 text-[var(--accent)] transition-transform group-open:rotate-180"
                        aria-hidden="true"
                      />
                      <span>{exhibit.drawerLabel}</span>
                    </span>
                  </summary>

                  <div className="border-t border-[var(--border)] bg-[var(--card)] p-4 space-y-3">
                    {exhibit.bullets.map((b) => (
                      <div
                        key={b.heading}
                        className="border-l-2 border-[var(--accent)] pl-3"
                      >
                        <div className="font-mono text-[11px] font-bold uppercase text-[var(--ink)]">
                          {b.heading}
                        </div>
                        <p className="text-xs leading-relaxed text-[var(--muted)] mt-1">
                          {b.detail[lens]}
                        </p>
                      </div>
                    ))}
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
