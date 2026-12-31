"use client";

import React from "react";
import type { VendorRiskAxes } from "@/lib/shadowvet";
import { usePortfolio } from "./PortfolioContext";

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
  plainLabel: string;
  technicalLabel: string;
  angleDeg: number;
  labelAnchor: "middle" | "start" | "end";
  dx: number;
  dy: number;
}[] = [
  {
    key: "oauthScope",
    plainLabel: "Account Access",
    technicalLabel: "OAuth Scope",
    angleDeg: -90,
    labelAnchor: "middle",
    dx: 0,
    dy: -16,
  },
  {
    key: "zdrPolicy",
    plainLabel: "Data Training",
    technicalLabel: "ZDR & Training",
    angleDeg: -18,
    labelAnchor: "start",
    dx: 10,
    dy: -2,
  },
  {
    key: "agentAutonomy",
    plainLabel: "AI Autonomy",
    technicalLabel: "Agent Autonomy",
    angleDeg: 54,
    labelAnchor: "start",
    dx: 10,
    dy: 14,
  },
  {
    key: "subProcessors",
    plainLabel: "3rd Parties",
    technicalLabel: "Sub-Processors",
    angleDeg: 126,
    labelAnchor: "end",
    dx: -10,
    dy: 14,
  },
  {
    key: "compliance",
    plainLabel: "Audits & Trust",
    technicalLabel: "Compliance",
    angleDeg: 198,
    labelAnchor: "end",
    dx: -10,
    dy: -2,
  },
];

