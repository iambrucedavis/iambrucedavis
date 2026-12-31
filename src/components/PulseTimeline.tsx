"use client";

import React, { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { PULSE_SCENARIOS } from "@/data/portfolio";
import { usePortfolio } from "./PortfolioContext";

type Phase = "secure" | "breach" | "locked";

function getPhase(val: number): Phase {
  if (val < 33) return "secure";
  if (val < 69) return "breach";
  return "locked";
}

export function PulseTimeline() {
  const { theme, lens, triggerClick } = usePortfolio();
  const isXray = theme === "dark";

  const [scenarioIndex, setScenarioIndex] = useState<number>(0);
  const [scrub, setScrub] = useState<number>(50);
  const [playing, setPlaying] = useState<boolean>(false);

  const scenario = PULSE_SCENARIOS[scenarioIndex];
  const phase = getPhase(scrub);
  const stage = scenario.stages[phase];

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setScrub((prev) => (prev >= 100 ? 0 : prev + 2));
    }, 65);
    return () => window.clearInterval(id);
  }, [playing]);

  const snapTo = (target: number) => {
    setPlaying(false);
    triggerClick("tick");
    setScrub(target);
  };

  const isBreach = phase === "breach";
  const isLocked = phase === "locked";

  const breachFlowA = isBreach
    ? Math.min(1, Math.max(0.25, (scrub - 20) / 30))
    : 0;
  const breachFlowB = isBreach
    ? Math.min(1, Math.max(0.15, (scrub - 35) / 28))
    : 0;

  const alertColor = isXray ? "#EF4444" : "#E11D48";
  const safePathColor = isXray ? "#EAB308" : "#2563EB";
  const nodeStroke = isBreach
    ? alertColor
    : isXray
      ? "#EAB308"
      : "var(--ink)";

  return (
    <section
      id="pulse"
      aria-labelledby="pulse-heading"
      className="border-b border-[var(--border)]"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
        {/* Compact Header + Scenario Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8">
          <div>
            <div className="font-mono text-xs font-semibold tracking-[0.12em] uppercase text-[var(--accent)] mb-2">
              02 // PULSE — ATTACK TIME-SCRUBBER
            </div>
            <h2
              id="pulse-heading"
              className="font-display font-bold text-3xl sm:text-4xl leading-none tracking-[-0.03em] text-[var(--ink)]"
            >
              Scrub Through an Attack in Seconds.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Attack timeline scenarios"
            className="flex flex-wrap gap-2"
          >
            {PULSE_SCENARIOS.map((item, idx) => {
              const active = idx === scenarioIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    triggerClick("tick");
                    setScenarioIndex(idx);
                    setPlaying(false);
                  }}
                  className={`gallery-control border-[1.5px] px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.09em] uppercase cursor-pointer ${
                    active
                      ? "border-[var(--interactive)] bg-[var(--interactive)] text-[var(--interactive-ink)]"
                      : "border-[var(--border)] bg-[var(--card)] text-[var(--muted)] hover:border-[var(--interactive)] hover:text-[var(--ink)]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Visual Interactive Timeline Stage */}
        <div className="spatial-card rounded-[2px] border-[1.5px] border-[var(--tag-border)] shadow-[5px_5px_0_0_var(--frame-shadow)] overflow-hidden">
          {/* Status Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface)] px-5 py-3 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.1em]">
            <div className="flex items-center gap-2.5">
              <span
                className={`h-2.5 w-2.5 ${
                  isBreach
                    ? "bg-[var(--alert)]"
                    : isLocked
                      ? "bg-[var(--interactive)]"
                      : "bg-[var(--muted)]"
                }`}
                aria-hidden="true"
              />
              <span className="font-bold text-[var(--ink)]">
                {stage.timestamp}
              </span>
              <span className="text-[var(--border)]">|</span>
              <span
                className={`font-semibold ${
                  isBreach
                    ? "text-[var(--alert)]"
                    : isLocked
                      ? "text-[var(--interactive)]"
                      : "text-[var(--muted)]"
                }`}
              >
                {stage.status}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[var(--muted)] hidden sm:inline">
                {scenario.framework}
              </span>
              <button
                type="button"
                onClick={() => {
                  triggerClick("tick");
                  setPlaying((p) => !p);
                }}
                aria-pressed={playing}
                className={`gallery-control inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.08em] uppercase cursor-pointer ${
                  playing
                    ? "border-[var(--interactive)] bg-[var(--interactive)] text-[var(--interactive-ink)]"
                    : "border-[var(--tag-border)] bg-[var(--card)] text-[var(--ink)] hover:border-[var(--interactive)]"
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
                    <span>PLAY</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Mode-Shifting 3-Node Visual Stencil Diagram */}
          <div className="gallery-halftone px-4 sm:px-8 py-6 sm:py-8">
            <svg
              viewBox="0 0 880 220"
              className="w-full h-auto max-h-[240px] overflow-visible"
              role="img"
              aria-label={`Three-node attack diagram for ${scenario.label} at ${stage.timestamp}: ${scenario.nodes.join(" to ")}`}
            >
              {/* Hidden Tactical Gold Laser Alignment Guides (Illuminated in Dark X-Ray Mode) */}
              {isXray && (
                <g stroke="#EAB308" strokeOpacity="0.22" strokeWidth="1">
                  <line x1="36" y1="26" x2="844" y2="26" strokeDasharray="4 6" />
                  <line x1="36" y1="196" x2="844" y2="196" strokeDasharray="4 6" />
                  <line x1="140" y1="16" x2="140" y2="206" strokeDasharray="3 5" />
                  <line x1="440" y1="16" x2="440" y2="206" strokeDasharray="3 5" />
                  <line x1="740" y1="16" x2="740" y2="206" strokeDasharray="3 5" />
                  <text
                    x="40"
                    y="18"
                    fill="#EAB308"
                    fontFamily="var(--font-mono), monospace"
                    fontSize="8.5"
                    stroke="none"
                  >
                    X-RAY TELEMETRY // SCRUB {scrub}%
                  </text>
                </g>
              )}

              {/* Connecting Conduit 1 -> 2 */}
              <line
                x1="210"
                y1="96"
                x2="370"
                y2="96"
                stroke={isXray ? "rgba(234,179,8,0.32)" : "var(--border)"}
                strokeWidth="3"
                strokeDasharray="6 5"
              />
              {isBreach && (
                <line
                  x1="210"
                  y1="96"
                  x2={210 + 160 * breachFlowA}
                  y2="96"
                  stroke={alertColor}
                  strokeWidth="4"
                />
              )}
              {!isBreach && (
                <line
                  x1="210"
                  y1="96"
                  x2="370"
                  y2="96"
                  stroke={safePathColor}
                  strokeWidth={isLocked ? "3" : "2"}
                  strokeOpacity={isLocked ? "1" : "0.55"}
                />
              )}

              {/* Connecting Conduit 2 -> 3 */}
              <line
                x1="510"
                y1="96"
                x2="670"
                y2="96"
                stroke={isXray ? "rgba(234,179,8,0.32)" : "var(--border)"}
                strokeWidth="3"
                strokeDasharray="6 5"
              />
              {isBreach && (
                <line
                  x1="510"
                  y1="96"
                  x2={510 + 160 * breachFlowB}
                  y2="96"
                  stroke={alertColor}
                  strokeWidth="4"
                />
              )}
              {!isBreach && (
                <line
                  x1="510"
                  y1="96"
                  x2="670"
                  y2="96"
                  stroke={safePathColor}
                  strokeWidth={isLocked ? "3" : "2"}
                  strokeOpacity={isLocked ? "1" : "0.55"}
                />
              )}

              {/* Containment Firewall Gates at T+18m LOCKED DOWN */}
              {isLocked && (
                <g>
                  <rect x="284" y="64" width="12" height="64" fill={safePathColor} />
                  <rect x="288" y="72" width="4" height="48" fill="var(--card)" />
                  <rect x="584" y="64" width="12" height="64" fill={safePathColor} />
                  <rect x="588" y="72" width="4" height="48" fill="var(--card)" />
                  <text
                    x="290"
                    y="52"
                    textAnchor="middle"
                    fill={safePathColor}
                    fontFamily="var(--font-mono), monospace"
                    fontSize="9"
                    fontWeight="700"
                  >
                    GATE 01
                  </text>
                  <text
                    x="590"
                    y="52"
                    textAnchor="middle"
                    fill={safePathColor}
                    fontFamily="var(--font-mono), monospace"
                    fontSize="9"
                    fontWeight="700"
                  >
                    GATE 02
                  </text>
                </g>
              )}

              {/* Breach Pulse Packets */}
              {isBreach && (
                <g>
                  <circle
                    cx={210 + 160 * breachFlowA}
                    cy="96"
                    r="6"
                    fill={alertColor}
                  />
                  <circle
                    cx={510 + 160 * breachFlowB}
                    cy="96"
                    r="6"
                    fill={alertColor}
                  />
                </g>
              )}

              {/* NODE 01: IDENTITY TOKEN */}
              <g transform="translate(140 96)">
                {isBreach && (
                  <circle
                    r="58"
                    fill={alertColor}
                    fillOpacity="0.1"
                    stroke={alertColor}
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                  />
                )}
                <rect
                  x="-54"
                  y="-44"
                  width="108"
                  height="88"
                  rx="2"
                  fill="var(--card)"
                  stroke={nodeStroke}
                  strokeWidth="2.2"
                />
                <circle
                  cx="-12"
                  cy="-4"
                  r="11"
                  fill="none"
                  stroke={isBreach ? alertColor : safePathColor}
                  strokeWidth="3"
                />
                <line
                  x1="-1"
                  y1="-4"
                  x2="24"
                  y2="-4"
                  stroke={isBreach ? alertColor : safePathColor}
                  strokeWidth="3"
                />
                <line
                  x1="14"
                  y1="-4"
                  x2="14"
                  y2="6"
                  stroke={isBreach ? alertColor : safePathColor}
                  strokeWidth="3"
                />
                <line
                  x1="22"
                  y1="-4"
                  x2="22"
                  y2="8"
                  stroke={isBreach ? alertColor : safePathColor}
                  strokeWidth="3"
                />
                <text
                  y="32"
                  textAnchor="middle"
                  fill="var(--ink)"
                  fontFamily="var(--font-mono), monospace"
                  fontSize="10"
                  fontWeight="700"
                >
                  {scenario.nodes[0]}
                </text>
                <text
                  y="72"
                  textAnchor="middle"
                  fill={isBreach ? alertColor : safePathColor}
                  fontFamily="var(--font-mono), monospace"
                  fontSize="10"
                  fontWeight="700"
                >
                  {stage.telemetry[0]}
                </text>
              </g>

              {/* NODE 02: CLOUD API */}
              <g transform="translate(440 96)">
                {isBreach && (
                  <circle
                    r="60"
                    fill={alertColor}
                    fillOpacity="0.12"
                    stroke={alertColor}
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                  />
                )}
                <rect
                  x="-54"
                  y="-44"
                  width="108"
                  height="88"
                  rx="2"
                  fill="var(--card)"
                  stroke={nodeStroke}
                  strokeWidth="2.2"
                />
                <path
                  d="M-18 -14 L-28 -4 L-18 6 M18 -14 L28 -4 L18 6"
                  fill="none"
                  stroke={isBreach ? alertColor : safePathColor}
                  strokeWidth="3"
                  strokeLinecap="square"
                />
                <circle
                  cx="0"
                  cy="-4"
                  r="6"
                  fill={isBreach ? alertColor : safePathColor}
                />
                <text
                  y="32"
                  textAnchor="middle"
                  fill="var(--ink)"
                  fontFamily="var(--font-mono), monospace"
                  fontSize="10"
                  fontWeight="700"
                >
                  {scenario.nodes[1]}
                </text>
                <text
                  y="72"
                  textAnchor="middle"
                  fill={isBreach ? alertColor : safePathColor}
                  fontFamily="var(--font-mono), monospace"
                  fontSize="10"
                  fontWeight="700"
                >
                  {stage.telemetry[1]}
                </text>
              </g>

              {/* NODE 03: VAULT */}
              <g transform="translate(740 96)">
                {isBreach && (
                  <circle
                    r="60"
                    fill={alertColor}
                    fillOpacity="0.14"
                    stroke={alertColor}
                    strokeWidth="1.8"
                  />
                )}
                {isLocked && (
                  <rect
                    x="-62"
                    y="-52"
                    width="124"
                    height="104"
                    rx="2"
                    fill="none"
                    stroke={safePathColor}
                    strokeWidth="1.5"
                    strokeDasharray="5 3"
                  />
                )}
                <rect
                  x="-54"
                  y="-44"
                  width="108"
                  height="88"
                  rx="2"
                  fill="var(--card)"
                  stroke={nodeStroke}
                  strokeWidth="2.2"
                />
                <path
                  d={
                    isBreach
                      ? "M-9 -12 L-9 -22 A9 9 0 0 1 9 -22 L9 -17"
                      : "M-9 -10 L-9 -20 A9 9 0 0 1 9 -20 L9 -10"
                  }
                  fill="none"
                  stroke={isBreach ? alertColor : safePathColor}
                  strokeWidth="3"
                />
                <rect
                  x="-14"
                  y="-10"
                  width="28"
                  height="22"
                  fill={isBreach ? alertColor : safePathColor}
                />
                <circle cx="0" cy="1" r="3" fill="var(--card)" />
                <text
                  y="32"
                  textAnchor="middle"
                  fill="var(--ink)"
                  fontFamily="var(--font-mono), monospace"
                  fontSize="10"
                  fontWeight="700"
                >
                  {scenario.nodes[2]}
                </text>
                <text
                  y="72"
                  textAnchor="middle"
                  fill={isBreach ? alertColor : safePathColor}
                  fontFamily="var(--font-mono), monospace"
                  fontSize="10"
                  fontWeight="700"
                >
                  {stage.telemetry[2]}
                </text>
              </g>
            </svg>
          </div>

          {/* Interactive Draggable Time Scrubber + 3 Clickable Milestones + 12-Word Caption */}
          <div className="border-t border-[var(--border)] bg-[var(--surface)] px-5 sm:px-7 py-5 space-y-4">
            <div className="space-y-2.5">
              <input
                type="range"
                min={0}
                max={100}
                value={scrub}
                onChange={(e) => {
                  setPlaying(false);
                  setScrub(Number(e.target.value));
                }}
                aria-label="Attack timeline time scrubber"
                className="w-full h-2 appearance-none bg-[var(--surface-recessed)] border border-[var(--border)] rounded-[2px] cursor-ew-resize accent-[var(--interactive)]"
              />

              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: "T-00: SECURE", val: 0, id: "secure" as const },
                  {
                    label: "T+04m: TOKEN HIJACKED",
                    val: 50,
                    id: "breach" as const,
                  },
                  {
                    label: "T+18m: LOCKED DOWN",
                    val: 100,
                    id: "locked" as const,
                  },
                ].map((m) => {
                  const active = phase === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => snapTo(m.val)}
                      aria-pressed={active}
                      className={`gallery-control border-[1.5px] px-2 sm:px-3 py-2 font-mono text-[9.5px] sm:text-[11px] font-bold tracking-[0.06em] uppercase text-center cursor-pointer ${
                        active
                          ? m.id === "breach"
                            ? "border-[var(--alert)] bg-[var(--alert)] text-white"
                            : "border-[var(--interactive)] bg-[var(--interactive)] text-[var(--interactive-ink)]"
                          : "border-[var(--border)] bg-[var(--card)] text-[var(--muted)] hover:border-[var(--interactive)] hover:text-[var(--ink)]"
                      }`}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <p
                key={`${scenario.id}-${phase}-${lens}`}
                className="lens-animate text-sm sm:text-[15px] font-medium text-[var(--ink)]"
              >
                {stage.caption[lens]}
              </p>
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--muted)] shrink-0">
                {lens === "executive" ? "EXECUTIVE" : "TECHNICAL"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
