"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Pause, Play, RotateCcw, Shield, Terminal } from "lucide-react";
import {
  getCampaignTabLabel,
  getMilestoneScrubValue,
  PULSE_CAMPAIGNS,
  resolveScrubState,
} from "@/lib/pulse";
import { usePortfolio } from "./PortfolioContext";
import { PulseSpatialStage } from "./PulseSpatialStage";

export function PulseExperience() {
  const { theme, lens, setLens, setPulseScrub, triggerClick } = usePortfolio();

  const [campaignIdx, setCampaignIdx] = useState<number>(0);
  const [scrub, setScrub] = useState<number>(100);
  const [playing, setPlaying] = useState<boolean>(false);

  // Sync optional ?campaign=<id> query param on client mount without opting route into dynamic SSR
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

  // Keep shared context pulseScrub (0..100) synchronized
  useEffect(() => {
    setPulseScrub(Math.round((scrub / 300) * 100));
  }, [scrub, setPulseScrub]);

  const campaign = PULSE_CAMPAIGNS[campaignIdx] ?? PULSE_CAMPAIGNS[0];
  const stepCount = campaign.timeline.length;
  const { stepIndex, segmentProgress } = resolveScrubState(scrub, stepCount);
  const activeStep = campaign.timeline[stepIndex] ?? campaign.timeline[0];

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setScrub((prev) => (prev >= 300 ? 0 : Math.min(300, prev + 3)));
    }, 55);
    return () => window.clearInterval(id);
  }, [playing]);

  const handleSelectCampaign = (idx: number) => {
    if (idx === campaignIdx) return;
    triggerClick("tick");
    setPlaying(false);
    setCampaignIdx(idx);
    setScrub(0);
    const nextId = PULSE_CAMPAIGNS[idx]?.id;
    if (nextId && typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("campaign", nextId);
      window.history.replaceState(null, "", `${url.pathname}${url.search}`);
    }
  };

  const handleSnapMilestone = (idx: number) => {
    setPlaying(false);
    triggerClick("tick");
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

  const isAlert =
    activeStep.status === "COMPROMISED" || activeStep.status === "CRITICAL";
  const isLocked = activeStep.status === "LOCKED DOWN";

  const scrubberAccentVar = isLocked
    ? "var(--contained)"
    : isAlert
      ? "var(--alert)"
      : "var(--interactive)";

  const fillPercent = Math.max(0, Math.min(100, (scrub / 300) * 100));

  return (
    <div
      id="top"
      className="mx-auto max-w-[1280px] px-5 sm:px-8 py-8 sm:py-12 space-y-9"
    >
      {/* Top Header Bar: Eyebrow + Title + Global [ EXECUTIVE | TECHNICAL ] Toggle */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[var(--border)]">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] font-semibold tracking-[0.12em] uppercase">
            <Link
              href="/"
              onClick={() => triggerClick("tick")}
              className="inline-flex items-center gap-1.5 text-[var(--muted)] hover:text-[var(--interactive)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>GALLERY</span>
            </Link>
            <span className="text-[var(--border-strong)]" aria-hidden="true">
              /
            </span>
            <span className="text-[var(--accent)]">
              PROJECT 03 {"//"} VISUAL THREAT INTELLIGENCE
            </span>
          </div>

          <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.03] tracking-[-0.03em] text-[var(--ink)]">
            PULSE — Interactive Attack-Chain Scrubber
          </h1>
        </div>

        {/* Synchronized Global [ EXECUTIVE | TECHNICAL ] Whisper-Quiet Segmented Switch */}
        <div className="flex items-center gap-3 shrink-0">
          <span className="font-mono text-[10px] font-semibold tracking-[0.12em] uppercase text-[var(--muted)] hidden sm:inline">
            READOUT
          </span>
          <div
            role="radiogroup"
            aria-label="Stage Readout Framing"
            className="inline-flex items-center rounded-[2px] bg-[var(--surface)] p-0.5"
          >
            <button
              type="button"
              role="radio"
              aria-checked={lens === "executive"}
              onClick={() => setLens("executive")}
              className={`rounded-[2px] px-3.5 py-1.5 font-mono text-[11px] font-semibold tracking-[0.08em] uppercase cursor-pointer ${
                lens === "executive"
                  ? "bg-[var(--card)] text-[var(--ink)] shadow-sm"
                  : "text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              EXECUTIVE
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={lens === "technical"}
              onClick={() => setLens("technical")}
              className={`rounded-[2px] px-3.5 py-1.5 font-mono text-[11px] font-semibold tracking-[0.08em] uppercase cursor-pointer ${
                lens === "technical"
                  ? "bg-[var(--card)] text-[var(--ink)] shadow-sm"
                  : "text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              TECHNICAL
            </button>
          </div>
        </div>
      </div>

      {/* Campaign Selector Strip: 3 Crisp Horizontal Tabs with Severity Tags */}
      <div
        role="tablist"
        aria-label="Breaking breach campaigns"
        className="grid grid-cols-1 md:grid-cols-3 gap-3.5"
      >
        {PULSE_CAMPAIGNS.map((item, idx) => {
          const active = idx === campaignIdx;
          const isCritical = item.severity === "CRITICAL";
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectCampaign(idx)}
              className={`group text-left rounded-[2px] px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer border-b-2 transition-all ${
                active
                  ? "pedestal-card border-b-[var(--interactive)]"
                  : "bg-transparent border-b-[var(--border)] hover:bg-[var(--card)]/60"
              }`}
            >
              <div className="min-w-0">
                <div
                  className={`font-mono text-[11px] font-bold tracking-[0.06em] uppercase truncate ${
                    active
                      ? "text-[var(--ink)]"
                      : "text-[var(--muted)] group-hover:text-[var(--ink)]"
                  }`}
                >
                  {getCampaignTabLabel(item)}
                </div>
                <div className="font-mono text-[10px] text-[var(--muted)] truncate mt-0.5">
                  {item.subtitle}
                </div>
              </div>

              <span
                className={`shrink-0 rounded-[2px] px-2 py-0.5 font-mono text-[9.5px] font-bold tracking-[0.1em] uppercase ${
                  isCritical
                    ? "bg-[var(--alert-soft)] text-[var(--alert)]"
                    : "bg-[var(--warning-soft)] text-[var(--warning)]"
                }`}
              >
                {item.severity}
              </span>
            </button>
          );
        })}
      </div>

      {/* Centerpiece 3D Spatial Stage (Floating in Open Space, Zero Heavy Box Borders) */}
      <section aria-label="Interactive 3D Attack-Chain Stage" className="pt-1">
        <PulseSpatialStage
          campaign={campaign}
          stepIndex={stepIndex}
          segmentProgress={segmentProgress}
          theme={theme}
          onSelectNode={handleSelectNode}
        />
      </section>

      {/* Interactive Horizontal Time-Scrubber Bar + Milestones + Auto-Play */}
      <section
        aria-label="Attack Timeline Scrubber Controls"
        className="space-y-6"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-mono text-[10.5px] tracking-[0.1em] uppercase text-[var(--muted)]">
              <span className="font-bold text-[var(--ink)]">
                STEP 0{stepIndex + 1} / 0{stepCount}
              </span>
              <span aria-hidden="true">·</span>
              <span>DRAG TIME-SCRUBBER OR CLICK MILESTONE</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  triggerClick("toggle");
                  if (!playing && scrub >= 295) {
                    setScrub(0);
                  }
                  setPlaying((p) => !p);
                }}
                aria-pressed={playing}
                className={`inline-flex items-center gap-2 rounded-[2px] px-3.5 py-1.5 font-mono text-[10.5px] font-bold tracking-[0.09em] uppercase cursor-pointer ${
                  playing
                    ? "bg-[var(--alert)] text-white"
                    : "bg-[var(--surface)] text-[var(--ink)] hover:text-[var(--interactive)]"
                }`}
              >
                {playing ? (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>PAUSE SEQUENCE</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>AUTO-PLAY SEQUENCE</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleSnapMilestone(0)}
                aria-label="Reset timeline to baseline"
                title="Reset to T-00:00 Baseline"
                className="inline-flex items-center justify-center rounded-[2px] bg-[var(--surface)] p-1.5 text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Tactile Draggable Horizontal Scrubber Track */}
          <div
            className="relative flex items-center h-9"
            style={
              {
                "--scrubber-accent": scrubberAccentVar,
              } as React.CSSProperties
            }
          >
            <div className="pointer-events-none absolute inset-x-0 h-[6px] rounded-full bg-[var(--surface)]" />
            <div
              className="pointer-events-none absolute left-0 h-[6px] rounded-full transition-[background-color] duration-200"
              style={{
                width: `${fillPercent}%`,
                backgroundColor: scrubberAccentVar,
              }}
            />

            {/* 4 Milestone Anchor Ticks */}
            <div className="pointer-events-none absolute inset-x-0 flex items-center justify-between px-[8px]">
              {campaign.timeline.map((m, idx) => {
                const passed = idx <= stepIndex;
                return (
                  <span
                    key={`${campaign.id}-tick-${m.time}`}
                    className={`h-3 w-3 rounded-[1px] border-[1.5px] transition-colors ${
                      passed
                        ? "border-[var(--bg)]"
                        : "border-[var(--border-strong)] bg-[var(--card)]"
                    }`}
                    style={
                      passed
                        ? { backgroundColor: scrubberAccentVar }
                        : undefined
                    }
                  />
                );
              })}
            </div>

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
              className="pulse-scrubber relative z-10 w-full h-9 cursor-ew-resize"
            />
          </div>

          {/* 4 Clickable Milestone Nodes */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {campaign.timeline.map((milestone, idx) => {
              const active = idx === stepIndex;
              const mAlert =
                milestone.status === "COMPROMISED" ||
                milestone.status === "CRITICAL";
              const mLocked = milestone.status === "LOCKED DOWN";

              const activeClasses = mLocked
                ? "bg-[var(--contained)] text-white shadow-sm"
                : mAlert
                  ? "bg-[var(--alert)] text-white shadow-sm"
                  : "bg-[var(--interactive)] text-[var(--interactive-ink)] shadow-sm";

              return (
                <button
                  key={`${campaign.id}-${milestone.time}`}
                  type="button"
                  onClick={() => handleSnapMilestone(idx)}
                  aria-pressed={active}
                  className={`text-left rounded-[2px] px-3.5 py-2.5 cursor-pointer transition-all ${
                    active
                      ? activeClasses
                      : "bg-[var(--surface)]/75 text-[var(--muted)] hover:bg-[var(--card)] hover:text-[var(--ink)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-bold tracking-[0.09em] uppercase">
                    <span>{milestone.time}</span>
                    <span className="opacity-70">0{idx + 1}</span>
                  </div>
                  <div className="font-mono text-[11px] font-bold tracking-[0.06em] uppercase mt-1 truncate">
                    {milestone.phase}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* High-Contrast Single-Sentence Stage Readout + Highlighted MITRE Tag */}
        <div
          className="pt-6 border-t border-[var(--border)] flex flex-col gap-3.5"
          aria-live="polite"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                key={`mitre-${campaign.id}-${stepIndex}-${lens}`}
                className={`lens-animate inline-flex items-center gap-2 rounded-[2px] px-3 py-1 font-mono text-[11px] font-bold tracking-[0.09em] uppercase ${
                  lens === "technical"
                    ? isLocked
                      ? "bg-[var(--contained)] text-white"
                      : isAlert
                        ? "bg-[var(--alert)] text-white"
                        : "bg-[var(--interactive)] text-[var(--interactive-ink)]"
                    : isLocked
                      ? "bg-[var(--contained-soft)] text-[var(--contained)]"
                      : isAlert
                        ? "bg-[var(--alert-soft)] text-[var(--alert)]"
                        : "bg-[var(--interactive-soft)] text-[var(--interactive)]"
                }`}
              >
                {lens === "technical" ? (
                  <Terminal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Shield className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>{activeStep.mitreTag}</span>
              </span>

              {lens === "technical" && (
                <span className="font-mono text-[10px] font-semibold tracking-[0.09em] uppercase text-[var(--muted)]">
                  NODE: {activeStep.activeNode.toUpperCase()}
                  {activeStep.attackEdge
                    ? ` // VECTOR: ${activeStep.attackEdge.toUpperCase()}`
                    : ""}
                </span>
              )}
            </div>

            <span className="font-mono text-[10px] font-semibold tracking-[0.11em] uppercase text-[var(--muted)]">
              {lens === "executive" ? "EXECUTIVE BRIEF" : "TECHNICAL TELEMETRY"}
            </span>
          </div>

          <p
            key={`caption-${campaign.id}-${stepIndex}-${lens}`}
            className="lens-animate font-display font-bold text-xl sm:text-2xl lg:text-[1.7rem] leading-[1.28] tracking-[-0.02em] text-[var(--ink)] max-w-[68ch]"
          >
            {lens === "executive"
              ? activeStep.executiveCaption
              : activeStep.technicalCaption}
          </p>
        </div>
      </section>
    </div>
  );
}
