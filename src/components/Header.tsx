"use client";

import React from "react";
import { ArrowUpRight } from "lucide-react";
import { HERO_CONTENT } from "@/data/portfolio";
import { usePortfolio } from "./PortfolioContext";

export function Header() {
  const { theme, toggleTheme, lens, setLens, openDossier } = usePortfolio();

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg-translucent)] backdrop-blur-md">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* Primary Header Row */}
        <div className="flex h-14 sm:h-16 items-center justify-between gap-2 sm:gap-3">
          {/* Top-Left Geometric Serial-Code Monogram */}
          <a
            href="#top"
            className="group inline-flex items-center gap-1.5 sm:gap-2 font-mono text-[11px] sm:text-[13px] font-bold tracking-[0.06em] sm:tracking-[0.12em] uppercase text-[var(--ink)] shrink-0"
          >
            <span
              className="inline-flex h-4 w-4 sm:h-5 sm:w-5 items-center justify-center border border-[var(--ink)] bg-[var(--accent)] text-[9px] sm:text-[10px] font-bold text-[var(--accent-ink)] shrink-0"
              aria-hidden="true"
            >
              +
            </span>
            <span>{HERO_CONTENT.monogram}</span>
          </a>

          {/* Center Tactile Audience Lens Rocker Switch (Desktop) */}
          <div
            className="hidden lg:flex items-center"
            role="radiogroup"
            aria-label="Audience Lens"
          >
            <div className="tactile-recess inline-flex items-center p-1 border border-[var(--border-strong)]">
              <button
                type="button"
                role="radio"
                aria-checked={lens === "executive"}
                onClick={() => setLens("executive")}
                className={`relative px-3.5 py-1.5 font-mono text-[11px] font-semibold tracking-[0.09em] uppercase cursor-pointer active:translate-y-[1px] ${
                  lens === "executive"
                    ? "bg-[var(--surface-elevated)] text-[var(--ink)] border border-[var(--ink)] tactile-btn"
                    : "text-[var(--muted)] hover:text-[var(--ink)] border border-transparent"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <span
                    className={`h-1.5 w-1.5 ${
                      lens === "executive"
                        ? "bg-[var(--accent)]"
                        : "bg-[var(--border-strong)]"
                    }`}
                    aria-hidden="true"
                  />
                  EXECUTIVE / RECRUITER
                </span>
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={lens === "architect"}
                onClick={() => setLens("architect")}
                className={`relative px-3.5 py-1.5 font-mono text-[11px] font-semibold tracking-[0.09em] uppercase cursor-pointer active:translate-y-[1px] ${
                  lens === "architect"
                    ? "bg-[var(--surface-elevated)] text-[var(--ink)] border border-[var(--ink)] tactile-btn"
                    : "text-[var(--muted)] hover:text-[var(--ink)] border border-transparent"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <span
                    className={`h-1.5 w-1.5 ${
                      lens === "architect"
                        ? "bg-[var(--accent)]"
                        : "bg-[var(--border-strong)]"
                    }`}
                    aria-hidden="true"
                  />
                  SECURITY ARCHITECT
                </span>
              </button>
            </div>
          </div>

          {/* Top-Right Surface Finish Switch (DAYLIGHT / NIGHT SHIFT) + Briefing Dossier */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch surface finish to ${
                theme === "daylight" ? "Night Shift" : "Daylight Bureau"
              }`}
              title="Toggle Surface Finish (Daylight / Night Shift)"
              className="tactile-btn inline-flex items-center gap-1.5 sm:gap-2 border border-[var(--border-strong)] bg-[var(--surface)] px-2 sm:px-3 py-1 sm:py-1.5 font-mono text-[10px] sm:text-[11px] font-semibold tracking-[0.04em] sm:tracking-[0.08em] uppercase text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
            >
              <span
                className="hidden sm:inline-flex relative h-2.5 w-5 items-center border border-[var(--border-strong)] bg-[var(--surface-recessed)] p-[1px]"
                aria-hidden="true"
              >
                <span
                  className={`h-1.5 w-2 transition-transform ${
                    theme === "daylight"
                      ? "translate-x-0 bg-[var(--accent)]"
                      : "translate-x-2 bg-[var(--accent)]"
                  }`}
                />
              </span>
              <span
                className="sm:hidden h-1.5 w-1.5 bg-[var(--accent)] shrink-0"
                aria-hidden="true"
              />
              <span className="hidden sm:inline">
                {theme === "daylight" ? "DAYLIGHT" : "NIGHT SHIFT"}
              </span>
              <span className="sm:hidden">
                {theme === "daylight" ? "DAYLIGHT" : "NIGHT"}
              </span>
            </button>

            <button
              type="button"
              onClick={openDossier}
              className="tactile-btn inline-flex items-center gap-1 sm:gap-1.5 border border-[var(--ink)] bg-[var(--ink)] px-2 sm:px-3.5 py-1 sm:py-1.5 font-mono text-[10px] sm:text-[11px] font-semibold tracking-[0.04em] sm:tracking-[0.08em] uppercase text-[var(--bg)] hover:bg-[var(--accent)] hover:border-[var(--accent)] hover:text-[var(--accent-ink)] cursor-pointer"
            >
              <span className="hidden sm:inline">BRIEFING DOSSIER</span>
              <span className="sm:hidden">DOSSIER</span>
              <ArrowUpRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Tactile Audience Lens Row */}
        <div className="flex lg:hidden items-center justify-between gap-2 border-t border-[var(--border)] py-2">
          <span className="font-mono text-[10px] font-semibold tracking-[0.12em] uppercase text-[var(--muted)] shrink-0">
            LENS
          </span>
          <div
            className="tactile-recess grid grid-cols-2 flex-1 max-w-md p-0.5 border border-[var(--border-strong)]"
            role="radiogroup"
            aria-label="Audience Lens Mobile"
          >
            <button
              type="button"
              role="radio"
              aria-checked={lens === "executive"}
              onClick={() => setLens("executive")}
              className={`px-2 py-1.5 font-mono text-[10px] sm:text-[11px] font-semibold tracking-[0.05em] uppercase text-center cursor-pointer active:translate-y-[1px] ${
                lens === "executive"
                  ? "bg-[var(--surface-elevated)] text-[var(--ink)] border border-[var(--ink)] tactile-btn"
                  : "text-[var(--muted)] border border-transparent"
              }`}
            >
              EXECUTIVE / RECRUITER
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={lens === "architect"}
              onClick={() => setLens("architect")}
              className={`px-2 py-1.5 font-mono text-[10px] sm:text-[11px] font-semibold tracking-[0.05em] uppercase text-center cursor-pointer active:translate-y-[1px] ${
                lens === "architect"
                  ? "bg-[var(--surface-elevated)] text-[var(--ink)] border border-[var(--ink)] tactile-btn"
                  : "text-[var(--muted)] border border-transparent"
              }`}
            >
              SECURITY ARCHITECT
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
