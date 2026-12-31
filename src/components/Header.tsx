"use client";

import React from "react";
import { ArrowUpRight, Eye, EyeOff } from "lucide-react";
import { usePortfolio } from "./PortfolioContext";

export function Header() {
  const {
    theme,
    toggleTheme,
    lens,
    setLens,
    declassifiedAll,
    toggleDeclassifiedAll,
    openDossier,
  } = usePortfolio();

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg-translucent)] backdrop-blur-sm">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Primary Header Row */}
        <div className="flex h-14 sm:h-16 items-center justify-between gap-2 sm:gap-3">
          {/* Top-Left Dossier Identity */}
          <a
            href="#top"
            className="group inline-flex items-center gap-2 font-mono text-[11px] sm:text-xs font-bold tracking-[0.06em] sm:tracking-[0.12em] uppercase text-[var(--ink)] shrink-0"
          >
            <span
              className="inline-block h-2.5 w-2.5 rounded-[1px] bg-[var(--accent)] shrink-0"
              aria-hidden="true"
            />
            <span>BRUCE DAVIS</span>
            <span className="text-[var(--muted)] hidden sm:inline" aria-hidden="true">
              {"//"}
            </span>
            <span className="text-[var(--muted)] hidden sm:inline group-hover:text-[var(--ink)]">
              IBD-2026
            </span>
          </a>

          {/* Center Tactile Audience Switch (Desktop) */}
          <div
            className="hidden lg:flex items-center"
            role="radiogroup"
            aria-label="Audience Framing"
          >
            <div className="inline-flex items-center rounded-[2px] border border-[var(--border)] bg-[var(--surface)] p-0.5">
              <button
                type="button"
                role="radio"
                aria-checked={lens === "executive"}
                onClick={() => setLens("executive")}
                className={`rounded-[2px] px-3.5 py-1.5 font-mono text-[11px] font-semibold tracking-[0.09em] uppercase cursor-pointer active:translate-y-[1px] ${
                  lens === "executive"
                    ? "bg-[var(--card)] text-[var(--ink)] border border-[var(--ink)] dossier-btn"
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
                  EXECUTIVE
                </span>
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={lens === "technical"}
                onClick={() => setLens("technical")}
                className={`rounded-[2px] px-3.5 py-1.5 font-mono text-[11px] font-semibold tracking-[0.09em] uppercase cursor-pointer active:translate-y-[1px] ${
                  lens === "technical"
                    ? "bg-[var(--card)] text-[var(--ink)] border border-[var(--ink)] dossier-btn"
                    : "text-[var(--muted)] hover:text-[var(--ink)] border border-transparent"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <span
                    className={`h-1.5 w-1.5 ${
                      lens === "technical"
                        ? "bg-[var(--amber)]"
                        : "bg-[var(--border-strong)]"
                    }`}
                    aria-hidden="true"
                  />
                  TECHNICAL
                </span>
              </button>
            </div>
          </div>

          {/* Top-Right Controls: Redaction Toggle + Surface Finish + Dossier */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleDeclassifiedAll}
              aria-pressed={declassifiedAll}
              title={
                declassifiedAll
                  ? "Re-apply redaction bars to highlight tags"
                  : "Declassify all redacted highlight tags"
              }
              className={`dossier-btn hidden md:inline-flex items-center gap-1.5 border px-2.5 py-1.5 font-mono text-[10px] font-semibold tracking-[0.08em] uppercase cursor-pointer ${
                declassifiedAll
                  ? "border-[var(--amber)] bg-[var(--amber-soft)] text-[var(--amber)]"
                  : "border-[var(--border)] bg-[var(--card)] text-[var(--ink)] hover:border-[var(--ink)]"
              }`}
            >
              {declassifiedAll ? (
                <EyeOff className="h-3 w-3" aria-hidden="true" />
              ) : (
                <Eye className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
              )}
              <span>{declassifiedAll ? "REDACT TAGS" : "DECLASSIFY"}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch theme to ${
                theme === "daylight" ? "Night Operations" : "Daylight Dossier"
              }`}
              title="Toggle Theme (Daylight Dossier / Night Operations)"
              className="dossier-btn inline-flex items-center gap-1.5 border border-[var(--border-strong)] bg-[var(--card)] px-2 sm:px-3 py-1.5 font-mono text-[10px] sm:text-[11px] font-semibold tracking-[0.05em] sm:tracking-[0.08em] uppercase text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
            >
              <span
                className={`h-2 w-2 shrink-0 ${
                  theme === "daylight" ? "bg-[var(--amber)]" : "bg-[var(--accent)]"
                }`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">
                {theme === "daylight" ? "DAYLIGHT" : "NIGHT OPS"}
              </span>
              <span className="sm:hidden">
                {theme === "daylight" ? "DAY" : "NIGHT"}
              </span>
            </button>

            <button
              type="button"
              onClick={openDossier}
              className="dossier-btn inline-flex items-center gap-1 border border-[var(--ink)] bg-[var(--ink)] px-2.5 sm:px-3.5 py-1.5 font-mono text-[10px] sm:text-[11px] font-semibold tracking-[0.05em] sm:tracking-[0.08em] uppercase text-[var(--bg)] hover:bg-[var(--accent)] hover:border-[var(--accent)] hover:text-[var(--accent-ink)] cursor-pointer"
            >
              <span className="hidden sm:inline">BRIEFING DOSSIER</span>
              <span className="sm:hidden">DOSSIER</span>
              <ArrowUpRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Compact Framing Row */}
        <div className="flex lg:hidden items-center justify-between gap-2 border-t border-[var(--border)] py-2">
          <div
            className="grid grid-cols-2 flex-1 rounded-[2px] border border-[var(--border)] bg-[var(--surface)] p-0.5"
            role="radiogroup"
            aria-label="Audience Framing Mobile"
          >
            <button
              type="button"
              role="radio"
              aria-checked={lens === "executive"}
              onClick={() => setLens("executive")}
              className={`rounded-[2px] px-2 py-1 font-mono text-[10px] font-semibold tracking-[0.06em] uppercase text-center cursor-pointer ${
                lens === "executive"
                  ? "bg-[var(--card)] text-[var(--ink)] border border-[var(--ink)]"
                  : "text-[var(--muted)] border border-transparent"
              }`}
            >
              EXECUTIVE
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={lens === "technical"}
              onClick={() => setLens("technical")}
              className={`rounded-[2px] px-2 py-1 font-mono text-[10px] font-semibold tracking-[0.06em] uppercase text-center cursor-pointer ${
                lens === "technical"
                  ? "bg-[var(--card)] text-[var(--ink)] border border-[var(--ink)]"
                  : "text-[var(--muted)] border border-transparent"
              }`}
            >
              TECHNICAL
            </button>
          </div>

          <button
            type="button"
            onClick={toggleDeclassifiedAll}
            aria-pressed={declassifiedAll}
            className="dossier-btn border border-[var(--border-strong)] bg-[var(--card)] px-2.5 py-1.5 font-mono text-[10px] font-semibold tracking-[0.06em] uppercase text-[var(--ink)] shrink-0 cursor-pointer"
          >
            {declassifiedAll ? "REDACT" : "REVEAL"}
          </button>
        </div>
      </div>
    </header>
  );
}
