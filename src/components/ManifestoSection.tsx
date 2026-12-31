"use client";

import React from "react";
import { Layers, Radar, ShieldCheck } from "lucide-react";
import { MANIFESTO_ITEMS } from "@/data/portfolio";
import { usePortfolio } from "./PortfolioContext";
import { SectionCrosshairs } from "./RegistrationCrosshair";
import { ScrambleText } from "./ScrambleText";

const ICONS = [Layers, Radar, ShieldCheck] as const;

export function ManifestoSection() {
  const { lens, lensGeneration } = usePortfolio();

  return (
    <section
      id="manifesto"
      aria-labelledby="manifesto-heading"
      className="relative border-b border-[var(--border)]"
    >
      <SectionCrosshairs top={false} bottom />

      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.14em] uppercase text-[var(--accent)] mb-3">
              <span>SECTION 01</span>
              <span className="text-[var(--muted)]">{"//"}</span>
              <span className="text-[var(--muted)]">
                INFORMATION SCIENCE MANIFESTO
              </span>
            </div>
            <h2
              id="manifesto-heading"
              className="font-display font-bold text-3xl sm:text-5xl leading-[1.02] tracking-[-0.035em] text-[var(--ink)]"
            >
              Why Information Science Matters in 2027 GRC.
            </h2>
          </div>

          <div className="font-mono text-[11px] tracking-[0.1em] uppercase text-[var(--muted)] border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2 self-start md:self-auto">
            MODE:{" "}
            <span className="text-[var(--ink)] font-bold">
              {lens === "executive"
                ? "EXECUTIVE BRIEF"
                : "ARCHITECTURAL SPEC"}
            </span>
          </div>
        </div>

        {/* 3-Column Brutalist Hairline Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 border border-[var(--border-strong)] divide-y lg:divide-y-0 lg:divide-x divide-[var(--border)] bg-[var(--surface-elevated)]">
          {MANIFESTO_ITEMS.map((item, idx) => {
            const Icon = ICONS[idx];
            return (
              <article
                key={item.index}
                className="p-6 sm:p-8 flex flex-col justify-between gap-6"
              >
                <div>
                  {/* Card Top Index + Technical Icon */}
                  <div className="flex items-center justify-between gap-4 pb-5 mb-6 border-b border-[var(--border)]">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-2xl font-bold tracking-[-0.04em] text-[var(--accent)]">
                        {item.index}
                      </span>
                      <span className="border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[10px] font-semibold tracking-[0.1em] uppercase text-[var(--accent-secondary)]">
                        <ScrambleText
                          text={item.frameworkBadge}
                          triggerKey={lensGeneration}
                        />
                      </span>
                    </div>
                    <div className="h-9 w-9 border border-[var(--border-strong)] bg-[var(--surface)] flex items-center justify-center text-[var(--ink)]">
                      <Icon
                        className="h-4 w-4"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  {/* Card Title */}
                  <h3 className="font-display font-bold text-xl sm:text-2xl leading-[1.15] tracking-[-0.025em] text-[var(--ink)] mb-4">
                    {item.index} {item.title}
                  </h3>

                  {/* Dynamic Lens Copy */}
                  <p
                    key={`${item.index}-${lens}`}
                    className="lens-animate text-[15px] leading-[1.7] text-[var(--muted)]"
                  >
                    {item.copy[lens]}
                  </p>
                </div>

                {/* Footer Metric Strip */}
                <div className="pt-4 border-t border-[var(--border)] flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.12em] uppercase">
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
