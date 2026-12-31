"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, ScanEye, Sun } from "lucide-react";
import { usePortfolio } from "./PortfolioContext";

export function Header() {
  const { theme, toggleTheme, lens, setLens, openContact } = usePortfolio();

  return (
    <header className="sticky top-0 z-40 bg-[var(--bg-translucent)] backdrop-blur-xl">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        {/* Primary Header Row */}
        <div className="flex h-16 sm:h-18 items-center justify-between gap-3">
          {/* Top-Left Clean Brand Mark */}
          <Link
            href="/"
            className="group inline-flex items-center gap-2.5 font-mono text-[11px] sm:text-xs font-bold tracking-[0.08em] uppercase text-[var(--ink)] shrink-0"
          >
            <span
              className="inline-block h-2 w-2 bg-[var(--accent)] shrink-0 transition-transform group-hover:rotate-45"
              aria-hidden="true"
            />
            <span>BRUCE DAVIS</span>
            <span
              className="hidden sm:inline text-[var(--muted)] font-normal"
              aria-hidden="true"
            >
              {"//"}
            </span>
            <span className="hidden sm:inline text-[var(--muted)] font-medium group-hover:text-[var(--ink)]">
              SECURITY &amp; THREAT DESIGN
            </span>
          </Link>

          {/* Center Whisper-Quiet Surface Segmented Switch [ EXECUTIVE | TECHNICAL ] */}
          <div
            className="hidden lg:flex items-center"
            role="radiogroup"
            aria-label="Audience Framing"
          >
            <div className="inline-flex items-center rounded-[2px] bg-[var(--surface)] p-0.5">
              <button
                type="button"
                role="radio"
                aria-checked={lens === "executive"}
                onClick={() => setLens("executive")}
                className={`rounded-[2px] px-3.5 py-1.5 font-mono text-[11px] font-semibold tracking-[0.08em] uppercase cursor-pointer ${
                  lens === "executive"
                    ? "bg-[var(--card)] text-[var(--ink)] shadow-sm"
                    : "text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                EXECUTIVE
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={lens === "technical"}
                onClick={() => setLens("technical")}
                className={`rounded-[2px] px-3.5 py-1.5 font-mono text-[11px] font-semibold tracking-[0.08em] uppercase cursor-pointer ${
                  lens === "technical"
                    ? "bg-[var(--card)] text-[var(--ink)] shadow-sm"
                    : "text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                TECHNICAL
              </button>
            </div>
          </div>

          {/* Top-Right Mode-Shift Switch (DAYLIGHT <-> X-RAY) + Contact */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${
                theme === "light"
                  ? "Obsidian & Gold X-Ray dark mode"
                  : "Concrete & Gallery Stencil light mode"
              }`}
              title="Toggle Gallery Daylight ↔ Obsidian X-Ray"
              className={`inline-flex items-center gap-1.5 rounded-[2px] px-3 py-1.5 font-mono text-[10px] sm:text-[11px] font-semibold tracking-[0.08em] uppercase cursor-pointer ${
                theme === "dark"
                  ? "bg-[var(--accent-soft)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
                  : "bg-[var(--surface)] text-[var(--ink)] hover:text-[var(--interactive)]"
              }`}
            >
              {theme === "light" ? (
                <Sun
                  className="h-3.5 w-3.5 text-[var(--interactive)]"
                  aria-hidden="true"
                />
              ) : (
                <ScanEye className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{theme === "light" ? "DAYLIGHT" : "X-RAY"}</span>
            </button>

            <button
              type="button"
              onClick={openContact}
              className="inline-flex items-center gap-1 rounded-[2px] px-2.5 sm:px-3 py-1.5 font-mono text-[10px] sm:text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--ink)] hover:text-[var(--interactive)] cursor-pointer"
            >
              <span>CONTACT</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Audience Switch Row */}
        <div className="flex lg:hidden items-center justify-between gap-2 pb-2.5">
          <span className="font-mono text-[10px] font-semibold tracking-[0.1em] uppercase text-[var(--muted)] shrink-0">
            VIEW
          </span>
          <div
            className="grid grid-cols-2 flex-1 max-w-xs rounded-[2px] bg-[var(--surface)] p-0.5"
            role="radiogroup"
            aria-label="Audience Framing Mobile"
          >
            <button
              type="button"
              role="radio"
              aria-checked={lens === "executive"}
              onClick={() => setLens("executive")}
              className={`rounded-[2px] px-2 py-1 font-mono text-[10px] font-semibold tracking-[0.08em] uppercase text-center cursor-pointer ${
                lens === "executive"
                  ? "bg-[var(--card)] text-[var(--ink)] shadow-sm"
                  : "text-[var(--muted)]"
              }`}
            >
              EXECUTIVE
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={lens === "technical"}
              onClick={() => setLens("technical")}
              className={`rounded-[2px] px-2 py-1 font-mono text-[10px] font-semibold tracking-[0.08em] uppercase text-center cursor-pointer ${
                lens === "technical"
                  ? "bg-[var(--card)] text-[var(--ink)] shadow-sm"
                  : "text-[var(--muted)]"
              }`}
            >
              TECHNICAL
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
