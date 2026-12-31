"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Activity,
  ArrowDown,
  ArrowUpRight,
  ChevronDown,
  FileDown,
  ShieldCheck,
} from "lucide-react";
import {
  CTI_CAPABILITY_GROUPS,
  EXPERIENCE_HIGHLIGHTS,
  PORTFOLIO_PROJECTS,
  SITE_PROFILE,
  THREAT_BRIEFS,
} from "@/data/site";
import { AnimatedStencil } from "./AnimatedStencil";
import { HeroThreatStage } from "./HeroThreatStage";
import { usePortfolio } from "./PortfolioContext";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

const TICKER_ITEMS = [
  "MITRE ATT&CK T1528 · OAUTH TOKEN THEFT",
  "MITRE ATLAS AML.T0051 · INDIRECT PROMPT INJECTION",
  "RFC 8693 · AGENTIC TOKEN DOWNSCOPING",
  "NIST AI RMF 1.0 · SHADOW AI VENDOR TRIAGE",
  "ENTRA ID · CONTINUOUS ACCESS EVALUATION (CAE)",
  "HASHICORP VAULT · DYNAMIC SECRET GOVERNANCE",
  "MITRE ATT&CK T1656 · HELP-DESK MFA RESET DEFENSE",
] as const;

type BriefFilter = "ALL" | "CRITICAL" | "ATT&CK" | "ATLAS";

function ExhibitLiveTelemetryStrip({ id }: { id: "glassbox" | "shadowvet" | "nightwatch" }) {
  if (id === "glassbox") {
    return (
      <div className="mt-4 rounded-[2px] border border-[var(--border)] bg-[#08090D]/90 px-3 py-2.5 space-y-2 font-mono text-[10px]">
        <div className="flex items-center justify-between uppercase">
          <span className="text-[var(--gold-ink)] font-bold">WILDCARD EXPOSURE</span>
          <span className="text-[var(--contained)] font-bold">91 → 16 REMEDIATED</span>
        </div>
        <div className="relative h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
          <div className="absolute inset-y-0 left-0 w-[86%] bg-[var(--crimson)]/25" />
          <div className="relative h-full rounded-full exposure-cycle-bar" />
        </div>
      </div>
    );
  }

  if (id === "shadowvet") {
    return (
      <div className="mt-4 rounded-[2px] border border-[var(--crimson)]/30 bg-[#08090D]/90 px-3 py-2.5 flex items-center justify-between gap-3 font-mono text-[10px]">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="signal-ripple absolute inline-flex h-full w-full rounded-full bg-[var(--crimson)]" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[var(--crimson)]" />
          </span>
          <span className="uppercase font-bold text-[var(--crimson-bright)]">
            5-AXIS EXPOSURE RADAR
          </span>
        </div>
        <span className="rounded-[2px] border border-[var(--crimson)]/50 bg-[var(--crimson-soft)] px-2 py-0.5 font-bold text-[#FF6B7D]">
          BLOCK · 84
        </span>
      </div>
    );
  }

  return (
    <div className="mt-4 rounded-[2px] border border-[var(--border)] bg-[#08090D]/90 px-3 py-2.5 space-y-2 font-mono text-[10px]">
      <div className="flex items-center justify-between uppercase">
        <span className="text-[var(--slate)] font-bold">T+03:15 · ENTRY VECTOR</span>
        <span className="text-[var(--crimson-bright)] font-bold">LIVE REPLAY →</span>
      </div>
      <svg viewBox="0 0 240 16" className="w-full h-3.5" aria-hidden="true">
        <line x1="12" y1="8" x2="112" y2="8" stroke="#EF233C" strokeWidth="2" className="attack-flow-dash" />
        <line x1="128" y1="8" x2="228" y2="8" stroke="#60A5FA" strokeOpacity="0.45" strokeWidth="1.5" />
        <circle r="3.2" fill="#FFFFFF" stroke="#EF233C" strokeWidth="1.5">
          <animateMotion dur="1.8s" repeatCount="indefinite" path="M 12 8 L 228 8" />
        </circle>
        <circle cx="12" cy="8" r="4" fill="#EF233C" />
        <circle cx="120" cy="8" r="4.5" fill="#08090D" stroke="#EF233C" strokeWidth="2" />
        <circle cx="228" cy="8" r="4" fill="#60A5FA" />
      </svg>
    </div>
  );
}

