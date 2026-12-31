"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  FileCode2,
  Pause,
  Play,
  RotateCcw,
  Shield,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import {
  formatPulseMitreForLens,
  getCampaignTabLabel,
  getMilestoneScrubValue,
  getPrimaryFrameworkTag,
  getStepEvidence,
  PULSE_CAMPAIGNS,
  resolveScrubState,
} from "@/lib/pulse";
import { AnimatedStencil } from "./AnimatedStencil";
import { usePortfolio } from "./PortfolioContext";
import { NightwatchSchematicStage } from "./NightwatchSchematicStage";

export function PulseExperience() {
  const { lens, setLens, setPulseScrub } = usePortfolio();

  const [campaignIdx, setCampaignIdx] = useState<number>(0);
  const [scrub, setScrub] = useState<number>(100);
  const [playing, setPlaying] = useState<boolean>(false);
  const [playSpeed, setPlaySpeed] = useState<1 | 2>(1);
  const [copiedQuery, setCopiedQuery] = useState<boolean>(false);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get("campaign");
    if (!requested) return;
    const matchIdx = PULSE_CAMPAIGNS.findIndex((c) => c.id === requested);
    if (matchIdx >= 0) {
      const raf = requestAnimationFrame(() => {
        setCampaignIdx(matchIdx);
        setScrub(100);
      });
      return () => cancelAnimationFrame(raf);
    }
  }, []);

  useEffect(() => {
    setPulseScrub(Math.round((scrub / 300) * 100));
  }, [scrub, setPulseScrub]);

  const campaign = PULSE_CAMPAIGNS[campaignIdx] ?? PULSE_CAMPAIGNS[0];
  const stepCount = campaign.timeline.length;
  const { stepIndex } = resolveScrubState(scrub, stepCount);
  const activeStep = campaign.timeline[stepIndex] ?? campaign.timeline[0];
  const evidence = getStepEvidence(campaign.id, stepIndex);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setScrub((prev) =>
        prev >= 300 ? 0 : Math.min(300, prev + (playSpeed === 2 ? 6 : 3))
      );
    }, 65);
    return () => window.clearInterval(id);
  }, [playing, playSpeed]);

  const handleSelectCampaign = (idx: number) => {
    if (idx === campaignIdx) return;
    setPlaying(false);
    setCampaignIdx(idx);
    setScrub(100);
    const nextId = PULSE_CAMPAIGNS[idx]?.id;
    if (nextId && typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("campaign", nextId);
      window.history.replaceState(null, "", `${url.pathname}${url.search}`);
    }
  };

  const handleCampaignKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    const count = PULSE_CAMPAIGNS.length;
    let nextIdx = idx;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % count;
    else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + count) % count;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = count - 1;
    else return;

    e.preventDefault();
    handleSelectCampaign(nextIdx);
    tabRefs.current[nextIdx]?.focus();
  };

  const handleSnapMilestone = (idx: number) => {
    setPlaying(false);
    setScrub(getMilestoneScrubValue(idx, stepCount));
  };

  const handleSelectNode = (nodeIdx: number) => {
    const targetStep =
      nodeIdx === 0
        ? 1
        : nodeIdx === 1
          ? stepIndex === 1
            ? 2
            : 1
          : stepIndex === 2
            ? 3
            : 2;
    handleSnapMilestone(Math.min(stepCount - 1, targetStep));
  };

  const handleCopyQuery = async () => {
    try {
      await navigator.clipboard.writeText(evidence.huntQuery);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = evidence.huntQuery;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopiedQuery(true);
    window.setTimeout(() => setCopiedQuery(false), 2200);
  };

  const isAlert =
    activeStep.status === "COMPROMISED" || activeStep.status === "CRITICAL";
  const isLocked = activeStep.status === "LOCKED DOWN";

  const scrubberAccentVar = isLocked
    ? "var(--contained)"
    : isAlert
      ? "var(--crimson)"
      : "var(--slate)";

  const fillPercent = Math.max(0, Math.min(100, (scrub / 300) * 100));

  return (
    <div
      id="top"
      className="mx-auto max-w-[1240px] px-4 sm:px-8 py-6 sm:py-10 space-y-6"
    >
      {/* Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[var(--border-strong)]">
        <div className="flex items-start gap-4">
          <div className="hidden sm:block w-14 h-14 shrink-0 mt-1 rounded-[2px] border border-[var(--slate-border)] bg-[var(--bg-recessed)] p-1.5">
            <AnimatedStencil
              variant="nightwatch"
              src="/stencils/nightwatch-lamp.png"
              alt=""
              compact
              className="h-full w-full"
            />
          </div>

          <div className="space-y-1">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 font-mono text-xs font-semibold uppercase"
            >
              <Link
                href="/#projects"
                className="inline-flex min-h-[44px] items-center gap-1.5 text-[var(--muted)] hover:text-[var(--crimson-bright)]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>All Projects</span>
              </Link>
              <span className="text-[var(--border-strong)]" aria-hidden="true">
                /
              </span>
              <span className="text-[var(--slate-ink)]">
                Project 03 · Attack-Chain Replay
              </span>
            </nav>

            <h1 className="font-display font-bold text-3xl sm:text-4xl leading-none tracking-[-0.03em] text-[var(--ink)]">
              NIGHTWATCH
            </h1>
            <p className="font-display font-medium text-base sm:text-lg text-[var(--muted)]">
              {lens === "plain"
                ? "Step-by-step replay showing how real cloud & AI attacks happen and how to stop them."
                : "Interactive Attack-Chain Replay & SOC Telemetry"}
            </p>
          </div>
        </div>

        {/* Synchronized Reading Mode Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <span className="font-mono text-xs font-semibold uppercase text-[var(--muted)] hidden sm:inline">
            Mode
          </span>
          <div
            role="radiogroup"
            aria-label="Replay reading mode"
            className="inline-flex items-center rounded-[2px] border border-[var(--border-strong)] bg-[var(--surface)] p-0.5"
          >
            <button
              type="button"
              role="radio"
              aria-checked={lens === "plain"}
              onClick={() => setLens("plain")}
              className={`min-h-[44px] rounded-[2px] px-3.5 text-xs font-semibold cursor-pointer transition-colors ${
                lens === "plain"
                  ? "bg-[var(--crimson)] text-white"
                  : "text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              Plain English
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={lens === "technical"}
              onClick={() => setLens("technical")}
              className={`min-h-[44px] rounded-[2px] px-3.5 text-xs font-semibold cursor-pointer transition-colors ${
                lens === "technical"
                  ? "bg-[var(--crimson)] text-white"
                  : "text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              Technical
            </button>
          </div>
        </div>
      </div>

      {/* Campaign Selector Strip */}
      <div
        role="tablist"
        aria-label="Choose a cyberattack scenario"
        className="grid grid-cols-1 md:grid-cols-3 gap-3"
      >
        {PULSE_CAMPAIGNS.map((item, idx) => {
          const active = idx === campaignIdx;
          const primaryFramework = getPrimaryFrameworkTag(item.framework);
          const isAtlas = primaryFramework.toUpperCase().includes("ATLAS");
          const isCritical = item.severity === "CRITICAL";
          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              id={`nw-tab-${idx}`}
              type="button"
              role="tab"
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              onClick={() => handleSelectCampaign(idx)}
              onKeyDown={(e) => handleCampaignKeyDown(e, idx)}
              className={`relative min-h-[76px] text-left rounded-[2px] p-3.5 flex flex-col justify-between gap-2 cursor-pointer border transition-colors ${
                active
                  ? "border-[var(--crimson)] bg-[var(--card)]"
                  : "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)]"
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[3px] bg-[var(--crimson)]"
                />
              )}
              <div className="min-w-0">
                <div className="font-display text-sm sm:text-base font-bold text-[var(--ink)]">
                  {lens === "plain" ? item.title : getCampaignTabLabel(item)}
                </div>
                <div className="text-xs text-[var(--muted)] mt-0.5">
                  {item.subtitle}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-bold uppercase ${
                    isAtlas
                      ? "bg-[var(--crimson-soft)] text-[var(--crimson-bright)]"
                      : "bg-[var(--slate-soft)] text-[var(--slate-ink)]"
                  }`}
                >
                  {lens === "technical" ? item.framework : primaryFramework}
                </span>

                <span
                  className={`font-mono text-[11px] font-bold uppercase ${
                    isCritical
                      ? "text-[var(--crimson-bright)]"
                      : "text-[var(--gold-ink)]"
                  }`}
                >
                  {item.severity}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Tab Panel */}
      <div
        role="tabpanel"
        aria-labelledby={`nw-tab-${campaignIdx}`}
        className="space-y-6"
      >
        {/* Interactive Replay Stage + Timeline Controls */}
        <section aria-label="Attack-Chain Replay Stage" className="space-y-4">
          <NightwatchSchematicStage
            campaign={campaign}
            stepIndex={stepIndex}
            onSelectNode={handleSelectNode}
          />

          <div className="rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs font-mono uppercase text-[var(--muted)]">
                <span className="font-bold text-[var(--ink)]">
                  Step 0{stepIndex + 1} / 0{stepCount}
                </span>{" "}
                · Drag slider or tap a phase
              </div>

              {/* Touch-Friendly 44px+ Playback Controls */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPlaySpeed((s) => (s === 1 ? 2 : 1))}
                  aria-label={`Playback speed ${playSpeed}x. Click to toggle speed.`}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-[var(--border-strong)] bg-[var(--surface)] px-3 font-mono text-xs font-bold text-[var(--ink)] hover:border-[var(--crimson)] cursor-pointer transition-colors"
                >
                  {playSpeed}×
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!playing && scrub >= 295) {
                      setScrub(0);
                    }
                    setPlaying((p) => !p);
                  }}
                  aria-pressed={playing}
                  className="primary-cta inline-flex min-h-[44px] items-center gap-1.5 px-4 text-xs font-semibold uppercase cursor-pointer"
                >
                  {playing ? (
                    <>
                      <Pause className="h-4 w-4" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" aria-hidden="true" />
                      <span>Auto-Play</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleSnapMilestone(0)}
                  aria-label="Reset replay to step 1"
                  title="Reset to start"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--crimson)] cursor-pointer transition-colors"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* 44px Accessible Scrubber Track */}
            <div
              className="relative flex items-center h-11 px-2"
              style={
                {
                  "--scrubber-accent": scrubberAccentVar,
                } as React.CSSProperties
              }
            >
              <div className="relative w-full flex items-center h-11">
                <div className="pointer-events-none absolute inset-x-0 h-[8px] rounded-full bg-[var(--surface)]" />
                <div
                  className="pointer-events-none absolute left-0 h-[8px] rounded-full transition-[background-color] duration-200"
                  style={{
                    width: `${fillPercent}%`,
                    backgroundColor: scrubberAccentVar,
                  }}
                />

                {campaign.timeline.map((m, idx) => {
                  const passed = idx <= stepIndex;
                  const pct = (idx / Math.max(1, stepCount - 1)) * 100;
                  return (
                    <span
                      key={`${campaign.id}-tick-${m.time}`}
                      style={{
                        left: `${pct}%`,
                        backgroundColor: passed
                          ? scrubberAccentVar
                          : "var(--card)",
                      }}
                      className={`pointer-events-none absolute -translate-x-1/2 h-3.5 w-3.5 rounded-[2px] border-2 ${
                        passed
                          ? "border-[var(--card)]"
                          : "border-[var(--border-strong)]"
                      }`}
                    />
                  );
                })}

                <input
                  type="range"
                  min={0}
                  max={300}
                  step={1}
                  value={scrub}
                  onChange={(e) => {
                    setPlaying(false);
                    setScrub(Number(e.target.value));
                  }}
                  aria-label={`Timeline scrubber for ${campaign.title}`}
                  aria-valuetext={`${activeStep.time} ${activeStep.phase} — ${activeStep.status}`}
                  className="pulse-scrubber relative z-10 w-full h-11 cursor-ew-resize"
                />
              </div>
            </div>

            {/* 4 Milestone Buttons (min 56px height) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {campaign.timeline.map((milestone, idx) => {
                const active = idx === stepIndex;
                const mAlert =
                  milestone.status === "COMPROMISED" ||
                  milestone.status === "CRITICAL";
                const mLocked = milestone.status === "LOCKED DOWN";

                const activeClasses = mLocked
                  ? "border-[var(--contained)] bg-[var(--contained)] text-white"
                  : mAlert
                    ? "border-[var(--crimson)] bg-[var(--crimson)] text-white"
                    : "border-[var(--slate)] bg-[var(--slate)] text-white";

                return (
                  <button
                    key={`${campaign.id}-${milestone.time}`}
                    type="button"
                    onClick={() => handleSnapMilestone(idx)}
                    aria-pressed={active}
                    className={`min-h-[56px] text-left rounded-[2px] border px-3 py-2 cursor-pointer transition-colors ${
                      active
                        ? activeClasses
                        : "border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink-body)] hover:border-[var(--crimson-border)] hover:text-[var(--ink)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] font-bold uppercase">
                      <span>{milestone.time}</span>
                      <span className="opacity-80">0{idx + 1}</span>
                    </div>
                    <div className="font-mono text-xs font-bold uppercase mt-0.5 truncate">
                      {milestone.phase}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Live Step Readout */}
            <div
              className="pt-4 border-t border-[var(--border)] space-y-2.5"
              aria-live="polite"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-[2px] border px-2.5 py-0.5 font-mono text-xs font-bold uppercase ${
                      isLocked
                        ? "border-[var(--contained-border)] bg-[var(--contained-soft)] text-[var(--contained-ink)]"
                        : isAlert
                          ? "border-[var(--crimson-border)] bg-[var(--crimson-soft)] text-[var(--crimson-bright)]"
                          : "border-[var(--slate-border)] bg-[var(--slate-soft)] text-[var(--slate-ink)]"
                    }`}
                  >
                    {activeStep.time} · {activeStep.phase}
                  </span>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-[2px] px-2.5 py-0.5 font-mono text-xs font-bold ${
                      lens === "technical"
                        ? isLocked
                          ? "bg-[var(--contained)] text-white"
                          : isAlert
                            ? "bg-[var(--crimson)] text-white"
                            : "bg-[var(--slate)] text-white"
                        : "bg-[var(--surface)] text-[var(--ink)]"
                    }`}
                  >
                    {lens === "technical" ? (
                      <Terminal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <Shield className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      {formatPulseMitreForLens(
                        activeStep,
                        campaign.framework,
                        lens
                      )}
                    </span>
                  </span>
                </div>
              </div>

              <p
                key={`caption-${campaign.id}-${stepIndex}-${lens}`}
                className="lens-animate font-display font-bold text-lg sm:text-xl lg:text-2xl leading-[1.35] text-[var(--ink)]"
              >
                {lens === "plain"
                  ? activeStep.executiveCaption
                  : activeStep.technicalCaption}
              </p>
            </div>
          </div>
        </section>

        {/* Analyst Evidence Panel (Wraps cleanly on smartphones — zero clipped logs!) */}
        <section
          aria-labelledby="evidence-heading"
          className="space-y-4 pt-2"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-strong)] pb-3">
            <div className="space-y-0.5">
              <p className="font-mono text-xs font-bold uppercase text-[var(--crimson-bright)]">
                Step 0{stepIndex + 1} Evidence &amp; Detection Rule
              </p>
              <h2
                id="evidence-heading"
                className="font-display font-bold text-xl sm:text-2xl text-[var(--ink)]"
              >
                {lens === "plain"
                  ? "What Security Teams See & How They Catch It"
                  : "Raw Log Telemetry & KQL Hunt Logic"}
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Simulated Log Event */}
            <div className="lg:col-span-6 rounded-[2px] border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-mono text-xs font-bold text-[var(--ink)]">
                  <FileCode2
                    className="h-4 w-4 text-[var(--crimson-bright)] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{evidence.logSource}</span>
                </span>
                <span className="font-mono text-xs text-[var(--muted)]">
                  JSON Log
                </span>
              </div>

              <pre className="rounded-[2px] border border-[var(--code-border)] bg-[var(--code-bg)] p-3.5 sm:p-4 font-mono text-xs leading-[1.68] text-[#E2E8F0] whitespace-pre-wrap break-words">
                <code>
                  {evidence.logLines.map((line, i) => {
                    const highlighted = evidence.highlightLines.includes(i);
                    return (
                      <div
                        key={i}
                        className={`px-2 -mx-2 ${
                          highlighted
                            ? isLocked
                              ? "bg-[#047857]/35 text-[#D1FAE5] border-l-2 border-[#34D399]"
                              : "bg-[#C8102E]/30 text-[#FFE4E6] border-l-2 border-[#FF7588]"
                            : "text-[#CBD5E1]"
                        }`}
                      >
                        {line}
                      </div>
                    );
                  })}
                </code>
              </pre>
            </div>

            {/* Copyable KQL Detection Query + Defender Control */}
            <div className="lg:col-span-6 rounded-[2px] border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-mono text-xs font-bold text-[var(--ink)]">
                    <Terminal
                      className="h-4 w-4 text-[var(--slate-ink)] shrink-0"
                      aria-hidden="true"
                    />
                    <span>{evidence.huntTitle}</span>
                  </span>

                  <button
                    type="button"
                    onClick={handleCopyQuery}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 font-mono text-xs font-semibold uppercase text-[var(--ink)] hover:border-[var(--crimson)] cursor-pointer transition-colors"
                  >
                    {copiedQuery ? (
                      <>
                        <Check
                          className="h-3.5 w-3.5 text-[var(--contained-ink)]"
                          aria-hidden="true"
                        />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy KQL</span>
                      </>
                    )}
                  </button>
                </div>

                <pre className="whitespace-pre-wrap break-words rounded-[2px] border border-[var(--code-border)] bg-[var(--code-bg)] p-3.5 sm:p-4 font-mono text-xs leading-[1.68] text-[#E2E8F0]">
                  <code>{evidence.huntQuery}</code>
                </pre>
                <div role="status" aria-live="polite" className="sr-only">
                  {copiedQuery ? "Copied KQL detection query to clipboard." : ""}
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-[2px] border border-[var(--contained-border)] bg-[var(--contained-soft)] p-4">
                <ShieldCheck
                  className="h-4 w-4 text-[var(--contained-ink)] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="text-sm leading-[1.6]">
                  <span className="font-mono text-xs font-bold uppercase text-[var(--contained-ink)] mr-1.5">
                    {lens === "plain" ? "How To Stop It:" : "Defender Control:"}
                  </span>
                  <span className="text-[var(--ink)]">
                    {evidence.defenderControl}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Campaign Summary & Bottom Navigation */}
      <div className="pt-5 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm leading-[1.65] text-[var(--ink-body)] max-w-[70ch]">
          <span className="font-mono text-xs font-bold text-[var(--crimson-bright)] uppercase mr-2">
            {lens === "plain" ? "Bottom Line:" : "Campaign BLUF:"}
          </span>
          {campaign.bluf}
        </p>

        <Link
          href="/projects/glassbox"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-bold tracking-[0.06em] uppercase text-[var(--crimson-bright)] hover:underline shrink-0"
        >
          <span>Project 01: GLASSBOX Auditor</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
