"use client";

import React from "react";
import { ArrowUpRight } from "lucide-react";
import { HERO_CONTENT } from "@/data/portfolio";
import { usePortfolio } from "./PortfolioContext";

export function Header() {
  const { theme, toggleTheme, lens, setLens, openDossier } = usePortfolio();

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--glass-border)] bg-[var(--header-glass)] backdrop-blur-xl">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* Primary Header Row */}
        <div className="flex h-15 sm:h-16 items-center justify-between gap-2 sm:gap-3">
          {/* Top-Left Geometric Serial-Code Monogram */}
          <a
            href="#top"
            className="group inline-flex items-center gap-2 font-mono text-[11px] sm:text-[13px] font-bold tracking-[0.06em] sm:tracking-[0.12em] uppercase text-[var(--ink)] shrink-0"
          >
            <span
              className="relative inline-flex h-5 w-5 items-center justify-center rounded-md border border-[var(--glass-border-strong)] bg-[var(--glass-elevated)] shrink-0"
              aria-hidden="true"
            >
              <span className="h-2 w-2 rounded-full led-accent transition-transform group-hover:scale-125" />
            </span>
            <span>{HERO_CONTENT.monogram}</span>
          </a>

          {/* Center Illuminated Glass Pill Audience Lens Switch (Desktop) */}
          <div
            className="hidden lg:flex items-center"
            role="radiogroup"
            aria-label="Audience Lens"
          >
            <div className="glass-recessed inline-flex items-center gap-1 rounded-full p-1">
              <button
                type="button"
                role="radio"
                aria-checked={lens === "plain"}
                onClick={() => setLens("plain")}
                className={`relative rounded-full px-4 py-1.5 font-mono text-[11px] font-semibold tracking-[0.09em] uppercase cursor-pointer transition-all duration-200 hover:-translate-y-0.5 active:translate-y-[1px] ${
                  lens === "plain"
                    ? "glass-panel-elevated text-[var(--ink)] border-[var(--accent)]/60"
                    : "text-[var(--muted)] hover:text-[var(--ink)] border border-transparent"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <span
                    className={`h-1.5 w-1.5 rounded-full transition-all ${
                      lens === "plain"
                        ? "led-accent"
                        : "bg-[var(--muted)]/40"
                    }`}
                    aria-hidden="true"
                  />
                  PLAIN ENGLISH
                </span>
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={lens === "technical"}
                onClick={() => setLens("technical")}
                className={`relative rounded-full px-4 py-1.5 font-mono text-[11px] font-semibold tracking-[0.09em] uppercase cursor-pointer transition-all duration-200 hover:-translate-y-0.5 active:translate-y-[1px] ${
                  lens === "technical"
                    ? "glass-panel-elevated text-[var(--ink)] border-[var(--signal)]/60"
                    : "text-[var(--muted)] hover:text-[var(--ink)] border border-transparent"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <span
                    className={`h-1.5 w-1.5 rounded-full transition-all ${
                      lens === "technical"
                        ? "led-signal"
                        : "bg-[var(--muted)]/40"
                    }`}
                    aria-hidden="true"
                  />
                  TECHNICAL DEEP DIVE
                </span>
              </button>
            </div>
          </div>

          {/* Top-Right Surface Switch (MIDNIGHT / DAYLIGHT) + Briefing Dossier */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch surface finish to ${
                theme === "midnight"
                  ? "Daylight Architectural Glass"
                  : "Neo-Tokyo Midnight HUD"
              }`}
              title="Toggle Spatial Glass Theme (Midnight HUD / Daylight Glass)"
              className="glass-pill inline-flex items-center gap-1.5 sm:gap-2 rounded-full px-2.5 sm:px-3.5 py-1.5 font-mono text-[10px] sm:text-[11px] font-semibold tracking-[0.05em] sm:tracking-[0.09em] uppercase text-[var(--ink)] cursor-pointer"
            >
              <span
                className={`h-2 w-2 rounded-full shrink-0 ${
                  theme === "midnight" ? "led-accent" : "led-signal"
                }`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">
                {theme === "midnight" ? "MIDNIGHT HUD" : "DAYLIGHT"}
              </span>
              <span className="sm:hidden">
                {theme === "midnight" ? "HUD" : "GLASS"}
              </span>
            </button>

            <button
              type="button"
              onClick={openDossier}
              className="inline-flex items-center gap-1 sm:gap-1.5 rounded-full bg-[var(--accent)] px-3 sm:px-4 py-1.5 font-mono text-[10px] sm:text-[11px] font-bold tracking-[0.05em] sm:tracking-[0.09em] uppercase text-[var(--accent-ink)] shadow-[var(--accent-glow)] transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-[1px] cursor-pointer"
            >
              <span className="hidden sm:inline">BRIEFING DOSSIER</span>
              <span className="sm:hidden">DOSSIER</span>
              <ArrowUpRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Illuminated Glass Pill Lens Row */}
        <div className="flex lg:hidden items-center justify-between gap-2 pb-2.5 pt-0.5">
          <span className="font-mono text-[10px] font-semibold tracking-[0.12em] uppercase text-[var(--muted)] shrink-0">
            LENS
          </span>
          <div
            className="glass-recessed grid grid-cols-2 flex-1 max-w-md rounded-full p-0.5"
            role="radiogroup"
            aria-label="Audience Lens Mobile"
          >
            <button
              type="button"
              role="radio"
              aria-checked={lens === "plain"}
              onClick={() => setLens("plain")}
              className={`rounded-full px-2 py-1.5 font-mono text-[10px] sm:text-[11px] font-semibold tracking-[0.04em] uppercase text-center cursor-pointer transition-all ${
                lens === "plain"
                  ? "glass-panel-elevated text-[var(--ink)]"
                  : "text-[var(--muted)]"
              }`}
            >
              <span className="inline-flex items-center justify-center gap-1.5">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    lens === "plain" ? "led-accent" : "bg-[var(--muted)]/40"
                  }`}
                  aria-hidden="true"
                />
                PLAIN ENGLISH
              </span>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={lens === "technical"}
              onClick={() => setLens("technical")}
              className={`rounded-full px-2 py-1.5 font-mono text-[10px] sm:text-[11px] font-semibold tracking-[0.04em] uppercase text-center cursor-pointer transition-all ${
                lens === "technical"
                  ? "glass-panel-elevated text-[var(--ink)]"
                  : "text-[var(--muted)]"
              }`}
            >
              <span className="inline-flex items-center justify-center gap-1.5">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    lens === "technical" ? "led-signal" : "bg-[var(--muted)]/40"
                  }`}
                  aria-hidden="true"
                />
                TECHNICAL DEEP DIVE
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
