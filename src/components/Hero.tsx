"use client";

import React from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { CONTACT_INFO, HERO_CONTENT } from "@/data/portfolio";
import { HeroSculpture3D } from "./HeroSculpture3D";
import { usePortfolio } from "./PortfolioContext";

export function Hero() {
  const { lens, triggerClick } = usePortfolio();

  return (
    <section id="top" aria-labelledby="hero-heading">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 pt-10 sm:pt-14 lg:pt-16 pb-20 sm:pb-28">
        {/* Balanced 2-Column Hero: Pure Typography Left / Frameless 3D Sculpture Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column */}
          <div className="lg:col-span-6 xl:col-span-7 space-y-7">
            <p className="inline-flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.09em] uppercase text-[var(--muted)]">
              <span
                className="h-1.5 w-1.5 bg-[var(--accent)] shrink-0"
                aria-hidden="true"
              />
              <span>{HERO_CONTENT.eyebrow}</span>
            </p>

            <h1
              id="hero-heading"
              className="font-display font-bold text-[2.4rem] sm:text-[3.5rem] xl:text-[4.25rem] leading-[1.0] tracking-[-0.038em] text-[var(--ink)]"
            >
              {HERO_CONTENT.headline}
            </h1>

            <p
              key={lens}
              className="lens-animate text-lg sm:text-[1.2rem] leading-[1.58] text-[var(--muted)] max-w-[46ch]"
            >
              {HERO_CONTENT.caption[lens]}
            </p>

            {/* Open, Scannable Architectural Skill Chips (Zero Heavy Black Bricks) */}
            <ul
              className="flex flex-wrap gap-2 pt-1"
              aria-label="Core security and architecture skills"
            >
              {HERO_CONTENT.skills.map((skill) => (
                <li
                  key={skill}
                  className="skill-chip inline-flex items-center gap-2 px-3 py-1.5 font-mono text-[10.5px] font-semibold tracking-[0.08em] uppercase cursor-default"
                >
                  <span
                    className="h-1.5 w-1.5 bg-[var(--accent)] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{skill}</span>
                </li>
              ))}
            </ul>

            {/* Clear Focal CTA Hierarchy: 1 Solid Primary + 1 Clean Ghost Secondary */}
            <div className="flex flex-wrap items-center gap-5 pt-2">
              <a
                href="#featured"
                onClick={() => triggerClick("tick")}
                className="primary-cta inline-flex items-center gap-3 px-6 py-3.5 font-mono text-xs font-semibold tracking-[0.09em] uppercase"
              >
                <span>INSPECT GLASSBOX</span>
                <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>

              <a
                href={CONTACT_INFO.glassbox}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => triggerClick("tick")}
                className="group inline-flex items-center gap-1.5 py-2 font-mono text-xs font-semibold tracking-[0.09em] uppercase text-[var(--ink)] hover:text-[var(--interactive)]"
              >
                <span className="border-b border-current pb-0.5">
                  LAUNCH LIVE DEMO
                </span>
                <ArrowUpRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>

          {/* Right Column: Frameless Floating Three.js 3D Sculpture (Zero Box Borders) */}
          <div className="lg:col-span-6 xl:col-span-5">
            <HeroSculpture3D />
          </div>
        </div>

        {/* Quiet Standalone Enterprise Trust Line (Spacious Breathing Room Below Fold) */}
        <div className="mt-16 sm:mt-20 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 font-mono text-[11px] tracking-[0.1em] uppercase text-[var(--muted)]">
          <span className="text-[10px] opacity-75">PRODUCTION IAM TENURE</span>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
            {HERO_CONTENT.pedigree.map((item) => (
              <span key={item.org} className="inline-flex items-center gap-2">
                <span className="font-bold text-[var(--ink)]">{item.org}</span>
                <span className="hidden md:inline opacity-75">
                  {item.role}
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
