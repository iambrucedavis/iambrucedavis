"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Pause, Play, Radio } from "lucide-react";
import { usePortfolio } from "./PortfolioContext";

interface ThreatMode {
  id: string;
  index: string;
  plainTabLabel: string;
  technicalTabLabel: string;
  plainTitle: string;
  technicalTitle: string;
  plainTag: string;
  technicalTag: string;
  severityScore: number;
  plainSummary: string;
  technicalSummary: string;
  toolName: string;
  toolHref: string;
  accentDark: string;
  accentLight: string;
  nodes: {
    id: string;
    plainLabel: string;
    technicalLabel: string;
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
    plainTabLabel: "Fake App Login",
    technicalTabLabel: "OAuth Hijack",
    plainTitle: "Fake App Sign-In Trap",
    technicalTitle: "Delegated OAuth Consent Abuse",
    plainTag: "ACCOUNT TAKEOVER",
    technicalTag: "MITRE ATT&CK T1528",
    severityScore: 94,
    plainSummary:
      "An employee clicks 'Approve' on a fake helper app, handing attackers quiet access to email—even past two-factor login.",
    technicalSummary:
      "Grant: Mail.ReadWrite + offline_access -> Silent Graph API token replay from external ASN.",
    toolName: "NIGHTWATCH",
    toolHref: "/projects/nightwatch?campaign=pulse-01-oauth-trap",
    accentDark: "#FF7588",
    accentLight: "#C4102C",
    nodes: [
      { id: "n1", plainLabel: "Work Login", technicalLabel: "Entra ID", x: 90, y: 146, compromised: true },
      { id: "n2", plainLabel: "Fake App", technicalLabel: "Rogue App", x: 210, y: 84, compromised: true },
      { id: "n3", plainLabel: "Company Mail", technicalLabel: "Exec Mail", x: 330, y: 150, compromised: true },
      { id: "n4", plainLabel: "Safety Gate", technicalLabel: "CAE Gate", x: 210, y: 210, compromised: false },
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
    plainTabLabel: "Unvetted AI",
    technicalTabLabel: "Shadow AI",
    plainTitle: "Unapproved AI App Data Leak",
    technicalTitle: "Unvetted AI SaaS Data Leakage",
    plainTag: "DATA PRIVACY RISK",
    technicalTag: "NIST AI RMF MAP 4.1",
    severityScore: 84,
    plainSummary:
      "Staff connect an unreviewed AI note-taker that records private meetings and reuses company data to train outside AI models.",
    technicalSummary:
      "OSINT: No SOC 2 Type II · 3 unlisted offshore inference APIs · No Zero-Data-Retention DPA.",
    toolName: "SHADOWVET",
    toolHref: "/projects/shadowvet?vendor=v-01-notepulse",
    accentDark: "#FF7588",
    accentLight: "#C4102C",
    nodes: [
      { id: "n1", plainLabel: "Team Login", technicalLabel: "Sales OAuth", x: 92, y: 112, compromised: true },
      { id: "n2", plainLabel: "AI Note App", technicalLabel: "NotePulse AI", x: 210, y: 146, compromised: true },
      { id: "n3", plainLabel: "Outside AI", technicalLabel: "3rd-Party LLM", x: 326, y: 100, compromised: true },
      { id: "n4", plainLabel: "Open Storage", technicalLabel: "S3 Staging", x: 314, y: 204, compromised: true },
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
    plainTabLabel: "AI Master Keys",
    technicalTabLabel: "NHI & MCP",
    plainTitle: "Over-Trusted AI & Bot Keys",
    technicalTitle: "Wildcard Agent & Token Sprawl",
    plainTag: "PERMISSION SPRAWL",
    technicalTag: "MITRE ATLAS AML.T0051",
    severityScore: 91,
    plainSummary:
      "An AI assistant is given full admin access with no human approval check, letting hidden text in a file trigger data leaks.",
    technicalSummary:
      "Audit: Directory.ReadWrite.All + fs:* wildcard MCP manifest without HITL confirmation gate.",
    toolName: "GLASSBOX",
    toolHref: "/projects/glassbox",
    accentDark: "#FCD34D",
    accentLight: "#B45309",
    nodes: [
      { id: "n1", plainLabel: "Hidden Text", technicalLabel: "Ext. Prompt", x: 88, y: 184, compromised: true },
      { id: "n2", plainLabel: "AI Helper", technicalLabel: "AI Copilot", x: 194, y: 130, compromised: true },
      { id: "n3", plainLabel: "Bot Tools", technicalLabel: "MCP Tools", x: 306, y: 90, compromised: true },
      { id: "n4", plainLabel: "Cloud Data", technicalLabel: "Cloud IAM", x: 322, y: 196, compromised: true },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [1, 3],
    ],
  },
];

export function HeroThreatStage() {
  const { lens, theme } = usePortfolio();
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [animateMotion, setAnimateMotion] = useState<boolean>(false);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!animateMotion) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % THREAT_MODES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [animateMotion]);

