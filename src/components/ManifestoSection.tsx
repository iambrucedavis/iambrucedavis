"use client";

import React from "react";
import { Layers, Radar, ShieldCheck } from "lucide-react";
import { MANIFESTO_ITEMS } from "@/data/portfolio";
import { usePortfolio } from "./PortfolioContext";
import { ScrambleText } from "./ScrambleText";

const ICONS = [Layers, Radar, ShieldCheck] as const;

export function ManifestoSection() {
  const { lens, lensGeneration } = usePortfolio();

  return (
    <section
      id="manifesto"
      aria-labelledby="manifesto-heading"
      className="relative"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.14em] uppercase text-[var(--accent)] mb-3">
              <span className="h-1.5 w-1.5 rounded-full led-accent" aria-hidden="true" />
              <span>SECTION 01</span>
              <span className="text-[var(--muted)]">{"//"}</span>
              <span className="text-[var(--muted)]">
                INFORMATION SCIENCE MANIFESTO
              </span>
            </div>
            <h2
              id="manifesto-heading"
              className="font-syne font-extrabold text-3xl sm:text-5xl leading-[1.03] tracking-[-0.03em] text-[var(--ink)]"
            >
              Why Information Science Matters in 2027 GRC.
            </h2>
          </div>

          <div className="glass-panel rounded-full px-4 py-2 font-mono text-[11px] tracking-[0.1em] uppercase text-[var(--muted)] self-start md:self-auto">
            MODE:{" "}
            <span className="text-[var(--ink)] font-bold">
              {lens === "executive"
                ? "EXECUTIVE BRIEF"
                : "ARCHITECTURAL SPEC"}
            </span>
          </div>
        </div>

        {/* 3 Floating Spatial Frosted-Glass Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {MANIFESTO_ITEMS.map((item, idx) => {
            const Icon = ICONS[idx];
            return (
              <article
                key={item.index}
                className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6 transition-transform duration-200 hover:-translate-y-1"
              >
                <div>
                  {/* Card Top Index + Framework Pill + Icon */}
                  <div className="flex items-center justify-between gap-4 pb-5 mb-6 border-b border-[var(--glass-border)]">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-2xl font-bold tracking-[-0.04em] text-[var(--accent)]">
                        {item.index}
                      </span>
                      <span className="glass-recessed rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.1em] uppercase text-[var(--signal)]">
                        <ScrambleText
                          text={item.frameworkBadge}
                          triggerKey={lensGeneration}
                        />
                      </span>
                    </div>
                    <div className="h-10 w-10 rounded-xl glass-recessed flex items-center justify-center text-[var(--ink)]">
                      <Icon
                        className="h-4 w-4 text-[var(--accent)]"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  {/* Card Subheading (Space Grotesk) */}
                  <h3 className="font-heading font-bold text-xl sm:text-2xl leading-[1.15] tracking-[-0.02em] text-[var(--ink)] mb-4">
                    {item.index} {item.title}
                  </h3>

                  {/* Dynamic Lens Copy */}
                  <p
                    key={`${item.index}-${lens}`}
                    className="lens-animate text-[15px] leading-[1.72] text-[var(--muted)]"
                  >
                    {item.copy[lens]}
                  </p>
                </div>

                {/* Footer Metric Strip */}
                <div className="pt-4 border-t border-[var(--glass-border)] flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.12em] uppercase">
                  <span className="text-[var(--muted)]">OUTCOME</span>
                  <span
                    key={`${item.index}-tag-${lens}`}
                    className="lens-animate text-[var(--ink)] font-bold"
                  >
                    {item.metricTag[lens]}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
