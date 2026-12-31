"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Layers, X } from "lucide-react";
import { EXHIBITION_PROJECTS, type ExhibitionProject } from "@/data/portfolio";
import { usePortfolio } from "./PortfolioContext";
import { ProjectTotem3D } from "./ProjectTotem3D";
import { SignalNoiseSlider } from "./SignalNoiseSlider";
import { TopologyCanvas } from "./TopologyCanvas";

function ExhibitionPedestal({
  project,
  onToggleSandbox,
  sandboxOpen,
}: {
  project: ExhibitionProject;
  onToggleSandbox?: () => void;
  sandboxOpen?: boolean;
}) {
  const { lens, triggerClick } = usePortfolio();
  const [hovered, setHovered] = useState(false);

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="pedestal-card group rounded-[2px] flex flex-col justify-between overflow-hidden hover:-translate-y-1.5"
    >
      <div>
        {/* Open Frameless 3D Sculptural Totem Stage (Transparent Canvas, Zero Box Borders) */}
        <div className="pt-4 px-4">
          <ProjectTotem3D id={project.id} hovered={hovered} />
        </div>

        {/* Clean Typographic Pedestal Stack */}
        <div className="px-6 sm:px-7 pt-2 pb-6 space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-mono text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--accent)]">
              {project.index} {"//"} {project.subtitle}
            </span>
          </div>

          <h3 className="font-display font-bold text-2xl sm:text-[1.65rem] tracking-[-0.025em] text-[var(--ink)]">
            {project.name}
          </h3>

          <p
            key={`${project.id}-${lens}`}
            className="lens-animate text-sm leading-[1.6] text-[var(--muted)]"
          >
            {project.caption[lens]}
          </p>

          {/* Clean Inline Slash-Separated Metadata (Zero Boxed Tag Clutter) */}
          <div className="pt-1 font-mono text-[10px] font-medium tracking-[0.1em] uppercase text-[var(--muted)]/85">
            {project.tags.join("  /  ")}
          </div>
        </div>
      </div>

      {/* Minimalist Gallery Action Row */}
      <div className="px-6 sm:px-7 pb-6 pt-1 flex items-center justify-between gap-3">
        {project.external && project.href ? (
          <a
            href={project.href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => triggerClick("tick")}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-[0.09em] uppercase text-[var(--interactive)] hover:opacity-80"
          >
            <span>{project.actionLabel}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        ) : project.href?.startsWith("/") ? (
          <Link
            href={project.href}
            onClick={() => triggerClick("tick")}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-[0.09em] uppercase text-[var(--interactive)] hover:opacity-80"
          >
            <span>{project.actionLabel}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        ) : (
          <a
            href={project.href ?? "#pulse"}
            onClick={() => triggerClick("tick")}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-[0.09em] uppercase text-[var(--ink)] hover:text-[var(--interactive)]"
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
            className={`inline-flex items-center gap-1.5 rounded-[2px] px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.08em] uppercase cursor-pointer ${
              sandboxOpen
                ? "bg-[var(--interactive)] text-[var(--interactive-ink)]"
                : "bg-[var(--surface)] text-[var(--ink)] hover:text-[var(--interactive)]"
            }`}
          >
            {sandboxOpen ? (
              <X className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Layers className="h-3 w-3" aria-hidden="true" />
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
    <section id="featured" aria-labelledby="exhibition-heading">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 py-20 lg:py-28">
        {/* Clean Section Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <div className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--accent)] mb-2.5">
              01 // EXHIBITION
            </div>
            <h2
              id="exhibition-heading"
              className="font-display font-bold text-3xl sm:text-[2.65rem] leading-[1.04] tracking-[-0.03em] text-[var(--ink)]"
            >
              Interactive Security Tools.
            </h2>
          </div>

          <p className="font-mono text-[11px] tracking-[0.1em] uppercase text-[var(--muted)]">
            HOVER TOTEMS TO INSPECT
          </p>
        </div>

        {/* 3-Project Floating 3D Exhibition Pedestals */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          {EXHIBITION_PROJECTS.map((project) => (
            <ExhibitionPedestal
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

        {/* On-Demand Interactive GLASSBOX Sandbox Stage */}
        {sandboxOpen && (
          <div className="pedestal-card mt-10 rounded-[2px] p-5 sm:p-8 space-y-5 lens-animate">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold tracking-[0.1em] uppercase text-[var(--ink)]">
                GLASSBOX // LIVE INTERACTIVE INSPECTOR
              </span>
              <button
                type="button"
                onClick={() => setSandboxOpen(false)}
                className="inline-flex items-center gap-1 rounded-[2px] bg-[var(--surface)] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                <span>CLOSE</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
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
