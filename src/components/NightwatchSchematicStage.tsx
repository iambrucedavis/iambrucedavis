"use client";

import React from "react";
import {
  Cpu,
  Database,
  FileWarning,
  Headset,
  KeyRound,
  Lock,
  Radio,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import {
  deriveStageTopology,
  type EdgeVisualState,
  type NodeVisualState,
  type PulseCampaign,
} from "@/lib/pulse";

interface NightwatchSchematicStageProps {
  campaign: PulseCampaign;
  stepIndex: number;
  onSelectNode?: (nodeIndex: number) => void;
}

function NodeIcon({
  id,
  type,
  className,
}: {
  id: string;
  type: string;
  className?: string;
}) {
  if (id === "user" || type === "identity") {
    return <KeyRound className={className} aria-hidden="true" />;
  }
  if (id === "doc") {
    return <FileWarning className={className} aria-hidden="true" />;
  }
  if (id === "helpdesk") {
    return <Headset className={className} aria-hidden="true" />;
  }
  if (type === "target" || id === "vault" || id === "cloud" || id === "mcp") {
    return <Database className={className} aria-hidden="true" />;
  }
  return <Cpu className={className} aria-hidden="true" />;
}

function getNodeStatusCopy(state: NodeVisualState): string {
  switch (state) {
    case "critical":
      return "CRITICAL";
    case "compromised":
      return "COMPROMISED";
    case "locked":
      return "CONTAINED";
    case "active-secure":
      return "MONITORED";
    default:
      return "BASELINE";
  }
}

function getNodeCardStyles(state: NodeVisualState, isActive: boolean): {
  border: string;
  bg: string;
  badgeText: string;
  iconBg: string;
} {
  if (state === "locked") {
    return {
      border: "border-[var(--contained)]",
      bg: "bg-[#0D1615] shadow-[0_0_32px_-8px_rgba(16,185,129,0.55)]",
      badgeText: "text-[#34D399]",
      iconBg: "bg-[var(--contained-soft)] text-[#34D399]",
    };
  }
  if (state === "critical" || state === "compromised") {
    return {
      border: "border-[var(--crimson)]",
      bg: isActive
        ? "bg-[#180E14] shadow-[0_0_36px_-8px_rgba(239,35,60,0.62)]"
        : "bg-[#140E13]",
      badgeText: "text-[#FF6B7D]",
      iconBg: "bg-[var(--crimson-soft)] text-[#FF6B7D]",
    };
  }
  if (state === "active-secure") {
    return {
      border: "border-[var(--slate)]",
      bg: "bg-[#0F1522] shadow-[0_0_28px_-8px_rgba(96,165,250,0.45)]",
      badgeText: "text-[var(--slate)]",
      iconBg: "bg-[var(--slate-soft)] text-[var(--slate)]",
    };
  }
  return {
    border: "border-[var(--border-strong)]",
    bg: "bg-[#11141C]",
    badgeText: "text-[var(--muted)]",
    iconBg: "bg-[#181C28] text-[var(--slate)]",
  };
}

function ConduitConnector({
  state,
  phaseLabel,
  edgeKey,
}: {
  state: EdgeVisualState;
  phaseLabel: string;
  edgeKey: string;
}) {
  const isAttack = state === "attack";
  const isResidual = state === "residual";
  const isSevered = state === "severed";

  return (
    <div
      className="relative flex items-center justify-center py-2 md:py-0 md:px-1 min-h-[42px] md:min-h-[86px]"
      aria-hidden="true"
    >
      {/* Desktop Horizontal Kinetic Conduit SVG */}
      <svg
        viewBox="0 0 140 52"
        className="hidden md:block w-full h-[52px] overflow-visible"
      >
        <line
          x1="4"
          y1="26"
          x2="136"
          y2="26"
          stroke={
            isSevered
              ? "rgba(16, 185, 129, 0.32)"
              : isAttack || isResidual
                ? "rgba(239, 35, 60, 0.28)"
                : "rgba(96, 165, 250, 0.28)"
          }
          strokeWidth="2"
          strokeDasharray={isSevered ? "4 4" : undefined}
        />

        {(isAttack || isResidual) && (
          <>
            <line
              x1="4"
              y1="26"
              x2="128"
              y2="26"
              stroke="#EF233C"
              strokeWidth={isAttack ? "3.2" : "2"}
              strokeOpacity={isAttack ? "1" : "0.55"}
              className={isAttack ? "attack-flow-dash" : undefined}
            />
            <polygon
              points="136,26 124,20 124,32"
              fill="#EF233C"
              opacity={isAttack ? "1" : "0.6"}
            />
            {/* Kinetic Traveling Threat Packet Orbs */}
            {isAttack && (
              <>
                <circle r="4" fill="#FFFFFF" stroke="#EF233C" strokeWidth="2">
                  <animateMotion
                    key={`orb1-${edgeKey}`}
                    dur="1.15s"
                    repeatCount="indefinite"
                    path="M 4 26 L 128 26"
                  />
                </circle>
                <circle r="2.8" fill="#FF6B7D">
                  <animateMotion
                    key={`orb2-${edgeKey}`}
                    dur="1.15s"
                    begin="0.58s"
                    repeatCount="indefinite"
                    path="M 4 26 L 128 26"
                  />
                </circle>
              </>
            )}
          </>
        )}

        {state === "idle" && (
          <>
            <polygon points="134,26 124,21 124,31" fill="#60A5FA" opacity="0.55" />
            <circle r="2.4" fill="#60A5FA" opacity="0.75">
              <animateMotion
                key={`idle-${edgeKey}`}
                dur="2.8s"
                repeatCount="indefinite"
                path="M 4 26 L 126 26"
              />
            </circle>
          </>
        )}

        {isSevered && (
          <g>
            <line
              x1="4"
              y1="26"
              x2="58"
              y2="26"
              stroke="#EF233C"
              strokeWidth="2"
              strokeOpacity="0.35"
            />
            <rect
              x="65"
              y="8"
              width="10"
              height="36"
              rx="1.5"
              fill="#10B981"
            />
            <line
              x1="70"
              y1="4"
              x2="70"
              y2="48"
              stroke="#34D399"
              strokeWidth="1.5"
              strokeOpacity="0.65"
            />
          </g>
        )}
      </svg>

      {/* Mobile Vertical Line */}
      <div
        className={`md:hidden h-8 w-0.5 ${
          isSevered
            ? "bg-[var(--contained)]"
            : isAttack || isResidual
              ? "bg-[var(--crimson)]"
              : "bg-[var(--border-strong)]"
        }`}
      />

      {(isAttack || isSevered) && (
        <span
          className={`absolute md:-top-0.5 inline-flex items-center gap-1 rounded-[2px] px-2 py-0.5 font-mono text-[9.5px] font-bold tracking-[0.09em] uppercase ${
            isSevered
              ? "border border-[var(--contained)]/55 bg-[#091815] text-[#34D399]"
              : "bg-[var(--crimson)] text-white shadow-[0_0_16px_rgba(239,35,60,0.7)]"
          }`}
        >
          {isSevered ? (
            <>
              <Lock className="h-2.5 w-2.5" />
              <span>SEVERED</span>
            </>
          ) : (
            <span>{phaseLabel} →</span>
          )}
        </span>
      )}
    </div>
  );
}

export function NightwatchSchematicStage({
  campaign,
  stepIndex,
  onSelectNode,
}: NightwatchSchematicStageProps) {
  const step = campaign.timeline[stepIndex] ?? campaign.timeline[0];
  const topology = deriveStageTopology(campaign, stepIndex);

  const isAlert = step.status === "COMPROMISED" || step.status === "CRITICAL";
  const isLocked = step.status === "LOCKED DOWN";

  const statusPillClass = isLocked
    ? "border-[var(--contained)]/60 bg-[var(--contained-soft)] text-[#34D399]"
    : isAlert
      ? "border-[var(--crimson)]/65 bg-[var(--crimson-soft)] text-[#FF6B7D]"
      : "border-[var(--slate)]/55 bg-[var(--slate-soft)] text-[var(--slate)]";

  const ambientHalo = isLocked
    ? "radial-gradient(ellipse 60% 60% at 75% 50%, rgba(16,185,129,0.16), transparent 72%)"
    : isAlert
      ? "radial-gradient(ellipse 64% 64% at 50% 50%, rgba(239,35,60,0.18), transparent 72%)"
      : "radial-gradient(ellipse 60% 60% at 50% 50%, rgba(96,165,250,0.12), transparent 72%)";

  return (
    <div className="relative rounded-[2px] border border-[var(--border-strong)] bg-[#090B10] tactical-grid px-4 sm:px-7 py-5 sm:py-6 overflow-hidden">
      {/* Dynamic Ambient Threat Halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-500"
        style={{ background: ambientHalo }}
      />

      {/* Luminous Signal-Red Corner Registration Marks */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2 border-[var(--crimson)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 h-3 w-3 border-t-2 border-r-2 border-[var(--crimson)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-3 w-3 border-b-2 border-l-2 border-[var(--crimson)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 h-3 w-3 border-b-2 border-r-2 border-[var(--crimson)]"
      />

      {/* Top Telemetry Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--border)] font-mono text-[10.5px] tracking-[0.1em] uppercase">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5">
            <span
              className={`h-2 w-2 rounded-full ${
                isLocked
                  ? "bg-[var(--contained)]"
                  : isAlert
                    ? "bg-[var(--crimson)] pulse-beacon"
                    : "bg-[var(--slate)]"
              }`}
              aria-hidden="true"
            />
            <span className="font-bold text-[var(--ink)]">{step.time}</span>
          </span>
          <span className="text-[var(--border-strong)]" aria-hidden="true">
            /
          </span>
          <span className="font-semibold text-[var(--muted)]">{step.phase}</span>
          <span
            className={`inline-flex items-center gap-1 rounded-[2px] border px-2 py-0.5 text-[10px] font-bold tracking-[0.09em] ${statusPillClass}`}
          >
            {isLocked ? (
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
            ) : isAlert ? (
              <ShieldAlert className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Radio className="h-3 w-3" aria-hidden="true" />
            )}
            <span>{step.status}</span>
          </span>
        </div>

        <div className="hidden sm:flex items-center gap-3 text-[10.5px] text-[var(--muted)]">
          <span>{campaign.framework}</span>
          {step.attackEdge && (
            <span
              className={`font-bold ${
                isLocked ? "text-[#34D399]" : "text-[#FF6B7D]"
              }`}
            >
              VECTOR: {step.attackEdge.toUpperCase()}
            </span>
          )}
        </div>
      </div>

      {/* 3-Node Kinetic Attack-Chain Topology */}
      <div className="relative z-10 py-5 sm:py-7 grid grid-cols-1 md:grid-cols-[1fr_minmax(88px,130px)_1fr_minmax(88px,130px)_1fr] items-center gap-1">
        {campaign.nodes.map((node, idx) => {
          const nState = topology.nodeStates[idx];
          const isActive = idx === topology.activeNodeIndex;
          const styles = getNodeCardStyles(nState, isActive);

          return (
            <React.Fragment key={node.id}>
              <button
                type="button"
                onClick={() => onSelectNode?.(idx)}
                className={`group text-left rounded-[2px] border-[1.5px] p-4 transition-all duration-300 cursor-pointer hover:-translate-y-0.5 ${styles.border} ${styles.bg}`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-[2px] ${styles.iconBg}`}
                  >
                    <NodeIcon id={node.id} type={node.type} className="h-4 w-4" />
                  </span>
                  <span
                    className={`font-mono text-[10px] font-bold tracking-[0.1em] uppercase ${styles.badgeText}`}
                  >
                    0{idx + 1} · {getNodeStatusCopy(nState)}
                  </span>
                </div>

                <div className="font-display font-bold text-base sm:text-lg leading-snug tracking-[-0.015em] text-[var(--ink)]">
                  {node.label}
                </div>

                <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--muted)]">
                  {node.type === "identity" || node.type === "entry"
                    ? "Entry Surface"
                    : node.type === "bridge"
                      ? "Pivot / Control Plane"
                      : "Crown-Jewel Asset"}
                </div>
              </button>

              {idx < 2 && (
                <ConduitConnector
                  edgeKey={`${campaign.id}-${stepIndex}-${idx}`}
                  state={topology.edgeStates[idx]}
                  phaseLabel={step.phase}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
