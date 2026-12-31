"use client";

import React from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { CONTACT_INFO, HERO_CONTENT } from "@/data/portfolio";
import { usePortfolio } from "./PortfolioContext";
import { StencilArtwork } from "./StencilArtwork";

export function Hero() {
  const { triggerClick } = usePortfolio();

  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="border-b border-[var(--border)]"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 lg:pt-16 pb-12 sm:pb-16">
        {/* Balanced 2-Column Desktop Hero (60% Left Typography / 40% Right Interactive Stencil Art) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left ~60% (7 cols): Eyebrow, H1, Subheadline, Open Gallery Skill Tags, Primary CTAs */}
          <div className="lg:col-span-7 space-y-7">
            {/* Clean Recruiter-Friendly Credential Eyebrow */}
            <p className="inline-flex items-center gap-2.5 font-mono text-[11px] sm:text-xs font-semibold tracking-[0.09em] uppercase text-[var(--muted)]">
              <span
                className="h-2 w-2 bg-[var(--accent)] shrink-0"
                aria-hidden="true"
              />
              <span>{HERO_CONTENT.eyebrow}</span>
            </p>

            {/* Bold Swiss Geometric Display Headline */}
            <h1
              id="hero-heading"
              className="font-display font-bold text-[2.35rem] sm:text-[3.35rem] xl:text-[4rem] leading-[1.02] tracking-[-0.035em] text-[var(--ink)]"
            >
              {HERO_CONTENT.headline}
            </h1>

            {/* Crisp Subheadline */}
            <p className="text-lg sm:text-[1.22rem] leading-[1.62] text-[var(--muted)] max-w-[54ch]">
              {HERO_CONTENT.subheadline}
            </p>

            {/* Always-Visible Neo-Brutalist Gallery Skill Tags */}
            <div className="space-y-2.5 pt-1">
              <div className="font-mono text-[10px] font-semibold tracking-[0.12em] uppercase text-[var(--muted)]">
                CORE CAPABILITIES
              </div>
              <ul
                className="flex flex-wrap gap-2.5"
                aria-label="Core security and architecture skills"
              >
                {HERO_CONTENT.skills.map((skill) => (
                  <li
                    key={skill}
                    className="gallery-tag inline-flex items-center gap-2 px-3 py-1.5 font-mono text-[11px] font-semibold tracking-[0.08em] uppercase cursor-default"
                  >
                    <span
                      className="h-1.5 w-1.5 bg-[var(--accent)] shrink-0"
                      aria-hidden="true"
                    />
                    <span>{skill}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Primary CTAs with Sharp 2px Corners + Offset Hover Lift */}
            <div className="flex flex-col sm:flex-row gap-3.5 pt-2">
              <a
                href="#featured"
                onClick={() => triggerClick("tick")}
                className="gallery-cta inline-flex items-center justify-between gap-4 border-[1.5px] border-[var(--ink)] bg-[var(--ink)] px-5 py-3.5 font-mono text-xs font-semibold tracking-[0.09em] uppercase text-[var(--bg)] hover:bg-[var(--accent)] hover:border-[var(--accent)] hover:text-[var(--accent-ink)]"
              >
                <span>INSPECT GLASSBOX AUDITOR</span>
                <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>

              <a
                href={CONTACT_INFO.glassbox}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => triggerClick("tick")}
                className="gallery-cta inline-flex items-center justify-between gap-4 border-[1.5px] border-[var(--tag-border)] bg-[var(--card)] px-5 py-3.5 font-mono text-xs font-semibold tracking-[0.09em] uppercase text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <span>LAUNCH GLASSBOX LIVE DEMO</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right ~40% (5 cols): Interactive Techno-Banksy Stencil Artwork */}
          <div className="lg:col-span-5">
            <StencilArtwork />
          </div>
        </div>

        {/* Clean 3-Column Enterprise Pedigree Strip */}
        <div className="mt-14 sm:mt-16 rounded-[2px] border border-[var(--border)] bg-[var(--card)]">
          <div className="border-b border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 flex items-center justify-between">
            <span className="font-mono text-[10px] font-semibold tracking-[0.12em] uppercase text-[var(--muted)]">
              ENTERPRISE TRACK RECORD {"//"} PRODUCTION IAM &amp; ACCESS ARCHITECTURE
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
                  <span className="font-display text-sm sm:text-[15px] font-bold tracking-[0.1em] uppercase text-[var(--ink)]">
                    {item.org}
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.1em] text-[var(--accent)] font-semibold">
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
