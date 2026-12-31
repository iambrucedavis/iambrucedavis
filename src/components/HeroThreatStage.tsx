"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ArrowUpRight, Pause, Play, Radio } from "lucide-react";

interface ThreatMode {
  id: string;
  index: string;
  shortLabel: string;
  title: string;
  framework: string;
  severityScore: number;
  statusTag: string;
  telemetryLine: string;
  toolName: string;
  toolHref: string;
  accent: string;
  nodes: {
    id: string;
    label: string;
    x: number;
    y: number;
    compromised?: boolean;
  }[];
  edges: [number, number][];
}

const THREAT_MODES: ThreatMode[] = [
  {
    id: "oauth",
    index: "01",
    shortLabel: "OAuth Hijack",
    title: "Delegated OAuth Consent Abuse",
    framework: "MITRE ATT&CK T1528",
    severityScore: 94,
    statusTag: "ACTIVE VECTOR",
    telemetryLine: "Grant: Mail.ReadWrite + offline_access -> Silent Graph API replay",
    toolName: "NIGHTWATCH",
    toolHref: "/projects/nightwatch?campaign=pulse-01-oauth-trap",
    accent: "#EF233C",
    nodes: [
      { id: "n1", label: "Entra ID", x: 92, y: 146, compromised: true },
      { id: "n2", label: "Rogue App", x: 210, y: 88, compromised: true },
      { id: "n3", label: "Exec Mail", x: 326, y: 152, compromised: true },
      { id: "n4", label: "CAE Gate", x: 210, y: 212, compromised: false },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [0, 3],
    ],
  },
  {
    id: "shadow-ai",
    index: "02",
    shortLabel: "Shadow AI",
    title: "Unvetted AI SaaS Data Leakage",
    framework: "NIST AI RMF MAP 4.1",
    severityScore: 84,
    statusTag: "BLOCK RECOMMENDED",
    telemetryLine: "OSINT: 0 SOC 2 · 3 offshore inference APIs · No ZDR addendum",
    toolName: "SHADOWVET",
    toolHref: "/projects/shadowvet?vendor=v-01-notepulse",
    accent: "#FF3B52",
    nodes: [
      { id: "n1", label: "Sales OAuth", x: 96, y: 112, compromised: true },
      { id: "n2", label: "NotePulse AI", x: 210, y: 146, compromised: true },
      { id: "n3", label: "3rd-Party LLM", x: 322, y: 102, compromised: true },
      { id: "n4", label: "S3 Staging", x: 310, y: 204, compromised: true },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [1, 3],
    ],
  },
  {
    id: "nhi-mcp",
    index: "03",
    shortLabel: "NHI & MCP",
    title: "Wildcard Agent & Token Sprawl",
    framework: "MITRE ATLAS AML.T0051",
    severityScore: 91,
    statusTag: "WILDCARD SCOPE",
    telemetryLine: "Audit: Directory.ReadWrite.All + fs:* without HITL approval gate",
    toolName: "GLASSBOX",
    toolHref: "/projects/glassbox",
    accent: "#F59E0B",
    nodes: [
      { id: "n1", label: "Ext. Prompt", x: 88, y: 184, compromised: true },
      { id: "n2", label: "AI Copilot", x: 192, y: 132, compromised: true },
      { id: "n3", label: "MCP Tools", x: 304, y: 92, compromised: true },
      { id: "n4", label: "Cloud IAM", x: 322, y: 196, compromised: true },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [1, 3],
    ],
  },
];

