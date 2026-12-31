"use client";

import React from "react";
import type { VendorRiskAxes } from "@/lib/shadowvet";

interface ShadowvetRiskRadarProps {
  codename: string;
  vendorName: string;
  baselineAxes: VendorRiskAxes;
  currentAxes: VendorRiskAxes;
  activeScore: number;
  hasMitigation: boolean;
}

const AXES: {
  key: keyof VendorRiskAxes;
  label: string;
  angleDeg: number;
  labelAnchor: "middle" | "start" | "end";
  dx: number;
  dy: number;
}[] = [
  {
    key: "oauthScope",
    label: "OAuth Scope",
    angleDeg: -90,
    labelAnchor: "middle",
    dx: 0,
    dy: -16,
  },
  {
    key: "zdrPolicy",
    label: "ZDR & Training",
    angleDeg: -18,
    labelAnchor: "start",
    dx: 12,
    dy: -2,
  },
  {
    key: "agentAutonomy",
    label: "Agent Autonomy",
    angleDeg: 54,
    labelAnchor: "start",
    dx: 10,
    dy: 14,
  },
  {
    key: "subProcessors",
    label: "Sub-Processors",
    angleDeg: 126,
    labelAnchor: "end",
    dx: -10,
    dy: 14,
  },
  {
    key: "compliance",
    label: "Compliance",
    angleDeg: 198,
    labelAnchor: "end",
    dx: -12,
    dy: -2,
  },
];

const CX = 210;
const CY = 152;
const MAX_R = 96;

function polarPoint(angleDeg: number, radius: number): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: CX + Math.cos(rad) * radius,
    y: CY + Math.sin(rad) * radius,
  };
}

function buildPolygonPoints(axes: VendorRiskAxes): string {
  return AXES.map((axis) => {
    const val = Math.max(8, Math.min(100, axes[axis.key]));
    const pt = polarPoint(axis.angleDeg, (val / 100) * MAX_R);
    return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
  }).join(" ");
}

function buildRingPoints(fraction: number): string {
  return AXES.map((axis) => {
    const pt = polarPoint(axis.angleDeg, MAX_R * fraction);
    return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
  }).join(" ");
}

