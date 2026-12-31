"use client";

import React from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { CONTACT_INFO, HERO_CONTENT } from "@/data/portfolio";
import { usePortfolio } from "./PortfolioContext";
import { StencilArtwork } from "./StencilArtwork";

export function Hero() {
  const { lens, triggerClick } = usePortfolio();

  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="border-b border-[var(--border)]"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-12 sm:pb-16">
        {/* Balanced 2-Column Desktop Hero (60% Left Typography / 40% Right Interactive Stencil Art) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left ~60% */}
          <div className="lg:col-span-7 space-y-6">
            <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.09em] uppercase text-[var(--muted)]">
              <span
                className="h-2 w-2 bg-[var(--accent)] shrink-0"
                aria-hidden="true"
              />
              <span>{HERO_CONTENT.eyebrow}</span>
            </p>

            <h1
              id="hero-heading"
              className="font-display font-bold text-[2.3rem] sm:text-[3.35rem] xl:text-[4rem] leading-[1.01] tracking-[-0.035em] text-[var(--ink)]"
            >
              {HERO_CONTENT.headline}
            </h1>

            {/* Concise 1-Line Caption */}
            <p
              key={lens}
              className="lens-animate text-lg sm:text-[1.18rem] leading-[1.55] text-[var(--muted)] max-w-[48ch]"
            >
              {HERO_CONTENT.caption[lens]}
            </p>

            {/* Always-Visible Neo-Brutalist Gallery Skill Tags */}
            <ul
              className="flex flex-wrap gap-2.5 pt-1"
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

            {/* Primary CTAs */}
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

            {/* Compact Single-Row Enterprise Pedigree */}
            <div className="pt-4 border-t border-[var(--border)] flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px]">
              {HERO_CONTENT.pedigree.map((item) => (
                <span key={item.org} className="inline-flex items-center gap-2">
                  <span className="font-bold tracking-[0.09em] text-[var(--ink)]">
                    {item.org}
                  </span>
                  <span className="text-[var(--muted)] hidden sm:inline">
                    · {item.role}
                  </span>
                </span>
              ))}
            </div>
          </div>

          {/* Right ~40%: Multi-Layered 3D Parallax & Cursor-Tracking CCTV + X-Ray Loupe */}
          <div className="lg:col-span-5">
            <StencilArtwork />
          </div>
        </div>
      </div>
    </section>
  );
}
