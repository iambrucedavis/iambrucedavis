"use client";

import React, { useEffect, useState } from "react";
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
      setScrub((prev) => (prev >= 300 ? 0 : Math.min(300, prev + (playSpeed === 2 ? 6 : 3))));
    }, 55);
    return () => window.clearInterval(id);
  }, [playing, playSpeed]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === "ArrowRight") {
        setPlaying(false);
        setScrub((prev) => {
          const cur = resolveScrubState(prev, stepCount).stepIndex;
          return getMilestoneScrubValue(Math.min(stepCount - 1, cur + 1), stepCount);
        });
      } else if (e.key === "ArrowLeft") {
        setPlaying(false);
        setScrub((prev) => {
          const cur = resolveScrubState(prev, stepCount).stepIndex;
          return getMilestoneScrubValue(Math.max(0, cur - 1), stepCount);
        });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stepCount]);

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
    window.setTimeout(() => setCopiedQuery(false), 2000);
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
      className="mx-auto max-w-[1240px] px-4 sm:px-8 py-6 sm:py-8 space-y-6"
    >
      {/* Compact Header Bar (Fits Cleanly Above Fold With Stage + Scrubber + Readout) */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[var(--border-strong)]">
        <div className="flex items-center gap-4">
          <div className="hidden sm:block w-14 h-14 shrink-0 rounded-[2px] border border-[var(--slate)]/35 bg-[#0B0D13] p-1.5">
            <AnimatedStencil
              variant="nightwatch"
              src="/stencils/nightwatch-lamp.png"
              alt="Nightwatch detective lamp stencil"
              compact
              className="h-full w-full"
            />
          </div>

          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] font-semibold tracking-[0.11em] uppercase">
              <Link
                href="/#projects"
                className="inline-flex items-center gap-1.5 text-[var(--muted)] hover:text-[var(--crimson)]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>All Projects</span>
              </Link>
              <span className="text-[var(--border-strong)]" aria-hidden="true">
                /
              </span>
              <span className="text-[var(--slate)]">
                PROJECT 03 {"//"} ADVERSARY ATTACK-CHAIN SIMULATOR
              </span>
            </div>

            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
              <h1 className="font-display font-bold text-3xl sm:text-4xl leading-none tracking-[-0.035em] text-[var(--ink)]">
                NIGHTWATCH
              </h1>
              <p className="font-display font-medium text-base sm:text-lg text-[var(--muted)]">
                Interactive Attack-Chain Replay &amp; SOC Telemetry
              </p>
            </div>
          </div>
        </div>

        {/* Synchronized [ EXECUTIVE | TECHNICAL ] Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <span className="font-mono text-[11px] font-semibold tracking-[0.1em] uppercase text-[var(--muted)] hidden sm:inline">
            READOUT
          </span>
          <div
            role="radiogroup"
            aria-label="Stage Readout Framing"
            className="inline-flex items-center rounded-[2px] border border-[var(--border)] bg-[var(--surface)] p-0.5"
          >
            <button
              type="button"
              role="radio"
              aria-checked={lens === "executive"}
              onClick={() => setLens("executive")}
              className={`rounded-[2px] px-3.5 py-1.5 text-xs font-semibold tracking-[0.06em] uppercase cursor-pointer transition-colors ${
                lens === "executive"
                  ? "bg-[var(--crimson)] text-white"
                  : "text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              Executive
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={lens === "technical"}
              onClick={() => setLens("technical")}
              className={`rounded-[2px] px-3.5 py-1.5 text-xs font-semibold tracking-[0.06em] uppercase cursor-pointer transition-colors ${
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

      {/* Campaign Selector Strip: 3 Compact Tabs */}
      <div
        role="tablist"
        aria-label="Adversary intrusion campaigns"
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
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectCampaign(idx)}
              className={`group text-left rounded-[2px] px-4 py-3 flex flex-col justify-between gap-2 cursor-pointer border transition-all ${
                active
                  ? "border-[var(--crimson)] bg-[#151924] shadow-[0_0_24px_-10px_rgba(239,35,60,0.48)]"
                  : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--border-strong)]"
              }`}
            >
              <div className="min-w-0">
                <div
                  className={`font-mono text-xs font-bold tracking-[0.04em] uppercase truncate ${
                    active
                      ? "text-[var(--ink)]"
                      : "text-[var(--muted)] group-hover:text-[var(--ink)]"
                  }`}
                >
                  {getCampaignTabLabel(item)}
                </div>
                <div className="text-xs text-[var(--muted)] truncate mt-0.5">
                  {item.subtitle}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center rounded-[2px] px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.07em] uppercase ${
                    isAtlas
                      ? "bg-[var(--crimson-soft)] text-[var(--crimson)]"
                      : "bg-[var(--slate-soft)] text-[var(--slate)]"
                  }`}
                >
                  {lens === "technical" ? item.framework : primaryFramework}
                </span>

                <span
                  className={`inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.09em] uppercase ${
                    isCritical ? "text-[var(--crimson)]" : "text-[var(--gold-ink)]"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isCritical ? "bg-[var(--crimson)]" : "bg-[var(--gold)]"
                    }`}
                    aria-hidden="true"
                  />
                  <span>{item.severity}</span>
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Single-Viewport Interactive Replay Workbench: Schematic + Scrubber + Live Readout */}
      <section aria-label="Interactive Attack-Chain Replay Stage" className="space-y-4">
        <NightwatchSchematicStage
          campaign={campaign}
          stepIndex={stepIndex}
          onSelectNode={handleSelectNode}
        />

        {/* Docked Timeline Scrubber + Milestones */}
        <div className="rounded-[2px] border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.09em] uppercase text-[var(--muted)]">
              <span className="font-bold text-[var(--ink)]">
                STEP 0{stepIndex + 1} / 0{stepCount}
              </span>
              <span aria-hidden="true">·</span>
              <span>Drag timeline or click a phase</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPlaySpeed((s) => (s === 1 ? 2 : 1))}
                aria-label={`Playback speed ${playSpeed}x`}
                className="inline-flex items-center justify-center rounded-[2px] border border-[var(--border)] bg-[#090B10] px-2.5 py-1.5 font-mono text-[10.5px] font-bold text-[var(--muted)] hover:text-[var(--ink)] hover:border-[var(--crimson)] cursor-pointer transition-colors"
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
                className={`inline-flex items-center gap-1.5 rounded-[2px] px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.08em] uppercase cursor-pointer transition-colors ${
                  playing
                    ? "bg-[var(--crimson-bright)] text-white shadow-[0_0_18px_rgba(239,35,60,0.7)]"
                    : "bg-[var(--crimson)] text-white hover:bg-[var(--crimson-bright)]"
                }`}
              >
                {playing ? (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Auto-Play</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleSnapMilestone(0)}
                aria-label="Reset timeline to baseline"
                title="Reset to T-00:00 Baseline"
                className="inline-flex items-center justify-center rounded-[2px] border border-[var(--border)] bg-[var(--surface)] p-1.5 text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Precisely Aligned Scrubber Track */}
          <div
            className="relative flex items-center h-8 px-2"
            style={
              {
                "--scrubber-accent": scrubberAccentVar,
              } as React.CSSProperties
            }
          >
            <div className="relative w-full flex items-center h-8">
              <div className="pointer-events-none absolute inset-x-0 h-[6px] rounded-full bg-[var(--surface)]" />
              <div
                className="pointer-events-none absolute left-0 h-[6px] rounded-full transition-[background-color] duration-200"
                style={{
                  width: `${fillPercent}%`,
                  backgroundColor: scrubberAccentVar,
                }}
              />

              {/* 4 Precisely Positioned Milestone Ticks */}
              {campaign.timeline.map((m, idx) => {
                const passed = idx <= stepIndex;
                const pct = (idx / Math.max(1, stepCount - 1)) * 100;
                return (
                  <span
                    key={`${campaign.id}-tick-${m.time}`}
                    style={{
                      left: `${pct}%`,
                      backgroundColor: passed ? scrubberAccentVar : "var(--card)",
                    }}
                    className={`pointer-events-none absolute -translate-x-1/2 h-3 w-3 rounded-[1px] border-[1.5px] transition-colors ${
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
                aria-label={`Attack timeline scrubber for ${campaign.title}`}
                aria-valuetext={`${activeStep.time} ${activeStep.phase} — ${activeStep.status}`}
                className="pulse-scrubber relative z-10 w-full h-8 cursor-ew-resize"
              />
            </div>
          </div>

          {/* 4 Clickable Milestone Buttons */}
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
                  className={`text-left rounded-[2px] border px-3 py-2 cursor-pointer transition-all ${
                    active
                      ? activeClasses
                      : "border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-bold tracking-[0.08em] uppercase">
                    <span>{milestone.time}</span>
                    <span className="opacity-70">0{idx + 1}</span>
                  </div>
                  <div className="font-mono text-[11px] font-bold tracking-[0.06em] uppercase mt-0.5 truncate">
                    {milestone.phase}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Live Stage Readout Directly Docked Below Milestones */}
          <div
            className="pt-4 border-t border-[var(--border)] space-y-2.5"
            aria-live="polite"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  key={`phase-${campaign.id}-${stepIndex}`}
                  className={`lens-animate inline-flex items-center rounded-none border-[1.5px] px-2.5 py-0.5 font-mono text-[10.5px] font-bold tracking-[0.11em] uppercase ${
                    isLocked
                      ? "border-[var(--contained)] bg-[var(--contained-soft)] text-[var(--contained)]"
                      : isAlert
                        ? "border-[var(--crimson)] bg-[var(--crimson-soft)] text-[var(--crimson)]"
                        : "border-[var(--slate)] bg-[var(--slate-soft)] text-[var(--slate)]"
                  }`}
                >
                  {activeStep.time} · {activeStep.phase}
                </span>

                <span
                  key={`mitre-${campaign.id}-${stepIndex}-${lens}`}
                  className={`lens-animate inline-flex items-center gap-1.5 rounded-[2px] px-2.5 py-0.5 font-mono text-[10.5px] font-bold tracking-[0.08em] uppercase ${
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
                    <Terminal className="h-3 w-3 shrink-0" aria-hidden="true" />
                  ) : (
                    <Shield className="h-3 w-3 shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    {formatPulseMitreForLens(activeStep, campaign.framework, lens)}
                  </span>
                </span>
              </div>

              <span className="font-mono text-[10.5px] font-semibold tracking-[0.1em] uppercase text-[var(--muted)]">
                {lens === "executive" ? "EXECUTIVE IMPACT" : "TECHNICAL TELEMETRY"}
              </span>
            </div>

            <p
              key={`caption-${campaign.id}-${stepIndex}-${lens}`}
              className="lens-animate font-display font-bold text-lg sm:text-xl lg:text-[1.45rem] leading-[1.3] tracking-[-0.02em] text-[var(--ink)]"
            >
              {lens === "executive"
                ? activeStep.executiveCaption
                : activeStep.technicalCaption}
            </p>
          </div>
        </div>
      </section>

      {/* Below-the-Fold Analyst Evidence Panel (Synced Log Telemetry + Copyable KQL Hunt Query) */}
      <section
        aria-label="SOC Analyst Evidence, Telemetry and Detection Query"
        className="space-y-4 pt-3"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-strong)] pb-3">
          <div className="space-y-0.5">
            <p className="font-mono text-[11px] font-bold tracking-[0.12em] uppercase text-[var(--crimson)]">
              ANALYST EVIDENCE // STEP 0{stepIndex + 1} TELEMETRY &amp; HUNT LOGIC
            </p>
            <h2 className="font-display font-bold text-xl sm:text-2xl tracking-[-0.02em] text-[var(--ink)]">
              Raw Log Evidence &amp; Detection Rule
            </h2>
          </div>
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--muted)]">
            UPDATES LIVE WITH TIMELINE STEP
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left 6 Columns: Simulated Log Event */}
          <div className="lg:col-span-6 rounded-[2px] border border-[var(--border)] bg-[var(--card)] p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink)]">
                <FileCode2 className="h-4 w-4 text-[var(--crimson)]" aria-hidden="true" />
                <span>{evidence.logSource}</span>
              </span>
              <span className="font-mono text-[10px] uppercase text-[var(--muted)]">
                JSON EVENT
              </span>
            </div>

            <pre className="overflow-x-auto rounded-[2px] bg-[#161614] p-4 font-mono text-xs leading-[1.68] text-[#E6E3DA]">
              <code>
                {evidence.logLines.map((line, i) => {
                  const highlighted = evidence.highlightLines.includes(i);
                  return (
                    <div
                      key={i}
                      className={`px-2 -mx-2 ${
                        highlighted
                          ? isLocked
                            ? "bg-[#057A55]/30 text-[#D1FAE5] border-l-2 border-[#10B981]"
                            : "bg-[#B81D24]/28 text-[#FFD6D8] border-l-2 border-[#EF4444]"
                          : "text-[#D4D1C8]"
                      }`}
                    >
                      {line}
                    </div>
                  );
                })}
              </code>
            </pre>
          </div>

          {/* Right 6 Columns: Copyable KQL Detection Query + Defender Control */}
          <div className="lg:col-span-6 rounded-[2px] border border-[var(--border)] bg-[var(--card)] p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink)]">
                  <Terminal className="h-4 w-4 text-[var(--slate)]" aria-hidden="true" />
                  <span>{evidence.huntTitle}</span>
                </span>
                <button
                  type="button"
                  onClick={handleCopyQuery}
                  className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer transition-colors"
                >
                  {copiedQuery ? (
                    <>
                      <Check className="h-3 w-3 text-[var(--contained)]" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      <span>Copy KQL</span>
                    </>
                  )}
                </button>
              </div>

              <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-[2px] bg-[#161614] p-4 font-mono text-xs leading-[1.68] text-[#E6E3DA]">
                <code>{evidence.huntQuery}</code>
              </pre>
            </div>

            <div className="flex items-start gap-2.5 rounded-[2px] border border-[var(--contained)]/30 bg-[var(--contained-soft)]/55 p-3.5">
              <ShieldCheck
                className="h-4 w-4 text-[var(--contained)] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="text-xs leading-[1.58]">
                <span className="font-mono font-bold uppercase tracking-[0.07em] text-[var(--contained)] mr-1.5">
                  Defender Control:
                </span>
                <span className="text-[var(--ink-body)]">
                  {evidence.defenderControl}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Campaign BLUF & Bottom Navigation */}
      <div className="pt-5 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-xs leading-[1.6] text-[var(--muted)] max-w-[70ch]">
          <span className="font-mono font-bold text-[var(--ink)] uppercase mr-2">
            CAMPAIGN BLUF //
          </span>
          {campaign.bluf}
        </p>

        <Link
          href="/projects/glassbox"
          className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.09em] uppercase text-[var(--ink)] hover:text-[var(--crimson)] shrink-0"
        >
          <span>Project 01: GLASSBOX Auditor</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