export function HomePage() {
  const { openContact } = usePortfolio();
  const pageRef = useRef<HTMLDivElement>(null);
  const [briefFilter, setBriefFilter] = useState<BriefFilter>("ALL");
  const [activeOrgIdx, setActiveOrgIdx] = useState<number>(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from(".hero-stagger", {
        y: 18,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      gsap.utils.toArray<HTMLElement>(".reveal-section").forEach((el) => {
        gsap.from(el, {
          y: 24,
          opacity: 0,
          duration: 0.65,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            once: true,
          },
        });
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const filteredBriefs = THREAT_BRIEFS.filter((brief) => {
    if (briefFilter === "ALL") return true;
    if (briefFilter === "CRITICAL") return brief.severity === "CRITICAL";
    return brief.frameworks.some((fw) =>
      fw.toUpperCase().includes(briefFilter)
    );
  });

  const activeExperience =
    EXPERIENCE_HIGHLIGHTS[activeOrgIdx] ?? EXPERIENCE_HIGHLIGHTS[0];

  return (
    <div
      ref={pageRef}
      id="top"
      className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]"
    >
      <SiteHeader />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section
          aria-label="Introduction"
          className="relative border-b border-[var(--border)] tactical-grid overflow-hidden"
        >
          {/* Dramatic Crimson Atmospheric Corner Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-[-10%] h-[460px] w-[520px] rounded-full bg-[var(--crimson)]/15 blur-[120px]"
          />

          <div className="relative mx-auto max-w-[1240px] px-4 sm:px-8 py-12 sm:py-16 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Left 6.5 -> 7 Columns */}
              <div className="lg:col-span-7 space-y-6">
                <div className="hero-stagger inline-flex items-center gap-2.5 rounded-[2px] border border-[var(--crimson)]/35 bg-[var(--crimson-soft)] px-3 py-1 font-mono text-[11px] font-semibold tracking-[0.12em] uppercase text-[#FF6B7D]">
                  <span
                    className="h-2 w-2 rounded-full bg-[var(--crimson)] pulse-beacon shrink-0"
                    aria-hidden="true"
                  />
                  <span>{SITE_PROFILE.heroEyebrow}</span>
                </div>

                <h1 className="hero-stagger font-display font-bold text-4xl sm:text-5xl lg:text-[3.6rem] leading-[1.02] tracking-[-0.035em] text-[var(--ink)] text-balance">
                  Exposing how adversaries abuse{" "}
                  <span className="text-[var(--crimson-bright)]">
                    enterprise identities
                  </span>{" "}
                  and AI.
                </h1>

                <p className="hero-stagger max-w-[58ch] text-base sm:text-[17px] leading-[1.7] text-[var(--ink-body)]">
                  {SITE_PROFILE.heroSummary}
                </p>

                {/* Primary Actions */}
                <div className="hero-stagger flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href="#projects"
                    className="primary-cta inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold tracking-[0.1em] uppercase"
                  >
                    <span>Explore Portfolio</span>
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={openContact}
                    className="inline-flex items-center gap-2 rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] px-5 py-3 text-xs font-semibold tracking-[0.1em] uppercase text-[var(--ink)] hover:border-[var(--crimson)] hover:text-[var(--crimson-bright)] cursor-pointer transition-colors"
                  >
                    <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Resume &amp; Contact</span>
                  </button>
                </div>

                {/* High-Contrast Enterprise Proof Rail */}
                <div className="hero-stagger grid grid-cols-1 sm:grid-cols-12 gap-5 sm:gap-4 border-t border-[var(--border)] pt-6">
                  <div className="sm:col-span-3">
                    <div className="font-display text-2xl font-bold tracking-[-0.03em] text-[var(--ink)]">
                      15+ Years
                    </div>
                    <div className="mt-1 text-xs font-medium text-[var(--muted)]">
                      Enterprise IAM &amp; Security
                    </div>
                  </div>

                  <div className="sm:col-span-4">
                    <div className="font-display text-2xl font-bold tracking-[-0.03em] text-[var(--ink)]">
                      PMP · ISC2 CC
                    </div>
                    <div className="mt-1 text-xs font-medium text-[var(--muted)]">
                      Certified Delivery &amp; Cyber
                    </div>
                  </div>

                  <div className="sm:col-span-5">
                    <div className="font-display text-2xl font-bold tracking-[-0.03em] text-[var(--ink)]">
                      Fortune 500
                    </div>
                    <div className="mt-1 text-xs font-medium text-[var(--muted)] whitespace-nowrap">
                      Bank of America · Wells Fargo · Starbucks
                    </div>
                  </div>
                </div>
              </div>

              {/* Right 5 Columns: Interactive Live Threat Radar & Vector Explorer */}
              <div className="hero-stagger lg:col-span-5">
                <HeroThreatStage />
              </div>
            </div>
          </div>
        </section>

        {/* KINETIC THREAT SIGNAL TICKER */}
        <div
          aria-label="Tracked threat intelligence techniques"
          className="ticker-wrap border-b border-[var(--crimson)]/25 bg-[#0C0E14] py-2.5 overflow-hidden select-none"
        >
          <div className="ticker-track font-mono text-[11px] font-semibold tracking-[0.11em] uppercase text-[var(--muted)]">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center shrink-0">
                {TICKER_ITEMS.map((item) => (
                  <span key={`${dup}-${item}`} className="inline-flex items-center">
                    <span className="mx-5 h-1.5 w-1.5 rounded-full bg-[var(--crimson)]" />
                    <span className="hover:text-[var(--ink)] transition-colors">
                      {item}
                    </span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* SECTION 01: INTERACTIVE PORTFOLIO EXHIBITS */}
        <section
          id="projects"
          aria-labelledby="projects-heading"
          className="reveal-section border-b border-[var(--border)] py-16 sm:py-22"
        >
          <div className="mx-auto max-w-[1240px] px-4 sm:px-8 space-y-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border-strong)] pb-6">
              <div className="space-y-2">
                <p className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--crimson-bright)]">
                  01 {"//"} INTERACTIVE SECURITY TOOLS
                </p>
                <h2
                  id="projects-heading"
                  className="font-display font-bold text-3xl sm:text-4xl tracking-[-0.03em] text-[var(--ink)] text-balance"
                >
                  Applied Threat Intelligence Exhibits
                </h2>
              </div>
              <p className="max-w-md text-sm leading-[1.65] text-[var(--muted)]">
                Three interactive intelligence tools translating cloud identity sprawl, Shadow AI risk, and multi-stage intrusions into live SOC and executive decisions.
              </p>
            </div>

            <div className="space-y-8">
              {PORTFOLIO_PROJECTS.map((project, idx) => {
                const reverseDesktop = idx === 1;
                return (
                  <article
                    key={project.id}
                    className="obsidian-panel group rounded-[2px] overflow-hidden"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
                      {/* Animated Obsidian Specimen Visual Column */}
                      <div
                        className={`relative md:col-span-5 flex flex-col justify-between tactical-dots bg-[#0B0D13] p-6 sm:p-7 overflow-hidden border-b md:border-b-0 ${
                          reverseDesktop
                            ? "md:order-2 md:border-l border-[var(--border)]"
                            : "md:order-1 md:border-r border-[var(--border)]"
                        }`}
                      >
                        {/* Subtle Breathing Accent Glow Behind Stencil */}
                        <div
                          aria-hidden="true"
                          className="halo-breathe pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-52 w-52 rounded-full group-hover:opacity-50 blur-[56px] transition-opacity duration-500"
                          style={{ backgroundColor: project.accentHex }}
                        />

                        {/* Hover-Activated Sweeping Laser Scan Line */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 h-[2px] opacity-0 group-hover:opacity-100 laser-scan-bar"
                          style={{
                            background: `linear-gradient(90deg, transparent, ${project.accentHex}, transparent)`,
                          }}
                        />

                        <div className="relative z-10 flex items-center justify-between font-mono text-[11px] font-semibold tracking-[0.1em] uppercase">
                          <span style={{ color: project.accentInkHex }}>
                            EXHIBIT {project.index}
                          </span>
                          <span className="rounded-[2px] border border-[var(--border)] bg-[#11141C] px-2 py-0.5 text-[10px] text-[var(--muted)]">
                            {project.status}
                          </span>
                        </div>

                        <div className="relative z-10 mx-auto my-5 aspect-square w-full max-w-[215px]">
                          <AnimatedStencil
                            variant={project.id}
                            src={project.stencilSrc}
                            alt={project.stencilAlt}
                            className="h-full w-full"
                          />
                        </div>

                        <div className="relative z-10">
                          <ExhibitLiveTelemetryStrip id={project.id} />
                        </div>
                      </div>

                      {/* Details & Controls Column */}
                      <div
                        className={`md:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-center space-y-5 ${
                          reverseDesktop ? "md:order-1" : "md:order-2"
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="inline-flex items-center gap-2 font-mono text-xs font-bold tracking-[0.12em] uppercase">
                            <span
                              className="h-2 w-2 rounded-full shrink-0"
                              style={{
                                backgroundColor: project.accentHex,
                                boxShadow: `0 0 10px ${project.accentHex}`,
                              }}
                              aria-hidden="true"
                            />
                            <span style={{ color: project.accentInkHex }}>
                              {project.index} {"//"} {project.name}
                            </span>
                          </div>

                          <h3 className="font-display font-bold text-2xl sm:text-[2rem] leading-[1.12] tracking-[-0.025em] text-[var(--ink)] text-balance">
                            {project.shortTitle}
                          </h3>
                        </div>

                        <p className="text-[15.5px] leading-[1.68] text-[var(--ink-body)]">
                          {project.summary}
                        </p>

                        <p
                          className="border-l-2 pl-4 text-sm leading-[1.62] text-[var(--muted)]"
                          style={{ borderColor: project.accentHex }}
                        >
                          <strong className="font-semibold text-[var(--ink)]">
                            CTI lens:{" "}
                          </strong>
                          {project.ctiFocus}
                        </p>

                        <ul className="flex flex-wrap gap-2 pt-1">
                          {project.capabilities.map((cap) => (
                            <li
                              key={cap}
                              className="rounded-[2px] border border-[var(--border)] bg-[#0B0D13] px-2.5 py-1 text-xs font-medium text-[var(--ink-body)]"
                            >
                              {cap}
                            </li>
                          ))}
                        </ul>

                        <div className="flex flex-wrap items-center gap-3 pt-2">
                          <Link
                            href={project.href}
                            className="primary-cta inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold tracking-[0.09em] uppercase"
                          >
                            <span>{project.ctaLabel}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>

                          {project.externalHref && project.externalLabel && (
                            <a
                              href={project.externalHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-2.5 text-xs font-semibold tracking-[0.09em] uppercase text-[var(--ink)] hover:border-[var(--gold)] hover:text-[var(--gold-ink)] transition-colors"
                            >
                              <span>{project.externalLabel}</span>
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 02: INTERACTIVE FILTERABLE THREAT INTELLIGENCE MATRIX */}
        <section
          id="briefs"
          aria-labelledby="briefs-heading"
          className="reveal-section border-b border-[var(--border)] bg-[#0B0D13]/75 py-16 sm:py-22"
        >
          <div className="mx-auto max-w-[1240px] px-4 sm:px-8 space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
              <div className="space-y-2">
                <p className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--crimson-bright)]">
                  02 {"//"} THREAT INTELLIGENCE MATRIX
                </p>
                <h2
                  id="briefs-heading"
                  className="font-display font-bold text-3xl sm:text-4xl tracking-[-0.03em] text-[var(--ink)] text-balance"
                >
                  Adversary Patterns I Track
                </h2>
              </div>

              {/* Interactive Filter Pills */}
              <div
                role="group"
                aria-label="Filter threat intelligence briefs"
                className="flex flex-wrap items-center gap-2"
              >
                {(
                  [
                    { id: "ALL", label: "All Briefs" },
                    { id: "CRITICAL", label: "Critical Only" },
                    { id: "ATT&CK", label: "MITRE ATT&CK" },
                    { id: "ATLAS", label: "MITRE ATLAS" },
                  ] as const
                ).map((f) => {
                  const active = briefFilter === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setBriefFilter(f.id)}
                      aria-pressed={active}
                      className={`rounded-[2px] border px-3 py-1.5 font-mono text-[11px] font-semibold tracking-[0.08em] uppercase cursor-pointer transition-all ${
                        active
                          ? "border-[var(--crimson)] bg-[var(--crimson)] text-white shadow-[0_0_18px_-4px_rgba(239,35,60,0.75)]"
                          : "border-[var(--border)] bg-[var(--card)] text-[var(--muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
                      }`}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-[2px] border border-[var(--border-strong)] divide-y divide-[var(--border)] bg-[var(--card)] overflow-hidden">
              {filteredBriefs.map((brief, idx) => {
                const isCritical = brief.severity === "CRITICAL";
                return (
                  <details
                    key={brief.id}
                    open={idx === 0}
                    className="intel-brief-row group border-l-2 border-l-transparent open:border-l-[var(--crimson)] transition-colors"
                  >
                    <summary className="cursor-pointer px-5 sm:px-7 py-5 sm:py-6 hover:bg-[#161A25] transition-colors">
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="space-y-2 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[11px] font-bold tracking-[0.11em] uppercase text-[var(--muted)]">
                              {brief.code}
                            </span>
                            <span
                              className={`rounded-[2px] border px-2 py-0.5 font-mono text-[10.5px] font-bold tracking-[0.09em] uppercase ${
                                isCritical
                                  ? "border-[var(--crimson)]/45 bg-[var(--crimson-soft)] text-[#FF6B7D]"
                                  : "border-[var(--gold)]/45 bg-[var(--gold-soft)] text-[var(--gold-ink)]"
                              }`}
                            >
                              {brief.severity}
                            </span>
                            <span className="font-mono text-[10.5px] font-medium tracking-[0.08em] uppercase text-[var(--muted)]">
                              {brief.confidence}
                            </span>
                          </div>

                          <h3 className="font-display font-bold text-xl sm:text-2xl tracking-[-0.02em] text-[var(--ink)]">
                            {brief.title}
                          </h3>

                          <p className="max-w-[74ch] text-sm sm:text-[15px] leading-[1.6] text-[var(--ink-body)]">
                            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--crimson-bright)] mr-2">
                              BLUF:
                            </span>
                            {brief.bluf}
                          </p>
                        </div>

                        <div className="flex items-center justify-between lg:flex-col lg:items-end gap-3 shrink-0">
                          <div className="flex flex-wrap gap-1.5 lg:justify-end">
                            {brief.frameworks.map((fw) => (
                              <span
                                key={fw}
                                className="rounded-[2px] border border-[var(--border)] bg-[#090B10] px-2 py-0.5 font-mono text-[10.5px] font-semibold tracking-[0.05em] text-[var(--ink-body)]"
                              >
                                {fw}
                              </span>
                            ))}
                          </div>
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--muted)] group-hover:text-[var(--ink)]">
                            <span className="group-open:hidden">Expand analysis</span>
                            <span className="hidden group-open:inline">Hide analysis</span>
                            <ChevronDown
                              className="intel-brief-chevron h-4 w-4 transition-transform duration-200"
                              aria-hidden="true"
                            />
                          </span>
                        </div>
                      </div>
                    </summary>

                    <div className="border-t border-[var(--border)] bg-[#0C0F16] px-5 sm:px-7 py-6 space-y-5">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:divide-x md:divide-[var(--border)]">
                        <div className="space-y-1.5">
                          <div className="font-mono text-[11px] font-bold tracking-[0.1em] uppercase text-[var(--slate)]">
                            01 {"//"} Initial Access
                          </div>
                          <p className="text-sm leading-[1.65] text-[var(--ink-body)]">
                            {brief.initialAccess}
                          </p>
                        </div>

                        <div className="md:pl-6 space-y-1.5">
                          <div className="font-mono text-[11px] font-bold tracking-[0.1em] uppercase text-[var(--crimson-bright)]">
                            02 {"//"} Blast Radius
                          </div>
                          <p className="text-sm leading-[1.65] text-[var(--ink-body)]">
                            {brief.impact}
                          </p>
                        </div>

                        <div className="md:pl-6 space-y-1.5">
                          <div className="font-mono text-[11px] font-bold tracking-[0.1em] uppercase text-[var(--contained)]">
                            03 {"//"} Containment Control
                          </div>
                          <p className="text-sm leading-[1.65] text-[var(--ink-body)]">
                            {brief.containment}
                          </p>
                        </div>
                      </div>

                      <div className="flex justify-end border-t border-[var(--border)] pt-4">
                        <Link
                          href={brief.relatedProject.href}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.08em] uppercase text-[var(--crimson-bright)] hover:text-white transition-colors"
                        >
                          <span>Simulate live in {brief.relatedProject.name}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </details>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 03: INTERACTIVE ENTERPRISE TRACK RECORD & CAPABILITIES */}
        <section
          id="experience"
          aria-labelledby="experience-heading"
          className="reveal-section py-16 sm:py-22"
        >
          <div className="mx-auto max-w-[1240px] px-4 sm:px-8 space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              <div className="lg:col-span-7 space-y-2">
                <p className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--crimson-bright)]">
                  03 {"//"} ENTERPRISE TRACK RECORD
                </p>
                <h2
                  id="experience-heading"
                  className="font-display font-bold text-3xl sm:text-4xl tracking-[-0.03em] text-[var(--ink)] text-balance"
                >
                  Why Enterprise IAM Makes Better Threat Intelligence
                </h2>
              </div>
              <p className="lg:col-span-5 text-sm leading-[1.68] text-[var(--muted)]">
                Modern intrusions rarely start with custom malware—they abuse valid OAuth grants, unrotated non-human secrets, and help-desk recovery workflows. Fifteen years operating enterprise identity systems lets me evaluate attacker tradecraft from the defender&apos;s side.
              </p>
            </div>

            {/* Interactive Enterprise Career Explorer */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Left 5 Columns: Selectable Organization Rail */}
              <div
                role="tablist"
                aria-label="Enterprise IAM organizations"
                className="lg:col-span-5 flex flex-col gap-3"
              >
                {EXPERIENCE_HIGHLIGHTS.map((item, idx) => {
                  const active = idx === activeOrgIdx;
                  return (
                    <button
                      key={item.org}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveOrgIdx(idx)}
                      className={`text-left rounded-[2px] border p-5 transition-all cursor-pointer ${
                        active
                          ? "border-[var(--crimson)] bg-[#141824] shadow-[0_0_28px_-10px_rgba(239,35,60,0.45)]"
                          : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--border-strong)] hover:bg-[#141822]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] text-[var(--crimson-bright)]">
                          0{idx + 1} {"//"} {item.sector}
                        </span>
                        <Activity
                          className={`h-3.5 w-3.5 ${
                            active ? "text-[var(--crimson)]" : "text-[var(--muted)] opacity-40"
                          }`}
                          aria-hidden="true"
                        />
                      </div>
                      <div className="mt-1 font-display font-bold text-xl text-[var(--ink)]">
                        {item.org}
                      </div>
                      <div className="mt-0.5 text-xs text-[var(--muted)]">
                        {item.domain}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right 7 Columns: Animated Active Organization Impact Brief */}
              <div
                key={activeExperience.org}
                className="lens-animate lg:col-span-7 rounded-[2px] border border-[var(--border-strong)] bg-[#10131C] p-6 sm:p-8 flex flex-col justify-between gap-6 relative overflow-hidden"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[var(--crimson)]/12 blur-[70px]"
                />

                <div className="relative z-10 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-4">
                    <div>
                      <span className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--crimson-bright)]">
                        ENTERPRISE IMPACT DOSSIER
                      </span>
                      <h3 className="mt-1 font-display font-bold text-2xl sm:text-3xl text-[var(--ink)]">
                        {activeExperience.org}
                      </h3>
                    </div>
                    <span className="rounded-[2px] border border-[var(--border-strong)] bg-[#090B10] px-3 py-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--gold-ink)]">
                      {activeExperience.sector}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--muted)]">
                      Operational Scope
                    </div>
                    <p className="text-[15.5px] leading-[1.7] text-[var(--ink-body)]">
                      {activeExperience.summary}
                    </p>
                  </div>

                  <div className="rounded-[2px] border border-[var(--crimson)]/30 bg-[var(--crimson-soft)]/50 p-4 space-y-1.5">
                    <div className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#FF6B7D]">
                      Direct Threat Intelligence Value
                    </div>
                    <p className="text-sm leading-[1.65] text-[var(--ink)]">
                      {activeExperience.ctiRelevance}
                    </p>
                  </div>
                </div>

                <div className="relative z-10 flex items-center justify-between border-t border-[var(--border)] pt-4 font-mono text-[11px] uppercase tracking-[0.09em] text-[var(--muted)]">
                  <span>DOMAIN: {activeExperience.domain}</span>
                  <span className="text-[var(--crimson-bright)] font-bold">
                    0{activeOrgIdx + 1} / 0{EXPERIENCE_HIGHLIGHTS.length}
                  </span>
                </div>
              </div>
            </div>

            {/* Core CTI & Security Capabilities Matrix */}
            <div className="rounded-[2px] border border-[var(--border)] bg-[var(--card)] p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
                <div className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.11em] uppercase text-[var(--ink)]">
                  <ShieldCheck className="h-4 w-4 text-[var(--crimson)]" aria-hidden="true" />
                  <span>Core Analyst Capabilities &amp; Credentials</span>
                </div>
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--muted)]">
                  PMP · ISC2 CC · 15+ YEARS ENTERPRISE SECURITY
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {CTI_CAPABILITY_GROUPS.map((group) => (
                  <div key={group.category} className="space-y-3">
                    <h3 className="text-xs font-bold tracking-[0.08em] uppercase text-[var(--crimson-bright)]">
                      {group.category}
                    </h3>
                    <ul className="space-y-2 text-sm text-[var(--ink-body)]">
                      {group.items.map((skill) => (
                        <li key={skill} className="leading-[1.5]">
                          {skill}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* High-Contrast Signal-Red Accent CTA Banner */}
            <div className="relative overflow-hidden rounded-[2px] border border-[var(--crimson)]/45 bg-gradient-to-r from-[#160B10] via-[#12141D] to-[#0D1017] p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-12 top-1/2 -translate-y-1/2 h-48 w-48 rounded-full bg-[var(--crimson)]/25 blur-[64px]"
              />
              <div className="relative z-10 space-y-1.5">
                <p className="font-mono text-[11px] font-semibold tracking-[0.13em] uppercase text-[#FF6B7D]">
                  HIRING FOR CYBER THREAT INTELLIGENCE?
                </p>
                <h3 className="font-display font-bold text-2xl sm:text-[1.75rem] tracking-[-0.025em] text-[var(--ink)] text-balance">
                  Let&apos;s talk threat intelligence, identity risk, and security operations.
                </h3>
              </div>

              <div className="relative z-10 flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={openContact}
                  className="primary-cta inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold tracking-[0.1em] uppercase cursor-pointer"
                >
                  <span>Resume &amp; Contact</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