const CX = 225;
const CY = 154;
const MAX_R = 92;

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
  const { lens, theme } = usePortfolio();
  const isLight = theme === "light";
  const isCritical = activeScore >= 70;
  const isWarning = activeScore >= 35 && activeScore < 70;

  const strokeColor = isCritical
    ? isLight
      ? "#C4102C"
      : "#FF7588"
    : isWarning
      ? isLight
        ? "#B45309"
        : "#FCD34D"
      : isLight
        ? "#047857"
        : "#34D399";

  const fillColor = isCritical
    ? isLight
      ? "rgba(196, 16, 44, 0.16)"
      : "rgba(255, 117, 136, 0.22)"
    : isWarning
      ? isLight
        ? "rgba(180, 83, 9, 0.16)"
        : "rgba(252, 211, 77, 0.2)"
      : isLight
        ? "rgba(4, 120, 87, 0.16)"
        : "rgba(52, 211, 153, 0.2)";

  const gridStroke = isLight ? "rgba(15, 23, 42, 0.18)" : "rgba(255, 255, 255, 0.16)";
  const textFill = isLight ? "#0F172A" : "#F8FAFC";
  const vertexBg = isLight ? "#FFFFFF" : "#090B10";

  const baselinePoints = buildPolygonPoints(baselineAxes);
  const currentPoints = buildPolygonPoints(currentAxes);

  return (
    <div className="relative rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg-recessed)] p-4 sm:p-5 flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-2.5 font-mono text-xs font-bold uppercase">
        <span className="text-[var(--ink)]">5-Area Risk Breakdown</span>
        <span className="text-[var(--muted)]">{codename}</span>
      </div>

      {/* Smartphone-Native High-Legibility Risk Bars (< sm) — Eliminates tiny 8px SVG text on phones */}
      <div className="sm:hidden space-y-3">
        {AXES.map((axis) => {
          const val = currentAxes[axis.key];
          const base = baselineAxes[axis.key];
          const label = lens === "plain" ? axis.plainLabel : axis.technicalLabel;
          return (
            <div key={axis.key} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--ink)]">{label}</span>
                <span
                  className="font-mono font-bold"
                  style={{ color: strokeColor }}
                >
                  {val}/100
                  {hasMitigation && base !== val && (
                    <span className="ml-1.5 text-[var(--muted)] line-through font-normal">
                      {base}
                    </span>
                  )}
                </span>
              </div>
              <div className="relative h-2.5 w-full rounded-full bg-[var(--surface)] overflow-hidden">
                {hasMitigation && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 opacity-25"
                    style={{
                      width: `${base}%`,
                      backgroundColor: "var(--crimson)",
                    }}
                  />
                )}
                <div
                  className="relative h-full rounded-full transition-all duration-400"
                  style={{
                    width: `${val}%`,
                    backgroundColor: strokeColor,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Tablet & Desktop 5-Axis Radar Chart (sm+) */}
      <div className="hidden sm:block">
        <svg
          viewBox="0 0 450 304"
          className="w-full h-auto max-h-[280px]"
          role="img"
          aria-label={`5-area risk radar for ${vendorName}, overall score ${activeScore} out of 100`}
        >
          {[0.25, 0.5, 0.75, 1].map((ring) => (
            <polygon
              key={ring}
              points={buildRingPoints(ring)}
              fill="none"
              stroke={gridStroke}
              strokeWidth={ring === 1 ? 1.2 : 0.9}
              strokeDasharray={ring === 0.5 ? "3 3" : undefined}
            />
          ))}

          {AXES.map((axis) => {
            const end = polarPoint(axis.angleDeg, MAX_R);
            return (
              <line
                key={axis.key}
                x1={CX}
                y1={CY}
                x2={end.x}
                y2={end.y}
                stroke={gridStroke}
                strokeWidth="0.9"
              />
            );
          })}

          {hasMitigation && (
            <polygon
              points={baselinePoints}
              fill="rgba(200, 16, 46, 0.08)"
              stroke="var(--crimson-bright)"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
          )}

          <polygon
            points={currentPoints}
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth="2.4"
            strokeLinejoin="round"
            className="transition-all duration-500 ease-out"
          />

          {AXES.map((axis) => {
            const val = Math.max(8, Math.min(100, currentAxes[axis.key]));
            const pt = polarPoint(axis.angleDeg, (val / 100) * MAX_R);
            const labelPt = polarPoint(axis.angleDeg, MAX_R + 8);
            const label =
              lens === "plain" ? axis.plainLabel : axis.technicalLabel;
            return (
              <g key={axis.key}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="4.5"
                  fill={vertexBg}
                  stroke={strokeColor}
                  strokeWidth="2.4"
                />
                <text
                  x={labelPt.x + axis.dx}
                  y={labelPt.y + axis.dy}
                  textAnchor={axis.labelAnchor}
                  fill={textFill}
                  className="font-mono text-[11px] font-bold uppercase"
                >
                  {label}
                </text>
                <text
                  x={labelPt.x + axis.dx}
                  y={labelPt.y + axis.dy + 14}
                  textAnchor={axis.labelAnchor}
                  fill={strokeColor}
                  className="font-mono text-[11px] font-bold"
                >
                  {currentAxes[axis.key]}/100
                </text>
              </g>
            );
          })}
        </svg>

        {/* Accessible screen-reader data table alternative for the SVG radar */}
        <dl className="sr-only">
          {AXES.map((axis) => (
            <div key={axis.key}>
              <dt>{lens === "plain" ? axis.plainLabel : axis.technicalLabel}</dt>
              <dd>{currentAxes[axis.key]} out of 100</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Bottom Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-2.5 font-mono text-xs text-[var(--muted)]">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="inline-block h-2.5 w-3 rounded-[1px]"
            style={{ backgroundColor: strokeColor }}
            aria-hidden="true"
          />
          <span>{hasMitigation ? "After Guardrails" : "Current Exposure"}</span>
        </span>
        {hasMitigation ? (
          <span className="text-[var(--crimson-bright)] font-semibold">
            Dashed: Pre-Guardrail
          </span>
        ) : (
          <span>Toggle guardrails below to test fixes</span>
        )}
      </div>
    </div>
  );
}
