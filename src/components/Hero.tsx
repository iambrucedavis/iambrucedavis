"use client";

import React from "react";
import { ArrowDown, ArrowUpRight, Eye, EyeOff } from "lucide-react";
import { CONTACT_INFO, HERO_CONTENT } from "@/data/portfolio";
import { DossierCrosshairs } from "./DossierCrosshairs";
import { usePortfolio } from "./PortfolioContext";
import { RedactionReveal } from "./RedactionReveal";

export function Hero() {
  const { lens, declassifiedAll, toggleDeclassifiedAll, triggerClick } =
    usePortfolio();

  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="relative border-b border-[var(--border)]"
    >
      <DossierCrosshairs bottom />

      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 lg:pt-16 pb-12 sm:pb-16">
        {/* Top Dossier Metadata Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4 mb-8 sm:mb-12">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[11px] font-semibold tracking-[0.11em] uppercase text-[var(--ink)]">
            <span className="inline-flex items-center gap-2">
              <span
                className="h-2 w-2 bg-[var(--accent)] shrink-0"
                aria-hidden="true"
              />
              <span>{HERO_CONTENT.fileRef}</span>
            </span>
            <span className="text-[var(--border-strong)] hidden sm:inline">
              |
            </span>
            <span className="text-[var(--muted)] font-normal">
              {HERO_CONTENT.credentialsLine}
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--accent)] bg-[var(--accent-soft)] px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--accent)]">
            STATUS: DECLASSIFIED
          </span>
        </div>

        {/* Main 12-Col Spacious Swiss Editorial Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left 8 Cols: Headline, Subheadline, Redaction Reveal Tags, Actions */}
          <div className="lg:col-span-8 space-y-7">
            <h1
              id="hero-heading"
              className="font-display font-bold text-[2.35rem] sm:text-[3.5rem] lg:text-[4.25rem] leading-[1.02] tracking-[-0.035em] text-[var(--ink)] max-w-[17ch]"
            >
              {HERO_CONTENT.headline}
            </h1>

            <p className="text-lg sm:text-[1.28rem] leading-[1.6] text-[var(--muted)] max-w-[54ch]">
              {HERO_CONTENT.subheadline}
            </p>

            {/* Interactive Redaction Reveal Highlight Strip */}
            <div className="space-y-2.5 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2 max-w-2xl">
                <span className="font-mono text-[10px] font-semibold tracking-[0.13em] uppercase text-[var(--muted)]">
                  CORE INTELLIGENCE DOMAINS {"//"} HOVER OR CLICK TO DECLASSIFY
                </span>
                <button
                  type="button"
                  onClick={toggleDeclassifiedAll}
                  className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold tracking-[0.1em] uppercase text-[var(--accent)] hover:underline cursor-pointer"
                >
                  {declassifiedAll ? (
                    <>
                      <EyeOff className="h-3 w-3" aria-hidden="true" />
                      <span>REDACT ALL</span>
                    </>
                  ) : (
                    <>
                      <Eye className="h-3 w-3" aria-hidden="true" />
                      <span>DECLASSIFY ALL</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {HERO_CONTENT.redactedHighlights.map((item) => (
                  <RedactionReveal
                    key={item.label}
                    label={item.label}
                    tone={item.tone}
                  />
                ))}
              </div>
            </div>

            {/* Primary Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <a
                href="#featured"
                onClick={() => triggerClick("tick")}
                className="dossier-btn inline-flex items-center justify-between gap-4 border border-[var(--ink)] bg-[var(--ink)] px-5 py-3.5 font-mono text-xs font-semibold tracking-[0.09em] uppercase text-[var(--bg)] hover:bg-[var(--accent)] hover:border-[var(--accent)] hover:text-[var(--accent-ink)]"
              >
                <span>Inspect GLASSBOX Auditor</span>
                <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>

              <a
                href={CONTACT_INFO.glassbox}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => triggerClick("tick")}
                className="dossier-btn inline-flex items-center justify-between gap-4 border border-[var(--border-strong)] bg-[var(--card)] px-5 py-3.5 font-mono text-xs font-semibold tracking-[0.09em] uppercase text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <span>Launch GLASSBOX Live Demo</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right 4 Cols: Minimalist Stencil Dossier Summary Plate (5-Second Scan Card) */}
          <aside className="lg:col-span-4 rounded-[2px] border border-[var(--border)] bg-[var(--card)] overflow-hidden">
            {/* Subtle Stencil Accent Top Strip */}
            <div className="h-2.5 stencil-hatch border-b border-[var(--border)]" />

            <div className="p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
                <span className="font-mono text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--ink)]">
                  DOSSIER SUMMARY
                </span>
                <span className="font-mono text-[10px] font-semibold tracking-[0.1em] uppercase text-[var(--amber)]">
                  {lens === "executive" ? "VIEW: EXECUTIVE" : "VIEW: TECHNICAL"}
                </span>
              </div>

              <dl className="space-y-3.5 font-mono text-xs">
                <div className="flex items-baseline justify-between gap-3 border-b border-[var(--border)] pb-2.5">
                  <dt className="text-[10px] tracking-[0.1em] uppercase text-[var(--muted)]">
                    SPECIALTY
                  </dt>
                  <dd className="text-right font-semibold text-[var(--ink)]">
                    AI Risk &amp; Cloud IAM
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-b border-[var(--border)] pb-2.5">
                  <dt className="text-[10px] tracking-[0.1em] uppercase text-[var(--muted)]">
                    EXPERIENCE
                  </dt>
                  <dd className="text-right font-semibold text-[var(--ink)]">
                    15+ Yrs Enterprise IAM
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-b border-[var(--border)] pb-2.5">
                  <dt className="text-[10px] tracking-[0.1em] uppercase text-[var(--muted)]">
                    CREDENTIALS
                  </dt>
                  <dd className="text-right font-semibold text-[var(--ink)]">
                    PMP · ISC2 CC
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-[10px] tracking-[0.1em] uppercase text-[var(--muted)]">
                    FLAGSHIP TOOL
                  </dt>
                  <dd className="text-right font-semibold text-[var(--accent)]">
                    GLASSBOX (LIVE)
                  </dd>
                </div>
              </dl>

              <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between font-mono text-[10px] tracking-[0.1em] uppercase text-[var(--muted)]">
                <span>LOCATION: CHARLOTTE, NC</span>
                <span className="text-[var(--ink)] font-semibold">REMOTE OK</span>
              </div>
            </div>
          </aside>
        </div>

        {/* Clean 3-Column Verified Tenure Strip */}
        <div className="mt-12 sm:mt-16 rounded-[2px] border border-[var(--border)] bg-[var(--card)]">
          <div className="border-b border-[var(--border)] bg-[var(--surface)] px-4 py-2 flex items-center justify-between">
            <span className="font-mono text-[10px] font-semibold tracking-[0.14em] uppercase text-[var(--muted)]">
              VERIFIED PRODUCTION TENURE {"//"} ENTERPRISE IAM &amp; ACCESS DELIVERY
            </span>
            <span className="font-mono text-[10px] font-semibold tracking-[0.12em] uppercase text-[var(--ink)] hidden sm:inline">
              15+ YEARS
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--border)]">
            {HERO_CONTENT.pedigree.map((item) => (
              <div
                key={item.org}
                className="px-5 py-4 sm:py-5 flex flex-col justify-between gap-1 bg-[var(--card)] hover:bg-[var(--surface)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm sm:text-[15px] font-bold tracking-[0.12em] uppercase text-[var(--ink)]">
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
