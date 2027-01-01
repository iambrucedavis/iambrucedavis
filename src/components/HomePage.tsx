"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock,
  Copy,
  ExternalLink,
  FileDown,
  Mail,
  Play,
  ShieldCheck,
} from "lucide-react";
import {
  CTI_CAPABILITY_GROUPS,
  EXPERIENCE_HIGHLIGHTS,
  PORTFOLIO_PROJECTS,
  SITE_PROFILE,
  THREAT_BRIEFS,
  WORKFLOW_STEPS,
} from "@/data/site";
import { AnimatedStencil } from "./AnimatedStencil";
import { HeroThreatStage } from "./HeroThreatStage";
import { usePortfolio } from "./PortfolioContext";
import { RecruiterTourDialog } from "./RecruiterTourDialog";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

type BriefFilter = "ALL" | "CRITICAL" | "ATT&CK" | "ATLAS";

export function HomePage() {
  const { lens, setLens } = usePortfolio();
  const [briefFilter, setBriefFilter] = useState<BriefFilter>("ALL");
  const [expandedBriefId, setExpandedBriefId] = useState<string | null>(null);
  const [activeOrgIdx, setActiveOrgIdx] = useState<number>(0);
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);
  const [tourOpen, setTourOpen] = useState<boolean>(false);
  const orgTabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const filteredBriefs = THREAT_BRIEFS.filter((brief) => {
    if (briefFilter === "ALL") return true;
    if (briefFilter === "CRITICAL") return brief.severity === "CRITICAL";
    return brief.frameworks.some((fw) =>
      fw.toUpperCase().includes(briefFilter)
    );
  });

  const activeExperience =
    EXPERIENCE_HIGHLIGHTS[activeOrgIdx] ?? EXPERIENCE_HIGHLIGHTS[0];

  const handleOrgKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    const count = EXPERIENCE_HIGHLIGHTS.length;
    let nextIdx = idx;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      nextIdx = (idx + 1) % count;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      nextIdx = (idx - 1 + count) % count;
    } else if (e.key === "Home") {
      nextIdx = 0;
    } else if (e.key === "End") {
      nextIdx = count - 1;
    } else {
      return;
    }
    e.preventDefault();
    setActiveOrgIdx(nextIdx);
    orgTabRefs.current[nextIdx]?.focus();
  };

  const handleCopyEmailInline = async () => {
    try {
      await navigator.clipboard.writeText(SITE_PROFILE.email);
    } catch {
      const input = document.createElement("input");
      input.value = SITE_PROFILE.email;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      input.remove();
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2400);
  };

  const filterLabels: { id: BriefFilter; plain: string; technical: string }[] = [
    { id: "ALL", plain: "All Topics", technical: "All Briefs" },
    { id: "CRITICAL", plain: "Highest Risk", technical: "Critical Only" },
    { id: "ATT&CK", plain: "Account Attacks", technical: "MITRE ATT&CK" },
    { id: "ATLAS", plain: "AI Attacks", technical: "MITRE ATLAS" },
  ];

  return (
    <div
      id="top"
      className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]"
    >
      <SiteHeader />

      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {/* HERO SECTION */}
        <section
          aria-labelledby="hero-heading"
          className="relative border-b border-[var(--border)] tactical-grid overflow-hidden"
        >
          <div className="relative mx-auto max-w-[1240px] px-4 sm:px-8 py-5 sm:py-12 lg:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-center">
              {/* Left 7 Columns */}
              <div className="lg:col-span-7 space-y-4 sm:space-y-5">
                {/* Eyebrow + Compact Mobile Reading-Mode Pill (keeps proof & demos above the 390x844 fold) */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 rounded-[2px] border border-[var(--crimson-border)] bg-[var(--crimson-soft)] px-2.5 sm:px-3 py-1 font-mono text-[11px] sm:text-xs font-bold tracking-[0.07em] uppercase text-[var(--crimson-bright)]">
                    <span>{SITE_PROFILE.heroEyebrow}</span>
                  </span>

                  <div
                    role="radiogroup"
                    aria-label="Portfolio reading mode"
                    className="md:hidden inline-flex items-center rounded-[2px] border border-[var(--border-strong)] bg-[var(--surface)] p-0.5"
                  >
                    <button
                      type="button"
                      role="radio"
                      aria-checked={lens === "plain"}
                      onClick={() => setLens("plain")}
                      className={`min-h-[36px] rounded-[2px] px-2.5 text-[11px] font-semibold cursor-pointer transition-colors ${
                        lens === "plain"
                          ? "bg-[var(--crimson)] text-white"
                          : "text-[var(--muted)]"
                      }`}
                    >
                      Plain
                    </button>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={lens === "technical"}
                      onClick={() => setLens("technical")}
                      className={`min-h-[36px] rounded-[2px] px-2.5 text-[11px] font-semibold cursor-pointer transition-colors ${
                        lens === "technical"
                          ? "bg-[var(--crimson)] text-white"
                          : "text-[var(--muted)]"
                      }`}
                    >
                      Technical
                    </button>
                  </div>
                </div>

                <h1
                  id="hero-heading"
                  className="font-display font-bold text-[1.85rem] sm:text-5xl lg:text-[3.35rem] leading-[1.06] tracking-[-0.03em] text-[var(--ink)] text-balance"
                >
                  {lens === "plain" ? (
                    <>
                      {SITE_PROFILE.plainHeroHeadlineStart}
                      <span className="text-[var(--crimson-bright)]">
                        {SITE_PROFILE.plainHeroHeadlineAccent}
                      </span>
                      {SITE_PROFILE.plainHeroHeadlineEnd}
                    </>
                  ) : (
                    <>
                      {SITE_PROFILE.technicalHeroHeadlineStart}
                      <span className="text-[var(--crimson-bright)]">
                        {SITE_PROFILE.technicalHeroHeadlineAccent}
                      </span>
                      {SITE_PROFILE.technicalHeroHeadlineEnd}
                    </>
                  )}
                </h1>

                <p className="max-w-[60ch] text-[15px] sm:text-[17px] leading-[1.6] sm:leading-[1.68] text-[var(--ink-body)]">
                  {lens === "plain"
                    ? SITE_PROFILE.plainHeroSummary
                    : SITE_PROFILE.technicalHeroSummary}
                </p>

                {/* Primary Above-the-Fold Entry Points (All >= 48px touch height) */}
                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 pt-0.5">
                  <Link
                    href="/projects/glassbox"
                    className="primary-cta inline-flex min-h-[48px] items-center justify-center gap-2 px-5 py-3 text-xs font-semibold tracking-[0.08em] uppercase"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    <span>Launch Live Demo</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => setTourOpen(true)}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] px-5 py-3 text-xs font-semibold tracking-[0.08em] uppercase text-[var(--ink)] hover:border-[var(--crimson)] hover:text-[var(--crimson-bright)] cursor-pointer transition-colors"
                  >
                    <Clock className="h-4 w-4 text-[var(--crimson-bright)]" aria-hidden="true" />
                    <span>10-Second Recruiter Tour</span>
                  </button>
                </div>

                {/* Direct 1-Click Exhibit Launcher Bar (0 scrolls + 1 click to all 3 tools) */}
                <div
                  aria-label="Direct interactive tool launchers"
                  className="grid grid-cols-3 gap-2 pt-0.5"
                >
                  {[
                    {
                      href: "/projects/glassbox",
                      name: "GLASSBOX",
                      role: "AI & IAM Audit",
                      accent: "var(--gold-ink)",
                    },
                    {
                      href: "/projects/shadowvet",
                      name: "SHADOWVET",
                      role: "AI GRC / TPRM",
                      accent: "var(--crimson-bright)",
                    },
                    {
                      href: "/projects/nightwatch",
                      name: "NIGHTWATCH",
                      role: "CTI Replay",
                      accent: "var(--slate-ink)",
                    },
                  ].map((tool) => (
                    <Link
                      key={tool.name}
                      href={tool.href}
                      className="group flex min-h-[48px] flex-col justify-center rounded-[2px] border border-[var(--border)] bg-[var(--card)] px-2.5 sm:px-3 py-2 hover:border-[var(--crimson)] transition-colors"
                    >
                      <span className="flex items-center justify-between gap-1 font-mono text-[10.5px] sm:text-[11px] font-bold tracking-[0.05em] uppercase">
                        <span style={{ color: tool.accent }}>{tool.name}</span>
                        <ArrowUpRight
                          className="h-3 w-3 shrink-0 text-[var(--muted)] group-hover:text-[var(--crimson-bright)] transition-colors"
                          aria-hidden="true"
                        />
                      </span>
                      <span className="mt-0.5 text-[11px] sm:text-xs font-medium text-[var(--ink-body)] truncate">
                        {tool.role}
                      </span>
                    </Link>
                  ))}
                </div>

                {/* High-Contrast Enterprise Proof Rail (Fits Above 844px Fold on Mobile) */}
                <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 border-t border-[var(--border)] pt-4">
                  <div>
                    <dt className="text-[11px] sm:text-xs font-medium text-[var(--muted)]">
                      Experience
                    </dt>
                    <dd className="mt-0.5 font-display text-lg sm:text-2xl font-bold tracking-[-0.02em] text-[var(--ink)]">
                      15+ Years
                    </dd>
                  </div>

                  <div>
                    <dt className="text-[11px] sm:text-xs font-medium text-[var(--muted)]">
                      Certifications
                    </dt>
                    <dd className="mt-0.5 font-display text-lg sm:text-2xl font-bold tracking-[-0.02em] text-[var(--ink)]">
                      PMP · ISC2 CC
                    </dd>
                  </div>

                  <div className="col-span-2 sm:col-span-1">
                    <dt className="text-[11px] sm:text-xs font-medium text-[var(--muted)]">
                      Enterprise Background
                    </dt>
                    <dd className="mt-0.5 font-display text-sm sm:text-lg font-bold leading-snug text-[var(--ink)]">
                      Bank of America, Wells Fargo &amp; Starbucks
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Right 5 Columns: Interactive Threat Map */}
              <div className="lg:col-span-5">
                <HeroThreatStage />
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 01: HOMEBREWED CYBER INTELLIGENCE PROJECTS */}
        <section
          id="projects"
          aria-labelledby="projects-heading"
          className="border-b border-[var(--border)] py-12 sm:py-18"
        >
          <div className="mx-auto max-w-[1240px] px-4 sm:px-8 space-y-8 sm:space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[var(--border-strong)] pb-5">
              <div className="space-y-1.5">
                <p className="font-mono text-xs font-bold tracking-[0.12em] uppercase text-[var(--crimson-bright)]">
                  01 · Homebrewed Security Tools
                </p>
                <h2
                  id="projects-heading"
                  className="font-display font-bold text-2xl sm:text-4xl tracking-[-0.025em] text-[var(--ink)] text-balance"
                >
                  {lens === "plain"
                    ? "Three Interactive Tools You Can Test Right Now"
                    : "Applied Cyber Threat Intelligence Exhibits"}
                </h2>
              </div>
              <p className="max-w-md text-sm leading-[1.65] text-[var(--muted)]">
                {lens === "plain"
                  ? "Every project below was designed and built from scratch to make real security problems clear to both everyday readers and engineers."
                  : "Three homebrewed intelligence apps covering non-human identity sprawl, Shadow AI vendor vetting, and multi-stage intrusion replays."}
              </p>
            </div>

            <div className="space-y-6">
              {PORTFOLIO_PROJECTS.map((project, idx) => {
                const reverseDesktop = idx === 1;
                return (
                  <article
                    key={project.id}
                    className="obsidian-panel group rounded-[2px] overflow-hidden"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
                      {/* Visual Column (Compact horizontal strip on mobile; editorial square on desktop) */}
                      <div
                        className={`md:col-span-4 flex flex-row md:flex-col items-center md:justify-between gap-4 tactical-dots bg-[var(--bg-recessed)] p-4 sm:p-6 border-b md:border-b-0 ${
                          reverseDesktop
                            ? "md:order-2 md:border-l border-[var(--border)]"
                            : "md:order-1 md:border-r border-[var(--border)]"
                        }`}
                      >
                        <div className="hidden md:flex w-full items-center justify-between font-mono text-xs font-bold uppercase">
                          <span style={{ color: project.accentTextVar }}>
                            Project {project.index}
                          </span>
                          <span className="rounded-[2px] border border-[var(--border)] bg-[var(--card)] px-2 py-0.5 text-[11px] text-[var(--muted)]">
                            {project.name}
                          </span>
                        </div>

                        <div className="w-20 h-20 sm:w-24 sm:h-24 md:w-44 md:h-44 shrink-0 md:my-4">
                          <AnimatedStencil
                            variant={project.id}
                            src={project.stencilSrc}
                            alt=""
                            priority={idx === 0}
                            className="h-full w-full"
                          />
                        </div>

                        <div className="flex-1 md:w-full space-y-1">
                          <div
                            className="font-mono text-xs font-bold uppercase"
                            style={{ color: project.accentTextVar }}
                          >
                            {project.index} · {project.name}
                          </div>
                          <span className="inline-block rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] px-2 py-0.5 font-mono text-[11px] font-semibold uppercase text-[var(--ink-body)]">
                            {project.formatBadge}
                          </span>
                        </div>
                      </div>

                      {/* Content Column */}
                      <div
                        className={`md:col-span-8 p-5 sm:p-7 lg:p-8 flex flex-col justify-between gap-4 ${
                          reverseDesktop ? "md:order-1" : "md:order-2"
                        }`}
                      >
                        <div className="space-y-3.5">
                          <h3 className="font-display font-bold text-xl sm:text-2xl lg:text-[1.75rem] leading-[1.18] tracking-[-0.02em] text-[var(--ink)]">
                            {lens === "plain"
                              ? project.plainTitle
                              : project.shortTitle}
                          </h3>

                          <p className="text-sm sm:text-[15.5px] leading-[1.68] text-[var(--ink-body)]">
                            {lens === "plain"
                              ? project.plainSummary
                              : project.technicalSummary}
                          </p>

                          <p
                            className="border-l-2 pl-3.5 text-sm leading-[1.6] text-[var(--muted)]"
                            style={{ borderColor: project.accentVar }}
                          >
                            <strong className="font-semibold text-[var(--ink)]">
                              {lens === "plain"
                                ? "Why it helps: "
                                : "CTI focus: "}
                            </strong>
                            {lens === "plain"
                              ? project.plainTakeaway
                              : project.technicalTakeaway}
                          </p>

                          {/* Subtle Scannable Active Threat Context Callout */}
                          <div className="rounded-[2px] border border-[var(--border)] bg-[var(--bg-recessed)] px-3.5 py-2.5 space-y-1.5">
                            <div className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] px-2 py-0.5 font-mono text-[10.5px] font-bold tracking-[0.07em] uppercase text-[var(--ink)]">
                              <span
                                className="h-1.5 w-1.5 rounded-full shrink-0"
                                style={{ backgroundColor: project.accentVar }}
                                aria-hidden="true"
                              />
                              <span>Why This Matters Now</span>
                            </div>
                            <p className="text-xs sm:text-[13px] leading-[1.6] text-[var(--ink-body)]">
                              {project.activeThreatContext}
                            </p>
                          </div>

                          {/* Portfolio Metadata: Audience + Built With */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs">
                            <div className="rounded-[2px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2">
                              <span className="font-mono font-bold uppercase text-[var(--muted)] block">
                                Built For
                              </span>
                              <span className="text-[var(--ink)] font-medium">
                                {project.whoItsFor}
                              </span>
                            </div>
                            <div className="rounded-[2px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2">
                              <span className="font-mono font-bold uppercase text-[var(--muted)] block">
                                Tech &amp; Method
                              </span>
                              <span className="text-[var(--ink)] font-medium">
                                {project.builtWith.join(" · ")}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Actions (All >= 48px height, stack cleanly on mobile) */}
                        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 pt-2">
                          <Link
                            href={project.href}
                            className="primary-cta inline-flex min-h-[48px] items-center justify-center gap-2 px-5 text-xs font-semibold tracking-[0.08em] uppercase"
                          >
                            <span>{project.ctaLabel}</span>
                            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                          </Link>

                          {project.externalHref && project.externalLabel && (
                            <a
                              href={project.externalHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-[2px] border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-xs font-semibold tracking-[0.07em] uppercase text-[var(--ink)] hover:border-[var(--gold)] hover:text-[var(--gold-ink)] transition-colors"
                            >
                              <span>{project.externalLabel}</span>
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          )}

                          <a
                            href={project.repoHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-[2px] border border-[var(--border)] px-4 text-xs font-semibold tracking-[0.07em] uppercase text-[var(--muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)] transition-colors"
                          >
                            <span>GitHub</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 02: ABOUT & METHODOLOGY (PORTFOLIO ESSENTIAL) */}
        <section
          id="about"
          aria-labelledby="about-heading"
          className="border-b border-[var(--border)] bg-[var(--bg-recessed)] py-12 sm:py-16"
        >
          <div className="mx-auto max-w-[1240px] px-4 sm:px-8 space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-2">
                <p className="font-mono text-xs font-bold tracking-[0.12em] uppercase text-[var(--crimson-bright)]">
                  02 · About &amp; Approach
                </p>
                <h2
                  id="about-heading"
                  className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.025em] text-[var(--ink)] text-balance"
                >
                  {lens === "plain"
                    ? "Why I Build My Own Cyber Intelligence Tools"
                    : "From Enterprise IAM Operations to Actionable CTI"}
                </h2>
              </div>
              <p className="lg:col-span-7 text-sm sm:text-base leading-[1.72] text-[var(--ink-body)]">
                {lens === "plain"
                  ? SITE_PROFILE.aboutPlain
                  : SITE_PROFILE.aboutTechnical}
              </p>
            </div>

            <ol className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {WORKFLOW_STEPS.map((item) => (
                <li
                  key={item.step}
                  className="rounded-[2px] border border-[var(--border)] bg-[var(--card)] p-5 space-y-2"
                >
                  <div className="font-mono text-xs font-bold uppercase text-[var(--crimson-bright)]">
                    Step {item.step}
                  </div>
                  <h3 className="font-display font-bold text-lg text-[var(--ink)]">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-[1.62] text-[var(--ink-body)]">
                    {lens === "plain"
                      ? item.plainDescription
                      : item.technicalDescription}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* SECTION 03: FILTERABLE THREAT INTELLIGENCE BRIEFS (PROPER ARIA DISCLOSURE) */}
        <section
          id="briefs"
          aria-labelledby="briefs-heading"
          className="border-b border-[var(--border)] py-12 sm:py-18"
        >
          <div className="mx-auto max-w-[1240px] px-4 sm:px-8 space-y-7">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="space-y-1.5">
                <p className="font-mono text-xs font-bold tracking-[0.12em] uppercase text-[var(--crimson-bright)]">
                  03 · Threat Intelligence Briefs
                </p>
                <h2
                  id="briefs-heading"
                  className="font-display font-bold text-2xl sm:text-4xl tracking-[-0.025em] text-[var(--ink)] text-balance"
                >
                  {lens === "plain"
                    ? "Real Cyber Threats Explained Clearly"
                    : "Adversary Patterns I Track"}
                </h2>
              </div>

              {/* Accessible Filter Buttons (min 44px height) */}
              <div
                role="group"
                aria-label="Filter threat briefs"
                className="flex flex-wrap items-center gap-2"
              >
                {filterLabels.map((f) => {
                  const active = briefFilter === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setBriefFilter(f.id)}
                      aria-pressed={active}
                      className={`min-h-[44px] rounded-[2px] border px-3.5 text-xs font-semibold tracking-[0.04em] cursor-pointer transition-colors ${
                        active
                          ? "border-[var(--crimson)] bg-[var(--crimson)] text-white"
                          : "border-[var(--border-strong)] bg-[var(--card)] text-[var(--ink-body)] hover:border-[var(--crimson-border)] hover:text-[var(--ink)]"
                      }`}
                    >
                      {lens === "plain" ? f.plain : f.technical}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-[2px] border border-[var(--border-strong)] divide-y divide-[var(--border)] bg-[var(--card)] overflow-hidden">
              {filteredBriefs.map((brief) => {
                const isCritical = brief.severity === "CRITICAL";
                const isOpen = expandedBriefId === brief.id;
                const panelId = `brief-panel-${brief.id}`;

                return (
                  <div
                    key={brief.id}
                    className={`border-l-4 transition-colors ${
                      isOpen
                        ? "border-l-[var(--crimson)]"
                        : "border-l-transparent"
                    }`}
                  >
                    <div className="p-5 sm:p-6 space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold uppercase text-[var(--muted)]">
                          {brief.code}
                        </span>
                        <span
                          className={`rounded-[2px] border px-2 py-0.5 font-mono text-xs font-bold uppercase ${
                            isCritical
                              ? "border-[var(--crimson-border)] bg-[var(--crimson-soft)] text-[var(--crimson-bright)]"
                              : "border-[var(--gold-border)] bg-[var(--gold-soft)] text-[var(--gold-ink)]"
                          }`}
                        >
                          {brief.severity}
                        </span>
                        {lens === "technical" &&
                          brief.frameworks.map((fw) => (
                            <span
                              key={fw}
                              className="rounded-[2px] border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono text-xs font-medium text-[var(--ink-body)]"
                            >
                              {fw}
                            </span>
                          ))}
                      </div>

                      <h3 className="font-display font-bold text-xl sm:text-2xl tracking-[-0.015em] text-[var(--ink)]">
                        {lens === "plain" ? brief.plainTitle : brief.title}
                      </h3>

                      <p className="max-w-[74ch] text-sm sm:text-[15px] leading-[1.65] text-[var(--ink-body)]">
                        <span className="font-mono text-xs font-bold uppercase text-[var(--crimson-bright)] mr-2">
                          {lens === "plain" ? "Summary:" : "BLUF:"}
                        </span>
                        {lens === "plain" ? brief.plainBluf : brief.technicalBluf}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() =>
                            setExpandedBriefId(isOpen ? null : brief.id)
                          }
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-xs font-semibold text-[var(--ink)] hover:border-[var(--crimson)] cursor-pointer transition-colors"
                        >
                          <span>
                            {isOpen
                              ? "Hide full breakdown"
                              : "Read 3-step breakdown"}
                          </span>
                          <ChevronDown
                            className={`h-4 w-4 transition-transform duration-200 ${
                              isOpen ? "rotate-180" : ""
                            }`}
                            aria-hidden="true"
                          />
                        </button>

                        <Link
                          href={brief.relatedProject.href}
                          className="inline-flex min-h-[44px] items-center gap-1.5 px-2 text-xs font-bold uppercase tracking-[0.05em] text-[var(--crimson-bright)] hover:underline"
                        >
                          <span>Try in {brief.relatedProject.name}</span>
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>

                    {isOpen && (
                      <div
                        id={panelId}
                        className="border-t border-[var(--border)] bg-[var(--bg-recessed)] p-5 sm:p-6"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:divide-x md:divide-[var(--border)]">
                          <div className="space-y-1.5">
                            <div className="font-mono text-xs font-bold uppercase text-[var(--slate-ink)]">
                              {lens === "plain"
                                ? "01 · How It Starts"
                                : "01 · Initial Access"}
                            </div>
                            <p className="text-sm leading-[1.65] text-[var(--ink-body)]">
                              {lens === "plain"
                                ? brief.plainInitialAccess
                                : brief.technicalInitialAccess}
                            </p>
                          </div>

                          <div className="md:pl-5 space-y-1.5">
                            <div className="font-mono text-xs font-bold uppercase text-[var(--crimson-bright)]">
                              {lens === "plain"
                                ? "02 · What Is At Risk"
                                : "02 · Blast Radius"}
                            </div>
                            <p className="text-sm leading-[1.65] text-[var(--ink-body)]">
                              {lens === "plain"
                                ? brief.plainImpact
                                : brief.technicalImpact}
                            </p>
                          </div>

                          <div className="md:pl-5 space-y-1.5">
                            <div className="font-mono text-xs font-bold uppercase text-[var(--contained-ink)]">
                              {lens === "plain"
                                ? "03 · How To Stop It"
                                : "03 · Containment Control"}
                            </div>
                            <p className="text-sm leading-[1.65] text-[var(--ink-body)]">
                              {lens === "plain"
                                ? brief.plainContainment
                                : brief.technicalContainment}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 04: ENTERPRISE EXPERIENCE & CAPABILITIES (MOBILE-FIRST TAB DOCK) */}
        <section
          id="experience"
          aria-labelledby="experience-heading"
          className="border-b border-[var(--border)] py-12 sm:py-18"
        >
          <div className="mx-auto max-w-[1240px] px-4 sm:px-8 space-y-10">
            <div className="space-y-2 max-w-2xl">
              <p className="font-mono text-xs font-bold tracking-[0.12em] uppercase text-[var(--crimson-bright)]">
                04 · Enterprise Track Record
              </p>
              <h2
                id="experience-heading"
                className="font-display font-bold text-2xl sm:text-4xl tracking-[-0.025em] text-[var(--ink)] text-balance"
              >
                {lens === "plain"
                  ? "15+ Years Protecting Accounts at Major Companies"
                  : "Why Enterprise IAM Makes Better Threat Intelligence"}
              </h2>
            </div>

            {/* Responsive Docked Tabs: Horizontal 3-column bar on Mobile (updates card directly below!) + Left Rail on Desktop */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-stretch">
              <div
                role="tablist"
                aria-label="Enterprise organizations"
                className="lg:col-span-4 grid grid-cols-3 lg:grid-cols-1 gap-2"
              >
                {EXPERIENCE_HIGHLIGHTS.map((item, idx) => {
                  const active = idx === activeOrgIdx;
                  return (
                    <button
                      key={item.org}
                      ref={(el) => {
                        orgTabRefs.current[idx] = el;
                      }}
                      id={`org-tab-${idx}`}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      tabIndex={active ? 0 : -1}
                      onClick={() => setActiveOrgIdx(idx)}
                      onKeyDown={(e) => handleOrgKeyDown(e, idx)}
                      className={`relative min-h-[54px] text-center lg:text-left rounded-[2px] border px-2.5 sm:px-4 py-3 transition-colors cursor-pointer ${
                        active
                          ? "border-[var(--crimson)] bg-[var(--card)] text-[var(--ink)]"
                          : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
                      }`}
                    >
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 bottom-0 lg:inset-y-0 lg:inset-x-auto lg:left-0 h-[3px] lg:h-auto lg:w-[3px] bg-[var(--crimson)]"
                        />
                      )}
                      <div className="hidden lg:block font-mono text-[11px] font-bold uppercase text-[var(--crimson-bright)]">
                        0{idx + 1} · {item.sector}
                      </div>
                      <div className="font-display font-bold text-xs sm:text-sm lg:text-lg leading-tight">
                        {item.org}
                      </div>
                      <div className="hidden lg:block mt-0.5 text-xs text-[var(--muted)]">
                        {item.domain}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div
                key={`${activeExperience.org}-${lens}`}
                role="tabpanel"
                aria-labelledby={`org-tab-${activeOrgIdx}`}
                className="lens-animate lg:col-span-8 rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] p-5 sm:p-7 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3.5">
                    <div>
                      <h3 className="font-display font-bold text-xl sm:text-2xl text-[var(--ink)]">
                        {activeExperience.org}
                      </h3>
                      <p className="text-xs sm:text-sm font-medium text-[var(--muted)]">
                        {activeExperience.domain}
                      </p>
                    </div>
                    <span className="rounded-[2px] border border-[var(--gold-border)] bg-[var(--gold-soft)] px-2.5 py-1 font-mono text-xs font-bold text-[var(--gold-ink)]">
                      {activeExperience.sector}
                    </span>
                  </div>

                  <p className="text-sm sm:text-[15.5px] leading-[1.7] text-[var(--ink-body)]">
                    {lens === "plain"
                      ? activeExperience.plainSummary
                      : activeExperience.technicalSummary}
                  </p>

                  <div className="rounded-[2px] border border-[var(--crimson-border)] bg-[var(--crimson-soft)] p-4 space-y-1">
                    <div className="font-mono text-xs font-bold uppercase text-[var(--crimson-bright)]">
                      {lens === "plain"
                        ? "How This Helps Catch Hackers"
                        : "Direct Threat Intelligence Value"}
                    </div>
                    <p className="text-sm leading-[1.65] text-[var(--ink)]">
                      {lens === "plain"
                        ? activeExperience.plainCtiRelevance
                        : activeExperience.technicalCtiRelevance}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Core Capabilities Grid */}
            <div className="rounded-[2px] border border-[var(--border)] bg-[var(--card)] p-5 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3.5">
                <div className="inline-flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
                  <ShieldCheck
                    className="h-4 w-4 text-[var(--crimson-bright)]"
                    aria-hidden="true"
                  />
                  <span>Skills, Frameworks &amp; Credentials</span>
                </div>
                <span className="font-mono text-xs font-semibold text-[var(--muted)]">
                  PMP · ISC2 CC · 15+ Yrs Security
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {CTI_CAPABILITY_GROUPS.map((group) => (
                  <div key={group.category} className="space-y-2.5">
                    <div>
                      <h3 className="text-xs font-bold tracking-[0.06em] uppercase text-[var(--crimson-bright)]">
                        {group.category}
                      </h3>
                      <p className="text-xs text-[var(--muted)]">
                        {group.plainSubtitle}
                      </p>
                    </div>
                    <ul className="space-y-1.5 text-sm text-[var(--ink-body)]">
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
          </div>
        </section>

        {/* SECTION 05: DIRECT CONTACT & RESUME (PORTFOLIO ESSENTIAL — NO MODAL REQUIRED) */}
        <section
          id="contact"
          aria-labelledby="contact-heading"
          className="py-12 sm:py-16 bg-[var(--bg-recessed)]"
        >
          <div className="mx-auto max-w-[1240px] px-4 sm:px-8">
            <div className="rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-3">
                <p className="font-mono text-xs font-bold tracking-[0.12em] uppercase text-[var(--crimson-bright)]">
                  05 · Contact &amp; Resume
                </p>
                <h2
                  id="contact-heading"
                  className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.025em] text-[var(--ink)] text-balance"
                >
                  Want a live walkthrough or hiring for Threat Intelligence?
                </h2>
                <p className="text-sm sm:text-base leading-[1.68] text-[var(--ink-body)] max-w-[58ch]">
                  {SITE_PROFILE.contactNote}
                </p>
              </div>

              <div className="lg:col-span-5 space-y-3">
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <a
                    href={SITE_PROFILE.resumePath}
                    download="Bruce-Eric-Davis-Resume.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="primary-cta flex-1 inline-flex min-h-[48px] items-center justify-center gap-2 px-4 text-xs font-semibold tracking-[0.07em] uppercase"
                  >
                    <FileDown className="h-4 w-4" aria-hidden="true" />
                    <span>Download Resume (PDF)</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyEmailInline}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[2px] border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-xs font-semibold tracking-[0.07em] uppercase text-[var(--ink)] hover:border-[var(--crimson)] cursor-pointer transition-colors"
                  >
                    {copiedEmail ? (
                      <>
                        <Check
                          className="h-4 w-4 text-[var(--contained-ink)]"
                          aria-hidden="true"
                        />
                        <span>Email Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        <span>Copy Email</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                  <a
                    href={`mailto:${SITE_PROFILE.email}`}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--ink)] hover:border-[var(--crimson-border)]"
                  >
                    <Mail className="h-3.5 w-3.5 text-[var(--crimson-bright)]" aria-hidden="true" />
                    <span className="font-mono">{SITE_PROFILE.email}</span>
                  </a>
                  <a
                    href={SITE_PROFILE.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-[2px] border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--ink)] hover:border-[var(--crimson-border)]"
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href={SITE_PROFILE.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-[2px] border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--ink)] hover:border-[var(--crimson-border)]"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
                <div role="status" aria-live="polite" className="sr-only">
                  {copiedEmail
                    ? `Copied ${SITE_PROFILE.email} to clipboard.`
                    : ""}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <RecruiterTourDialog
        open={tourOpen}
        onClose={() => setTourOpen(false)}
      />
    </div>
  );
}
