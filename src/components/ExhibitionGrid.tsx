"use client";

import React, { useRef, useState } from "react";
import { ArrowUpRight, Layers, X } from "lucide-react";
import { EXHIBITION_PROJECTS, type ExhibitionProject } from "@/data/portfolio";
import shadowvetData from "@/data/shadowvet-vendors.json";
import { usePortfolio } from "./PortfolioContext";
import { SignalNoiseSlider } from "./SignalNoiseSlider";
import { TopologyCanvas } from "./TopologyCanvas";

function ProjectEmblem({
  id,
  isXray,
}: {
  id: ExhibitionProject["id"];
  isXray: boolean;
}) {
  const pathAccent = isXray ? "#EAB308" : "#2563EB";
  const alertColor = isXray ? "#EF4444" : "#E11D48";
  const primaryStroke = isXray ? "#EAB308" : "var(--ink)";

  if (id === "glassbox") {
    return (
      <svg
        viewBox="0 0 280 150"
        className="w-full h-full"
        role="img"
        aria-label="GLASSBOX geometric stencil prism emblem"
      >
        {/* Hidden Obsidian X-Ray Sightlines revealed only in Dark Mode */}
        {isXray && (
          <g stroke="#EAB308" strokeOpacity="0.28" strokeWidth="0.9">
            <line x1="20" y1="22" x2="260" y2="22" strokeDasharray="3 4" />
            <line x1="20" y1="140" x2="260" y2="140" strokeDasharray="3 4" />
            <circle cx="140" cy="74" r="52" fill="none" strokeDasharray="4 4" />
            <text
              x="22"
              y="18"
              fill="#EAB308"
              fontFamily="var(--font-mono), monospace"
              fontSize="7.5"
              stroke="none"
            >
              X-RAY // PRISM_CORE
            </text>
          </g>
        )}

        <polygon
          points="140,22 204,58 204,118 140,140 76,118 76,58"
          fill="none"
          stroke={primaryStroke}
          strokeWidth="2.1"
        />
        <polyline
          points="76,58 140,94 204,58"
          fill="none"
          stroke={primaryStroke}
          strokeWidth="1.5"
        />
        <line
          x1="140"
          y1="94"
          x2="140"
          y2="140"
          stroke={primaryStroke}
          strokeWidth="1.5"
        />
        <polygon
          points="140,46 172,72 140,104 108,72"
          fill={alertColor}
          fillOpacity="0.16"
          stroke={alertColor}
          strokeWidth="2"
        />
        <line
          x1="34"
          y1="74"
          x2="108"
          y2="74"
          stroke={alertColor}
          strokeWidth="2"
          strokeDasharray="4 3"
        />
        <line x1="172" y1="62" x2="246" y2="62" stroke={pathAccent} strokeWidth="2.2" />
        <line x1="172" y1="76" x2="246" y2="76" stroke={alertColor} strokeWidth="2" />
        <line
          x1="172"
          y1="90"
          x2="246"
          y2="90"
          stroke="var(--ink)"
          strokeWidth="1.4"
          strokeDasharray="3 3"
        />
        <circle cx="140" cy="74" r="5" fill={alertColor} />
      </svg>
    );
  }

  if (id === "shadowvet") {
    const vendors = shadowvetData.vendors.slice(0, 3);
    return (
      <svg
        viewBox="0 0 280 150"
        className="w-full h-full"
        role="img"
        aria-label="SHADOWVET stencil radar and live vendor risk emblem"
      >
        {isXray && (
          <g>
            <circle
              cx="78"
              cy="76"
              r="54"
              fill="none"
              stroke="#EAB308"
              strokeOpacity="0.35"
              strokeWidth="1"
              strokeDasharray="3 4"
            />
            <text
              x="22"
              y="18"
              fill="#EAB308"
              fontFamily="var(--font-mono), monospace"
              fontSize="7.5"
            >
              SCAN // OSINT_SWEEP
            </text>
          </g>
        )}

        <circle
          cx="78"
          cy="76"
          r="44"
          fill="none"
          stroke={primaryStroke}
          strokeWidth="2"
        />
        <circle
          cx="78"
          cy="76"
          r="26"
          fill="none"
          stroke={pathAccent}
          strokeWidth="1.2"
          strokeDasharray="3 3"
        />
        <line
          x1="34"
          y1="76"
          x2="122"
          y2="76"
          stroke={primaryStroke}
          strokeOpacity="0.35"
          strokeWidth="1"
        />
        <line
          x1="78"
          y1="32"
          x2="78"
          y2="120"
          stroke={primaryStroke}
          strokeOpacity="0.35"
          strokeWidth="1"
        />
        <path
          d="M78 76 L112 49 A44 44 0 0 1 122 76 Z"
          fill={alertColor}
          fillOpacity="0.24"
        />
        <circle cx="100" cy="60" r="4.5" fill={alertColor} />
        <circle cx="62" cy="92" r="3.5" fill={pathAccent} />

        {vendors.map((v, i) => {
          const y = 38 + i * 33;
          const barW = Math.round((v.riskScore / 100) * 108);
          const isBlock = v.verdict === "BLOCK";
          return (
            <g key={v.id}>
              <text
                x="144"
                y={y}
                fill="var(--ink)"
                fontFamily="var(--font-mono), monospace"
                fontSize="8.5"
                fontWeight="700"
              >
                {v.vendorName.split(" ")[0].toUpperCase()}
              </text>
              <text
                x="252"
                y={y}
                textAnchor="end"
                fill={isBlock ? alertColor : pathAccent}
                fontFamily="var(--font-mono), monospace"
                fontSize="8.5"
                fontWeight="700"
              >
                {v.riskScore}
              </text>
              <rect
                x="144"
                y={y + 6}
                width="108"
                height="7"
                fill="var(--surface-recessed)"
              />
              <rect
                x="144"
                y={y + 6}
                width={barW}
                height="7"
                fill={isBlock ? alertColor : pathAccent}
              />
            </g>
          );
        })}
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 280 150"
      className="w-full h-full"
      role="img"
      aria-label="PULSE stencil waveform and timeline emblem"
    >
      {isXray && (
        <g stroke="#EAB308" strokeOpacity="0.25" strokeWidth="0.9">
          <line x1="136" y1="18" x2="136" y2="128" strokeDasharray="3 3" />
          <text
            x="22"
            y="18"
            fill="#EAB308"
            fontFamily="var(--font-mono), monospace"
            fontSize="7.5"
            stroke="none"
          >
            TRACE // KILL_CHAIN
          </text>
        </g>
      )}
      <line
        x1="28"
        y1="82"
        x2="252"
        y2="82"
        stroke={primaryStroke}
        strokeOpacity="0.3"
        strokeWidth="1.2"
        strokeDasharray="4 4"
      />
      <polyline
        points="28,82 78,82 96,74 112,92 128,28 144,120 160,64 176,82 252,82"
        fill="none"
        stroke={alertColor}
        strokeWidth="2.6"
        strokeLinejoin="miter"
      />
      <rect
        x="44"
        y="75"
        width="14"
        height="14"
        fill="var(--card)"
        stroke={pathAccent}
        strokeWidth="2"
      />
      <circle cx="136" cy="82" r="9" fill={alertColor} />
      <rect x="218" y="75" width="14" height="14" fill={pathAccent} />
      <g
        fontFamily="var(--font-mono), monospace"
        fontSize="8.5"
        fontWeight="700"
        fill="var(--muted)"
      >
        <text x="51" y="116" textAnchor="middle">
          T-00
        </text>
        <text x="136" y="138" textAnchor="middle" fill={alertColor}>
          T+04m
        </text>
        <text x="225" y="116" textAnchor="middle" fill={pathAccent}>
          T+18m
        </text>
      </g>
    </svg>
  );
}

function ExhibitionTile({
  project,
  onToggleSandbox,
  sandboxOpen,
}: {
  project: ExhibitionProject;
  onToggleSandbox?: () => void;
  sandboxOpen?: boolean;
}) {
  const { theme, lens, triggerClick } = usePortfolio();
  const isXray = theme === "dark";
  const cardRef = useRef<HTMLElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const el = cardRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    setTilt({
      rx: +(-py * 6).toFixed(2),
      ry: +(px * 7).toFixed(2),
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, active: false });
  };

  return (
    <article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: tilt.active
          ? "transform 90ms ease-out"
          : "transform 360ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className="spatial-card group rounded-[2px] border-[1.5px] border-[var(--tag-border)] shadow-[4px_4px_0_0_var(--frame-shadow)] hover:shadow-[6px_6px_0_0_var(--interactive)] hover:border-[var(--interactive)] flex flex-col justify-between overflow-hidden"
    >
      <div>
        {/* Minimal Gallery Index Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 font-mono text-[10px] font-bold tracking-[0.12em] uppercase">
          <span className="text-[var(--accent)]">{project.index}</span>
          <span className="text-[var(--muted)]">{project.subtitle}</span>
        </div>

        {/* Custom Mode-Shifting Stencil Emblem Stage */}
        <div className="gallery-halftone h-[168px] border-b border-[var(--border)] p-3 flex items-center justify-center">
          <ProjectEmblem id={project.id} isXray={isXray} />
        </div>

        {/* Minimal Title + 1-Line Caption + Tags */}
        <div className="p-5 space-y-3.5">
          <h3 className="font-display font-bold text-2xl tracking-[-0.025em] text-[var(--ink)]">
            {project.name}
          </h3>

          <p
            key={`${project.id}-${lens}`}
            className="lens-animate text-sm leading-snug text-[var(--muted)]"
          >
            {project.caption[lens]}
          </p>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-[2px] border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[10px] font-semibold tracking-[0.08em] uppercase text-[var(--ink)]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="px-5 pb-5 pt-1 flex items-center gap-2">
        {project.external && project.href ? (
          <a
            href={project.href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => triggerClick("tick")}
            className="gallery-control flex-1 inline-flex items-center justify-between gap-2 border-[1.5px] border-[var(--interactive)] bg-[var(--interactive)] px-3.5 py-2 font-mono text-[10px] font-semibold tracking-[0.09em] uppercase text-[var(--interactive-ink)] hover:opacity-90"
          >
            <span>{project.actionLabel}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        ) : (
          <a
            href={project.href ?? "#pulse"}
            onClick={() => triggerClick("tick")}
            className="gallery-control flex-1 inline-flex items-center justify-between gap-2 border-[1.5px] border-[var(--tag-border)] bg-[var(--card)] px-3.5 py-2 font-mono text-[10px] font-semibold tracking-[0.09em] uppercase text-[var(--ink)] hover:border-[var(--interactive)] hover:text-[var(--interactive)]"
          >
            <span>{project.actionLabel}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}

        {project.id === "glassbox" && onToggleSandbox && (
          <button
            type="button"
            onClick={() => {
              triggerClick("drawer");
              onToggleSandbox();
            }}
            aria-expanded={sandboxOpen}
            title="Toggle interactive GLASSBOX Split Inspector"
            className={`gallery-control inline-flex items-center gap-1.5 border-[1.5px] px-3 py-2 font-mono text-[10px] font-semibold tracking-[0.08em] uppercase cursor-pointer ${
              sandboxOpen
                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                : "border-[var(--tag-border)] bg-[var(--card)] text-[var(--ink)] hover:border-[var(--interactive)] hover:text-[var(--interactive)]"
            }`}
          >
            {sandboxOpen ? (
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{sandboxOpen ? "CLOSE" : "DEMO"}</span>
          </button>
        )}
      </div>
    </article>
  );
}

export function ExhibitionGrid() {
  const [sandboxOpen, setSandboxOpen] = useState<boolean>(false);

  return (
    <section
      id="featured"
      aria-labelledby="exhibition-heading"
      className="border-b border-[var(--border)]"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
          <div>
            <div className="font-mono text-xs font-semibold tracking-[0.12em] uppercase text-[var(--accent)] mb-2">
              01 // EXHIBITION
            </div>
            <h2
              id="exhibition-heading"
              className="font-display font-bold text-3xl sm:text-4xl leading-none tracking-[-0.03em] text-[var(--ink)]"
            >
              Interactive Security Tools.
            </h2>
          </div>

          <p className="font-mono text-xs text-[var(--muted)]">
            GLASSBOX · SHADOWVET · PULSE
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {EXHIBITION_PROJECTS.map((project) => (
            <ExhibitionTile
              key={project.id}
              project={project}
              sandboxOpen={project.id === "glassbox" ? sandboxOpen : undefined}
              onToggleSandbox={
                project.id === "glassbox"
                  ? () => setSandboxOpen((prev) => !prev)
                  : undefined
              }
            />
          ))}
        </div>

        {sandboxOpen && (
          <div className="spatial-card mt-8 rounded-[2px] border-[1.5px] border-[var(--tag-border)] p-4 sm:p-6 space-y-4 lens-animate">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
              <span className="font-mono text-xs font-bold tracking-[0.1em] uppercase text-[var(--ink)]">
                GLASSBOX // LIVE INTERACTIVE INSPECTOR
              </span>
              <button
                type="button"
                onClick={() => setSandboxOpen(false)}
                className="gallery-control inline-flex items-center gap-1 border border-[var(--border)] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                <span>CLOSE</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
              <div className="xl:col-span-7">
                <SignalNoiseSlider />
              </div>
              <div className="xl:col-span-5">
                <TopologyCanvas />
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
