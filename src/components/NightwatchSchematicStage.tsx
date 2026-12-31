"use client";

import React from "react";
import {
  ArrowDown,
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
      return "SAFE";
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
      border: "border-[var(--contained-border)]",
      bg: "bg-[var(--contained-soft)]/50",
      badgeText: "text-[var(--contained-ink)]",
      iconBg: "bg-[var(--contained-soft)] text-[var(--contained-ink)]",
    };
  }
  if (state === "critical" || state === "compromised") {
    return {
      border: "border-[var(--crimson-border)]",
      bg: isActive ? "bg-[var(--crimson-soft)]" : "bg-[var(--crimson-soft)]/50",
      badgeText: "text-[var(--crimson-bright)]",
      iconBg: "bg-[var(--crimson-soft)] text-[var(--crimson-bright)]",
    };
  }
  if (state === "active-secure") {
    return {
      border: "border-[var(--slate-border)]",
      bg: "bg-[var(--slate-soft)]/50",
      badgeText: "text-[var(--slate-ink)]",
      iconBg: "bg-[var(--slate-soft)] text-[var(--slate-ink)]",
    };
  }
  return {
    border: "border-[var(--border-strong)]",
    bg: "bg-[var(--card)]",
    badgeText: "text-[var(--muted)]",
    iconBg: "bg-[var(--surface)] text-[var(--slate-ink)]",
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
      className="relative flex items-center justify-center py-2.5 md:py-0 md:px-1 min-h-[44px] md:min-h-[80px]"
      aria-hidden="true"
    >
      {/* Desktop Horizontal Conduit SVG */}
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
              ? "var(--contained)"
              : isAttack || isResidual
                ? "var(--crimson)"
                : "var(--border-strong)"
          }
          strokeOpacity={isSevered || isAttack || isResidual ? "0.45" : "0.8"}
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
              stroke="var(--crimson)"
              strokeWidth={isAttack ? "3" : "2"}
              strokeOpacity={isAttack ? "1" : "0.6"}
              className={isAttack ? "attack-flow-dash" : undefined}
            />
            <polygon
              points="136,26 124,20 124,32"
              fill="var(--crimson)"
              opacity={isAttack ? "1" : "0.65"}
            />
            {isAttack && (
              <circle
                r="4"
                fill="var(--card)"
                stroke="var(--crimson)"
                strokeWidth="2"
              >
                <animateMotion
                  key={`orb1-${edgeKey}`}
                  dur="1.4s"
                  repeatCount="indefinite"
                  path="M 4 26 L 128 26"
                />
              </circle>
            )}
          </>
        )}

        {state === "idle" && (
          <polygon
            points="134,26 124,21 124,31"
            fill="var(--border-strong)"
          />
        )}

        {isSevered && (
          <g>
            <rect
              x="65"
              y="10"
              width="10"
              height="32"
              rx="1.5"
              fill="var(--contained)"
            />
          </g>
        )}
      </svg>

      {/* Mobile Vertical Flow Connector */}
      <div className="md:hidden flex items-center gap-2">
        <ArrowDown
          className={`h-4 w-4 ${
            isSevered
              ? "text-[var(--contained-ink)]"
              : isAttack || isResidual
                ? "text-[var(--crimson-bright)]"
                : "text-[var(--muted)]"
          }`}
        />
        {(isAttack || isSevered) && (
          <span
            className={`inline-flex items-center gap-1 rounded-[2px] px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase ${
              isSevered
                ? "bg-[var(--contained)] text-white"
                : "bg-[var(--crimson)] text-white"
            }`}
          >
            {isSevered ? (
              <>
                <Lock className="h-3 w-3" />
                <span>Blocked</span>
              </>
            ) : (
              <span>{phaseLabel}</span>
            )}
          </span>
        )}
      </div>

      {/* Desktop Phase Pill */}
      {(isAttack || isSevered) && (
        <span
          className={`hidden md:inline-flex absolute -top-0.5 items-center gap-1 rounded-[2px] px-2 py-0.5 font-mono text-[10.5px] font-bold uppercase ${
            isSevered
              ? "bg-[var(--contained)] text-white"
              : "bg-[var(--crimson)] text-white"
          }`}
        >
          {isSevered ? (
            <>
              <Lock className="h-2.5 w-2.5" />
              <span>Blocked</span>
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
    ? "border-[var(--contained-border)] bg-[var(--contained-soft)] text-[var(--contained-ink)]"
    : isAlert
      ? "border-[var(--crimson-border)] bg-[var(--crimson-soft)] text-[var(--crimson-bright)]"
      : "border-[var(--slate-border)] bg-[var(--slate-soft)] text-[var(--slate-ink)]";

  return (
    <div className="relative rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg-recessed)] tactical-grid px-4 sm:px-6 py-4 sm:py-6 overflow-hidden">
      {/* Top Status Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--border)] font-mono text-xs uppercase">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-[var(--ink)]">{step.time}</span>
          <span className="text-[var(--border-strong)]" aria-hidden="true">
            /
          </span>
          <span className="font-semibold text-[var(--muted)]">{step.phase}</span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-[2px] border px-2 py-0.5 text-xs font-bold ${statusPillClass}`}
          >
            {isLocked ? (
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            ) : isAlert ? (
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Radio className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{step.status}</span>
          </span>
        </div>

        <div className="hidden sm:flex items-center gap-3 text-xs text-[var(--muted)]">
          <span>{campaign.framework}</span>
        </div>
      </div>

      {/* 3-Node Attack-Chain Flow */}
      <div className="relative z-10 py-4 sm:py-6 grid grid-cols-1 md:grid-cols-[1fr_minmax(84px,120px)_1fr_minmax(84px,120px)_1fr] items-center gap-1">
        {campaign.nodes.map((node, idx) => {
          const nState = topology.nodeStates[idx];
          const isActive = idx === topology.activeNodeIndex;
          const styles = getNodeCardStyles(nState, isActive);
          const statusCopy = getNodeStatusCopy(nState);

          return (
            <React.Fragment key={node.id}>
              <button
                type="button"
                onClick={() => onSelectNode?.(idx)}
                aria-label={`${node.label}, status ${statusCopy}. Jump to this step.`}
                className={`group min-h-[92px] text-left rounded-[2px] border-2 p-4 transition-colors cursor-pointer ${styles.border} ${styles.bg}`}
              >
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-[2px] ${styles.iconBg}`}
                  >
                    <NodeIcon
                      id={node.id}
                      type={node.type}
                      className="h-4 w-4"
                    />
                  </span>
                  <span
                    className={`font-mono text-xs font-bold uppercase ${styles.badgeText}`}
                  >
                    0{idx + 1} · {statusCopy}
                  </span>
                </div>

                <div className="font-display font-bold text-base sm:text-lg leading-snug text-[var(--ink)]">
                  {node.label}
                </div>

                <div className="mt-1 font-mono text-xs text-[var(--muted)]">
                  {node.type === "identity" || node.type === "entry"
                    ? "Starting Point"
                    : node.type === "bridge"
                      ? "Middle Pivot"
                      : "Target Data"}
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