  const mode = THREAT_MODES[activeIdx] ?? THREAT_MODES[0];
  const isLight = theme === "light";
  const accent = isLight ? mode.accentLight : mode.accentDark;
  const safeColor = isLight ? "#047857" : "#34D399";
  const gridStroke = isLight ? "rgba(15,23,42,0.14)" : "rgba(255,255,255,0.14)";
  const nodeFill = isLight ? "#FFFFFF" : "#0D1017";
  const labelBg = isLight ? "#FFFFFF" : "#0B0E16";
  const labelText = isLight ? "#0F172A" : "#F8FAFC";

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    let nextIdx = idx;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % THREAT_MODES.length;
    else if (e.key === "ArrowLeft")
      nextIdx = (idx - 1 + THREAT_MODES.length) % THREAT_MODES.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = THREAT_MODES.length - 1;
    else return;

    e.preventDefault();
    setAnimateMotion(false);
    setActiveIdx(nextIdx);
    tabRefs.current[nextIdx]?.focus();
  };

  const flowDescription = mode.nodes
    .map((n) => (lens === "plain" ? n.plainLabel : n.technicalLabel))
    .join(" -> ");

  return (
    <div
      className={`relative rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] shadow-[var(--card-shadow)] overflow-hidden ${
        animateMotion ? "" : "motion-paused"
      }`}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-2.5">
        <span className="inline-flex items-center gap-2 font-mono text-xs font-bold tracking-[0.08em] uppercase text-[var(--ink)]">
          <span
            className="h-2.5 w-2.5 rounded-full bg-[var(--crimson)] shrink-0"
            aria-hidden="true"
          />
          <span>{lens === "plain" ? "Live Threat Preview" : "Interactive Threat Map"}</span>
        </span>

        <div className="flex items-center gap-2">
          <span className="rounded-[2px] border border-[var(--crimson-border)] bg-[var(--crimson-soft)] px-2 py-1 font-mono text-xs font-bold text-[var(--crimson-bright)]">
            Risk {mode.severityScore}/100
          </span>

          <button
            type="button"
            onClick={() => setAnimateMotion((prev) => !prev)}
            aria-pressed={animateMotion}
            aria-label={
              animateMotion
                ? "Pause threat map animation"
                : "Play threat map auto-cycle"
            }
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] text-[var(--ink)] hover:border-[var(--crimson)] cursor-pointer transition-colors"
          >
            {animateMotion ? (
              <Pause className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Tab Panel Content */}
      <div
        id={`hero-panel-${mode.id}`}
        role="tabpanel"
        aria-labelledby={`hero-tab-${mode.id}`}
        className="p-4 space-y-3"
      >
        {/* Accessible SVG Diagram */}
        <div className="relative rounded-[2px] border border-[var(--border)] bg-[var(--bg-recessed)] tactical-grid px-2 py-2">
          <svg
            viewBox="0 0 420 256"
            className="w-full h-auto max-h-[240px] select-none"
            role="img"
            aria-label={`${
              lens === "plain" ? mode.plainTitle : mode.technicalTitle
            } diagram showing path: ${flowDescription}`}
          >
            <defs>
              <linearGradient id="heroSweepWedge" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={accent} stopOpacity="0.24" />
                <stop offset="100%" stopColor={accent} stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Concentric Rings */}
            {[40, 78, 114].map((r, i) => (
              <circle
                key={r}
                cx="210"
                cy="132"
                r={r}
                fill="none"
                stroke={gridStroke}
                strokeWidth={i === 2 ? 1.2 : 0.9}
                strokeDasharray={i === 1 ? "4 4" : undefined}
              />
            ))}

            {/* Crosshairs */}
            <line x1="76" y1="132" x2="344" y2="132" stroke={gridStroke} strokeWidth="0.9" />
            <line x1="210" y1="14" x2="210" y2="246" stroke={gridStroke} strokeWidth="0.9" />

            {/* Radar Sweep (Only Animates When User Presses Play) */}
            {animateMotion && (
              <g className="radar-sweep">
                <path
                  d="M 210 132 L 210 18 A 114 114 0 0 1 292 52 Z"
                  fill="url(#heroSweepWedge)"
                />
                <line
                  x1="210"
                  y1="132"
                  x2="210"
                  y2="18"
                  stroke={accent}
                  strokeWidth="1.5"
                />
              </g>
            )}

            {/* Attack Paths */}
            {mode.edges.map(([fromIdx, toIdx], edgeIndex) => {
              const a = mode.nodes[fromIdx];
              const b = mode.nodes[toIdx];
              if (!a || !b) return null;
              const isCompromisedEdge = a.compromised && b.compromised;
              return (
                <path
                  key={`${mode.id}-edge-${edgeIndex}`}
                  d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`}
                  fill="none"
                  stroke={isCompromisedEdge ? accent : safeColor}
                  strokeWidth={isCompromisedEdge ? "2.4" : "1.8"}
                  strokeDasharray={isCompromisedEdge ? "6 4" : undefined}
                  className={
                    isCompromisedEdge && animateMotion ? "attack-flow-dash" : undefined
                  }
                />
              );
            })}

            {/* Nodes */}
            {mode.nodes.map((node) => {
              const nodeColor = node.compromised ? accent : safeColor;
              const label = lens === "plain" ? node.plainLabel : node.technicalLabel;
              return (
                <g key={`${mode.id}-${node.id}`}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r="8"
                    fill={nodeFill}
                    stroke={nodeColor}
                    strokeWidth="2.5"
                  />
                  <circle cx={node.x} cy={node.y} r="3" fill={nodeColor} />

                  <g transform={`translate(${node.x}, ${node.y + 23})`}>
                    <rect
                      x="-50"
                      y="-11"
                      width="100"
                      height="21"
                      rx="2"
                      fill={labelBg}
                      stroke={nodeColor}
                      strokeOpacity="0.6"
                      strokeWidth="1"
                    />
                    <text
                      x="0"
                      y="3.5"
                      textAnchor="middle"
                      fill={labelText}
                      className="font-mono text-[10.5px] font-bold"
                    >
                      {label}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Non-Truncating Readout Card */}
        <div
          key={`${mode.id}-${lens}`}
          className="lens-animate rounded-[2px] border border-[var(--border)] bg-[var(--surface)] p-3.5 space-y-3"
        >
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-bold uppercase text-[var(--crimson-bright)]">
              <Radio className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{lens === "plain" ? mode.plainTag : mode.technicalTag}</span>
            </div>
            <h2 className="font-display text-base font-bold text-[var(--ink)]">
              {lens === "plain" ? mode.plainTitle : mode.technicalTitle}
            </h2>
            <p className="text-sm leading-[1.55] text-[var(--ink-body)]">
              {lens === "plain" ? mode.plainSummary : mode.technicalSummary}
            </p>
          </div>

          <Link
            href={mode.toolHref}
            className="primary-cta inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-1.5 px-4 text-xs font-semibold tracking-[0.06em] uppercase"
          >
            <span>Explore in {mode.toolName}</span>
            <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* 3-Mode Accessible Tablist */}
      <div
        role="tablist"
        aria-label="Choose a threat preview"
        className="grid grid-cols-3 divide-x divide-[var(--border)] border-t border-[var(--border)] bg-[var(--bg-recessed)]"
      >
        {THREAT_MODES.map((item, idx) => {
          const active = idx === activeIdx;
          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              id={`hero-tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              onClick={() => {
                setAnimateMotion(false);
                setActiveIdx(idx);
              }}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              className={`relative min-h-[56px] px-2.5 sm:px-3 py-2.5 text-left transition-colors cursor-pointer ${
                active
                  ? "bg-[var(--card)] text-[var(--ink)]"
                  : "text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)]"
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[3px] bg-[var(--crimson)]"
                />
              )}
              <div className="font-mono text-[10.5px] sm:text-[11px] font-bold uppercase text-[var(--crimson-bright)]">
                <span className="hidden sm:inline">{item.index} · </span>
                {item.toolName}
              </div>
              <div className="mt-0.5 font-display text-xs font-bold leading-tight">
                {lens === "plain" ? item.plainTabLabel : item.technicalTabLabel}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
