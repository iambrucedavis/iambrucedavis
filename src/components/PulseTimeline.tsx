"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Pause, Play, Shield, Terminal } from "lucide-react";
import {
  getCampaignTabLabel,
  getMilestoneScrubValue,
  PULSE_CAMPAIGNS,
  resolveScrubState,
} from "@/lib/pulse";
import { usePortfolio } from "./PortfolioContext";
import { PulseSpatialStage } from "./PulseSpatialStage";

export function PulseTimeline() {
  const { theme, lens, pulseScrub, setPulseScrub, triggerClick } =
    usePortfolio();

  const [campaignIdx, setCampaignIdx] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(false);

  // Use shared PortfolioContext pulseScrub (0..100) mapped cleanly onto 0..300
  const scrub = Math.round(pulseScrub * 3);
  const campaign = PULSE_CAMPAIGNS[campaignIdx] ?? PULSE_CAMPAIGNS[0];
  const stepCount = campaign.timeline.length;
  const { stepIndex, segmentProgress } = resolveScrubState(scrub, stepCount);
  const activeStep = campaign.timeline[stepIndex] ?? campaign.timeline[0];

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setPulseScrub((prev) => (prev >= 100 ? 0 : Math.min(100, prev + 1)));
    }, 55);
    return () => window.clearInterval(id);
  }, [playing, setPulseScrub]);

  const snapToStep = (idx: number) => {
    setPlaying(false);
    triggerClick("tick");
    const target300 = getMilestoneScrubValue(idx, stepCount);
    setPulseScrub(Math.round((target300 / 300) * 100));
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
    snapToStep(Math.min(stepCount - 1, targetStep));
  };

  const isAlert =
    activeStep.status === "COMPROMISED" || activeStep.status === "CRITICAL";
  const isLocked = activeStep.status === "LOCKED DOWN";
  const scrubberAccentVar = isLocked
    ? "var(--contained)"
    : isAlert
      ? "var(--alert)"
      : "var(--interactive)";

  return (
    <section id="pulse" aria-labelledby="pulse-heading">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 py-20 lg:py-28 space-y-8">
        {/* Clean Header + Direct Route CTA */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <div className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--accent)] mb-2.5">
              02 {"//"} PULSE — BREAKING-BREACH TIME-SCRUBBER
            </div>
            <h2
              id="pulse-heading"
              className="font-display font-bold text-3xl sm:text-[2.65rem] leading-[1.04] tracking-[-0.03em] text-[var(--ink)]"
            >
              Scrub Through an Attack in Seconds.
            </h2>
          </div>

          <Link
            href={`/projects/pulse?campaign=${campaign.id}`}
            onClick={() => triggerClick("tick")}
            className="primary-cta self-start lg:self-auto inline-flex items-center gap-2.5 px-4 py-2.5 font-mono text-[11px] font-semibold tracking-[0.09em] uppercase shrink-0"
          >
            <span>OPEN FULL PULSE SCRUBBER</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* 3 Crisp Horizontal Campaign Selector Tabs with Severity Tags */}
        <div
          role="tablist"
          aria-label="Breaking breach campaigns"
          className="grid grid-cols-1 md:grid-cols-3 gap-3"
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
                onClick={() => {
                  triggerClick("tick");
                  setCampaignIdx(idx);
                  setPlaying(false);
                  setPulseScrub(34);
                }}
                className={`text-left rounded-[2px] px-4 py-3 flex items-center justify-between gap-2.5 cursor-pointer border-b-2 transition-all ${
                  active
                    ? "pedestal-card border-b-[var(--interactive)]"
                    : "bg-transparent border-b-[var(--border)] hover:bg-[var(--card)]/60"
                }`}
              >
                <span
                  className={`font-mono text-[10.5px] font-bold tracking-[0.06em] uppercase truncate ${
                    active ? "text-[var(--ink)]" : "text-[var(--muted)]"
                  }`}
                >
                  {getCampaignTabLabel(item)}
                </span>
                <span
                  className={`shrink-0 rounded-[2px] px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-[0.1em] uppercase ${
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

        {/* Open-Space Floating 3D Spatial Stage (Zero Heavy Box Borders) */}
        <PulseSpatialStage
          campaign={campaign}
          stepIndex={stepIndex}
          segmentProgress={segmentProgress}
          theme={theme}
          compact
          onSelectNode={handleSelectNode}
        />

        {/* Interactive Horizontal Time-Scrubber + Milestones + Auto-Play + Bold 1-Sentence Caption */}
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              className="relative flex-1 min-w-[220px] flex items-center h-9"
              style={
                {
                  "--scrubber-accent": scrubberAccentVar,
                } as React.CSSProperties
              }
            >
              <div className="pointer-events-none absolute inset-x-0 h-[6px] rounded-full bg-[var(--surface)]" />
              <div
                className="pointer-events-none absolute left-0 h-[6px] rounded-full"
                style={{
                  width: `${pulseScrub}%`,
                  backgroundColor: scrubberAccentVar,
                }}
              />
              <div className="pointer-events-none absolute inset-x-0 flex items-center justify-between px-[8px]">
                {campaign.timeline.map((m, idx) => {
                  const passed = idx <= stepIndex;
                  return (
                    <span
                      key={`teaser-tick-${campaign.id}-${m.time}`}
                      className={`h-2.5 w-2.5 rounded-[1px] border ${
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
                max={100}
                step={1}
                value={pulseScrub}
                onChange={(e) => {
                  setPlaying(false);
                  setPulseScrub(Number(e.target.value));
                }}
                aria-label="Homepage attack timeline scrubber"
                aria-valuetext={`${activeStep.time} ${activeStep.phase} — ${activeStep.status}`}
                className="pulse-scrubber relative z-10 w-full h-9 cursor-ew-resize"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                triggerClick("toggle");
                if (!playing && pulseScrub >= 98) {
                  setPulseScrub(0);
                }
                setPlaying((p) => !p);
              }}
              aria-pressed={playing}
              className={`inline-flex items-center gap-1.5 rounded-[2px] px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-[0.09em] uppercase cursor-pointer shrink-0 ${
                playing
                  ? "bg-[var(--alert)] text-white"
                  : "bg-[var(--surface)] text-[var(--ink)] hover:text-[var(--interactive)]"
              }`}
            >
              {playing ? (
                <>
                  <Pause className="h-3 w-3" aria-hidden="true" />
                  <span>PAUSE</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3" aria-hidden="true" />
                  <span>AUTO-PLAY SEQUENCE</span>
                </>
              )}
            </button>
          </div>

          {/* 4 Clickable Milestone Nodes */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {campaign.timeline.map((milestone, idx) => {
              const active = idx === stepIndex;
              const mAlert =
                milestone.status === "COMPROMISED" ||
                milestone.status === "CRITICAL";
              const mLocked = milestone.status === "LOCKED DOWN";
              return (
                <button
                  key={`teaser-${campaign.id}-${milestone.time}`}
                  type="button"
                  onClick={() => snapToStep(idx)}
                  aria-pressed={active}
                  className={`rounded-[2px] px-3 py-2 font-mono text-[10px] font-bold tracking-[0.07em] uppercase text-left cursor-pointer transition-all ${
                    active
                      ? mLocked
                        ? "bg-[var(--contained)] text-white"
                        : mAlert
                          ? "bg-[var(--alert)] text-white"
                          : "bg-[var(--interactive)] text-[var(--interactive-ink)]"
                      : "bg-[var(--surface)]/75 text-[var(--muted)] hover:bg-[var(--card)] hover:text-[var(--ink)]"
                  }`}
                >
                  <span className="block text-[9px] opacity-80">
                    {milestone.time}
                  </span>
                  <span className="block truncate mt-0.5">{milestone.phase}</span>
                </button>
              );
            })}
          </div>

          {/* Highlighted MITRE Tag + Bold Single-Sentence Caption + Full Stage Link */}
          <div className="pt-4 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <span
                key={`teaser-mitre-${campaign.id}-${stepIndex}-${lens}`}
                className={`lens-animate inline-flex items-center gap-1.5 rounded-[2px] px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.09em] uppercase ${
                  isLocked
                    ? "bg-[var(--contained-soft)] text-[var(--contained)]"
                    : isAlert
                      ? "bg-[var(--alert-soft)] text-[var(--alert)]"
                      : "bg-[var(--interactive-soft)] text-[var(--interactive)]"
                }`}
              >
                {lens === "technical" ? (
                  <Terminal className="h-3 w-3 shrink-0" aria-hidden="true" />
                ) : (
                  <Shield className="h-3 w-3 shrink-0" aria-hidden="true" />
                )}
                <span>{activeStep.mitreTag}</span>
              </span>

              <p
                key={`teaser-caption-${campaign.id}-${stepIndex}-${lens}`}
                className="lens-animate font-display font-bold text-base sm:text-xl leading-snug text-[var(--ink)] max-w-[62ch]"
              >
                {lens === "executive"
                  ? activeStep.executiveCaption
                  : activeStep.technicalCaption}
              </p>
            </div>

            <Link
              href={`/projects/pulse?campaign=${campaign.id}`}
              onClick={() => triggerClick("tick")}
              className="font-mono text-[10.5px] font-bold tracking-[0.09em] uppercase text-[var(--interactive)] hover:opacity-80 inline-flex items-center gap-1 shrink-0"
            >
              <span>FULL STAGE</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