export function HeroThreatStage() {
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [autoCycle, setAutoCycle] = useState<boolean>(true);
  const [hoveredNode, setHoveredNode] = useState<number | null>(null);
  const [stageHovered, setStageHovered] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const quickRotXRef = useRef<gsap.QuickToFunc | null>(null);
  const quickRotYRef = useRef<gsap.QuickToFunc | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.set(el, { transformPerspective: 1100, force3D: true });
    quickRotXRef.current = gsap.quickTo(el, "rotationX", {
      duration: 0.65,
      ease: "power3.out",
    });
    quickRotYRef.current = gsap.quickTo(el, "rotationY", {
      duration: 0.65,
      ease: "power3.out",
    });
  }, []);

  useEffect(() => {
    if (!autoCycle) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % THREAT_MODES.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [autoCycle]);

  const mode = THREAT_MODES[activeIdx] ?? THREAT_MODES[0];

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el || e.pointerType === "touch") return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    quickRotYRef.current?.(nx * 4.5);
    quickRotXRef.current?.(ny * -4.5);
  };

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setStageHovered(true)}
      onMouseLeave={() => {
        setStageHovered(false);
        quickRotXRef.current?.(0);
        quickRotYRef.current?.(0);
      }}
      onPointerMove={handlePointerMove}
      className="relative rounded-[2px] border border-[var(--crimson)]/35 hover:border-[var(--crimson)]/70 bg-[#0C0E14] shadow-[0_32px_90px_-24px_rgba(239,35,60,0.28)] hover:shadow-[0_36px_100px_-20px_rgba(239,35,60,0.44)] transition-shadow duration-300 overflow-hidden will-change-transform"
    >
      {/* Top Glow Specular Accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--crimson)] to-transparent opacity-90"
      />

      {/* Stage Header Bar */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] bg-[#090B10]/90 px-4 py-3 font-mono text-[10.5px] tracking-[0.1em] uppercase">
        <span className="inline-flex items-center gap-2 text-[var(--ink)]">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="signal-ripple absolute inline-flex h-full w-full rounded-full bg-[var(--crimson)]" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--crimson)]" />
          </span>
          <span className="font-bold">LIVE THREAT RADAR</span>
        </span>

        <div className="flex items-center gap-2.5">
          <span
            className="rounded-[2px] px-2 py-0.5 text-[10px] font-bold"
            style={{
              backgroundColor: `${mode.accent}22`,
              color: mode.accent === "#F59E0B" ? "#FBBF24" : "#FF5A6E",
            }}
          >
            RISK {mode.severityScore}/100
          </span>
          <button
            type="button"
            onClick={() => setAutoCycle((c) => !c)}
            aria-label={autoCycle ? "Pause auto-cycle" : "Resume auto-cycle"}
            title={autoCycle ? "Pause auto-cycle" : "Resume auto-cycle"}
            className="inline-flex items-center justify-center rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] p-1 text-[var(--muted)] hover:text-[var(--ink)] hover:border-[var(--crimson)] cursor-pointer"
          >
            {autoCycle ? (
              <Pause className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Play className="h-3 w-3" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Interactive Sweeping Radar + Kinetic Node Topology Canvas */}
      <div className="relative tactical-grid px-3 py-2">
        <svg
          viewBox="0 0 420 268"
          className="w-full h-auto max-h-[268px] select-none"
          role="img"
          aria-label={`Interactive threat radar visualizing ${mode.title}`}
        >
          <defs>
            <radialGradient id="heroRadarGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={mode.accent} stopOpacity="0.24" />
              <stop offset="70%" stopColor={mode.accent} stopOpacity="0.06" />
              <stop offset="100%" stopColor={mode.accent} stopOpacity="0" />
            </radialGradient>
            <linearGradient id="sweepWedge" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={mode.accent} stopOpacity="0.34" />
              <stop offset="100%" stopColor={mode.accent} stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Atmospheric Core Halo */}
          <circle cx="210" cy="136" r="118" fill="url(#heroRadarGlow)" className="halo-breathe" style={{ transformOrigin: "210px 136px" }} />

          {/* Counter-Rotating Precision Reticle Outer Ring */}
          <circle
            cx="210"
            cy="136"
            r="122"
            fill="none"
            stroke={mode.accent}
            strokeOpacity={stageHovered ? 0.45 : 0.2}
            strokeWidth="1"
            strokeDasharray="10 14 2 14"
            className="radar-ring-orbit transition-opacity duration-300"
          />

          {/* Concentric Tactical Radar Rings */}
          {[38, 76, 114].map((r, i) => (
            <circle
              key={r}
              cx="210"
              cy="136"
              r={r}
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth={i === 2 ? 1.1 : 0.8}
              strokeDasharray={i === 1 ? "4 4" : undefined}
            />
          ))}

          {/* Precision Crosshair Axes */}
          <line x1="80" y1="136" x2="340" y2="136" stroke="rgba(255,255,255,0.08)" strokeWidth="0.8" />
          <line x1="210" y1="16" x2="210" y2="256" stroke="rgba(255,255,255,0.08)" strokeWidth="0.8" />

          {/* Continuously Rotating Signal-Red Radar Sweep Wedge (Accelerates Smoothly on Hover) */}
          <g
            className="radar-sweep"
            style={{ animationDuration: stageHovered ? "3.4s" : "6.5s" }}
          >
            <path
              d="M 210 136 L 210 22 A 114 114 0 0 1 292 56 Z"
              fill="url(#sweepWedge)"
            />
            <line
              x1="210"
              y1="136"
              x2="210"
              y2="22"
              stroke={mode.accent}
              strokeWidth="1.5"
              strokeOpacity="0.9"
            />
          </g>

          {/* Animated Attack Conduits & Moving Packet Orbs */}
          {mode.edges.map(([fromIdx, toIdx], edgeIndex) => {
            const a = mode.nodes[fromIdx];
            const b = mode.nodes[toIdx];
            if (!a || !b) return null;
            const isCompromisedEdge = a.compromised && b.compromised;
            const pathId = `hero-edge-${mode.id}-${edgeIndex}`;
            return (
              <g key={pathId}>
                <path
                  id={pathId}
                  d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`}
                  fill="none"
                  stroke={isCompromisedEdge ? mode.accent : "#10B981"}
                  strokeWidth={isCompromisedEdge ? "2.2" : "1.4"}
                  strokeOpacity={isCompromisedEdge ? "0.85" : "0.45"}
                  className={isCompromisedEdge ? "attack-flow-dash" : undefined}
                />
                {isCompromisedEdge && (
                  <circle r="3.2" fill="#FFFFFF" stroke={mode.accent} strokeWidth="1.5">
                    <animateMotion
                      dur={`${1.5 + edgeIndex * 0.35}s`}
                      repeatCount="indefinite"
                      path={`M ${a.x} ${a.y} L ${b.x} ${b.y}`}
                    />
                  </circle>
                )}
              </g>
            );
          })}

          {/* Interactive Clickable / Hoverable Tactical Nodes */}
          {mode.nodes.map((node, idx) => {
            const isHovered = hoveredNode === idx;
            const nodeColor = node.compromised ? mode.accent : "#10B981";
            return (
              <g
                key={`${mode.id}-${node.id}`}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredNode(idx)}
                onMouseLeave={() => setHoveredNode(null)}
              >
                {node.compromised && (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={isHovered ? 18 : 13}
                    fill="none"
                    stroke={nodeColor}
                    strokeWidth="1.2"
                    strokeOpacity="0.45"
                    className="transition-all duration-200"
                  />
                )}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={isHovered ? 9 : 7}
                  fill="#0D1017"
                  stroke={nodeColor}
                  strokeWidth="2.2"
                  className="transition-all duration-200"
                />
                <circle cx={node.x} cy={node.y} r="2.6" fill={nodeColor} />

                {/* Crisp Dark Glass Node Label */}
                <g transform={`translate(${node.x}, ${node.y + 22})`}>
                  <rect
                    x="-42"
                    y="-10"
                    width="84"
                    height="18"
                    rx="2"
                    fill="#090B10"
                    fillOpacity="0.92"
                    stroke={isHovered ? nodeColor : "rgba(255,255,255,0.16)"}
                    strokeWidth="1"
                  />
                  <text
                    x="0"
                    y="2.5"
                    textAnchor="middle"
                    className="fill-[#F8FAFC] font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em]"
                  >
                    {node.label}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>

        {/* Live Telemetry Micro-Readout Overlay */}
        <div
          key={mode.id}
          className="lens-animate mt-1 rounded-[2px] border border-[var(--border)] bg-[#08090D]/95 px-3.5 py-2.5 flex items-center justify-between gap-3"
        >
          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.1em] uppercase">
              <Radio className="h-3 w-3 text-[var(--crimson)] shrink-0" aria-hidden="true" />
              <span className="text-[var(--crimson-bright)]">{mode.framework}</span>
              <span className="text-[var(--muted)]">·</span>
              <span className="text-[var(--ink)] truncate">{mode.title}</span>
            </div>
            <p className="font-mono text-[10.5px] text-[var(--muted)] truncate">
              {mode.telemetryLine}
            </p>
          </div>

          <Link
            href={mode.toolHref}
            className="shrink-0 inline-flex items-center gap-1 rounded-[2px] border border-[var(--crimson)]/50 bg-[var(--crimson-soft)] px-2.5 py-1.5 font-mono text-[10px] font-bold tracking-[0.08em] uppercase text-[#FF6B7D] hover:bg-[var(--crimson)] hover:text-white transition-colors"
          >
            <span>{mode.toolName}</span>
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Interactive 3-Mode Switcher Footer */}
      <div
        role="tablist"
        aria-label="Interactive hero threat vectors"
        className="grid grid-cols-3 divide-x divide-[var(--border)] border-t border-[var(--border)] bg-[#090B10]"
      >
        {THREAT_MODES.map((item, idx) => {
          const active = idx === activeIdx;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setAutoCycle(false);
                setActiveIdx(idx);
              }}
              className={`relative px-3 py-2.5 text-left transition-colors cursor-pointer ${
                active
                  ? "bg-[#151923] text-[var(--ink)]"
                  : "text-[var(--muted)] hover:bg-[#11141C] hover:text-[var(--ink)]"
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[2px] bg-[var(--crimson)] shadow-[0_0_12px_rgba(239,35,60,0.9)]"
                />
              )}
              <div className="font-mono text-[9.5px] font-bold tracking-[0.1em] uppercase text-[var(--crimson-bright)]">
                {item.index} {"//"} {item.toolName}
              </div>
              <div className="mt-0.5 font-display text-xs font-bold truncate">
                {item.shortLabel}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