export function ShadowvetRiskRadar({
  codename,
  vendorName,
  baselineAxes,
  currentAxes,
  activeScore,
  hasMitigation,
}: ShadowvetRiskRadarProps) {
  const isCritical = activeScore >= 70;
  const isWarning = activeScore >= 35 && activeScore < 70;

  const strokeColor = isCritical
    ? "#EF233C"
    : isWarning
      ? "#F59E0B"
      : "#10B981";

  const brightText = isCritical
    ? "#FF6B7D"
    : isWarning
      ? "#FBBF24"
      : "#34D399";

  const fillColor = isCritical
    ? "rgba(239, 35, 60, 0.24)"
    : isWarning
      ? "rgba(245, 158, 11, 0.22)"
      : "rgba(16, 185, 129, 0.22)";

  const baselinePoints = buildPolygonPoints(baselineAxes);
  const currentPoints = buildPolygonPoints(currentAxes);

  return (
    <div className="group/radar relative rounded-[2px] border border-[var(--border-strong)] hover:border-[var(--crimson)]/55 bg-[#090B10] tactical-dots p-4 sm:p-5 flex flex-col justify-between gap-3 overflow-hidden transition-colors duration-300">
      {/* Subtle Top Specular Line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px"
        style={{
          background: `linear-gradient(90deg, transparent, ${strokeColor}, transparent)`,
        }}
      />

      {/* Top Telemetry Header */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-2.5 font-mono text-[10.5px] font-semibold tracking-[0.1em] uppercase">
        <span className="inline-flex items-center gap-2 text-[var(--ink)]">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span
              className="signal-ripple absolute inline-flex h-full w-full rounded-full"
              style={{ backgroundColor: strokeColor }}
            />
            <span
              className="relative inline-flex h-2 w-2 rounded-full"
              style={{ backgroundColor: strokeColor }}
            />
          </span>
          <span>5-AXIS EXPOSURE RADAR</span>
        </span>
        <span className="text-[var(--muted)]">{codename}</span>
      </div>

      {/* Luminous Sweeping Radar SVG */}
      <svg
        viewBox="0 0 420 296"
        className="w-full h-auto max-h-[275px] overflow-visible"
        role="img"
        aria-label={`5-axis risk exposure radar for ${vendorName} with overall score ${activeScore} out of 100`}
      >
        <defs>
          <radialGradient id="svRadarGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.22" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="svSweep" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.32" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
          </linearGradient>
        </defs>

        <circle cx={CX} cy={CY} r={MAX_R + 14} fill="url(#svRadarGlow)" className="halo-breathe" style={{ transformOrigin: `${CX}px ${CY}px` }} />

        {/* Subtle Counter-Rotating Tactical Targeting Ring */}
        <circle
          cx={CX}
          cy={CY}
          r={MAX_R + 6}
          fill="none"
          stroke={strokeColor}
          strokeOpacity="0.28"
          strokeWidth="1"
          strokeDasharray="8 12 2 12"
          className="radar-ring-orbit"
        />

        {/* Concentric Pentagon Web */}
        {[0.25, 0.5, 0.75, 1].map((ring) => (
          <polygon
            key={ring}
            points={buildRingPoints(ring)}
            fill="none"
            stroke="rgba(255, 255, 255, 0.11)"
            strokeWidth={ring === 1 ? 1.2 : 0.8}
            strokeDasharray={ring === 0.5 ? "3 3" : undefined}
          />
        ))}

        {/* Spoke Lines */}
        {AXES.map((axis) => {
          const end = polarPoint(axis.angleDeg, MAX_R);
          return (
            <line
              key={axis.key}
              x1={CX}
              y1={CY}
              x2={end.x}
              y2={end.y}
              stroke="rgba(255, 255, 255, 0.12)"
              strokeWidth="0.9"
            />
          );
        })}

        {/* Rotating Sweeping Radar Beam */}
        <g className="radar-sweep">
          <path
            d={`M ${CX} ${CY} L ${CX} ${CY - MAX_R} A ${MAX_R} ${MAX_R} 0 0 1 ${CX + MAX_R * 0.72} ${CY - MAX_R * 0.69} Z`}
            fill="url(#svSweep)"
          />
          <line
            x1={CX}
            y1={CY}
            x2={CX}
            y2={CY - MAX_R}
            stroke={strokeColor}
            strokeWidth="1.4"
            strokeOpacity="0.85"
          />
        </g>

        {/* Baseline Ghost Polygon */}
        {hasMitigation && (
          <polygon
            points={baselinePoints}
            fill="rgba(239, 35, 60, 0.08)"
            stroke="rgba(239, 35, 60, 0.55)"
            strokeWidth="1.4"
            strokeDasharray="4 3"
          />
        )}

        {/* Active Animated Exposure Polygon */}
        <polygon
          points={currentPoints}
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth="2.4"
          strokeLinejoin="round"
          className="transition-all duration-500 ease-out"
        />

        {/* Vertex Beacons & Crisp Labels */}
        {AXES.map((axis) => {
          const val = Math.max(8, Math.min(100, currentAxes[axis.key]));
          const pt = polarPoint(axis.angleDeg, (val / 100) * MAX_R);
          const labelPt = polarPoint(axis.angleDeg, MAX_R + 8);
          return (
            <g key={axis.key}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r="4.2"
                fill="#090B10"
                stroke={strokeColor}
                strokeWidth="2.2"
                className="transition-all duration-500 ease-out"
              />
              <text
                x={labelPt.x + axis.dx}
                y={labelPt.y + axis.dy}
                textAnchor={axis.labelAnchor}
                className="fill-[#F8FAFC] font-mono text-[10px] font-bold uppercase tracking-[0.06em]"
              >
                {axis.label}
              </text>
              <text
                x={labelPt.x + axis.dx}
                y={labelPt.y + axis.dy + 13}
                textAnchor={axis.labelAnchor}
                fill={brightText}
                className="font-mono text-[10px] font-bold"
              >
                {currentAxes[axis.key]}/100
              </text>
            </g>
          );
        })}

        <circle cx={CX} cy={CY} r="2.5" fill={strokeColor} opacity="0.85" />
      </svg>

      {/* Bottom Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-2.5 font-mono text-[10px] tracking-[0.07em] uppercase text-[var(--muted)]">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="inline-block h-2 w-3 rounded-[1px]"
            style={{ backgroundColor: strokeColor }}
            aria-hidden="true"
          />
          <span>{hasMitigation ? "Simulated Residual" : "Active Exposure"}</span>
        </span>
        {hasMitigation ? (
          <span className="inline-flex items-center gap-1.5 text-[#FF6B7D]">
            <span
              className="inline-block h-0 w-3.5 border-t border-dashed border-[#FF6B7D]"
              aria-hidden="true"
            />
            <span>Baseline Pre-Guardrail</span>
          </span>
        ) : (
          <span>CHECK GUARDRAILS TO SIMULATE ↓</span>
        )}
      </div>
    </div>
  );
}
