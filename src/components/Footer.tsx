"use client";

import React from "react";
import { ArrowUp, ChevronDown, Volume2, VolumeX } from "lucide-react";
import { CONTACT_INFO, HERO_CONTENT } from "@/data/portfolio";
import { usePortfolio } from "./PortfolioContext";

export function Footer() {
  const { theme, soundEnabled, toggleSound, openContact, triggerClick } =
    usePortfolio();

  return (
    <footer className="mt-auto bg-[var(--surface)]">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        {/* Top Footer Control Row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-[var(--border)]">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 font-mono text-xs font-bold tracking-[0.1em] uppercase text-[var(--ink)]">
              <span
                className="h-2.5 w-2.5 bg-[var(--accent)]"
                aria-hidden="true"
              />
              <span>{HERO_CONTENT.brandMark}</span>
            </div>
            <p className="text-sm text-[var(--muted)] max-w-md">
              Cyber Threat Intelligence &amp; Interactive Security Design.
              Turning complex identity and AI risks into clear visual tools.
            </p>
          </div>

          {/* Utility Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={soundEnabled}
              className="gallery-control inline-flex items-center gap-2 border-[1.5px] border-[var(--tag-border)] bg-[var(--card)] px-3.5 py-2 font-mono text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2
                  className="h-3.5 w-3.5 text-[var(--accent)]"
                  aria-hidden="true"
                />
              ) : (
                <VolumeX
                  className="h-3.5 w-3.5 text-[var(--muted)]"
                  aria-hidden="true"
                />
              )}
              <span>AUDIO: {soundEnabled ? "ON" : "MUTED"}</span>
            </button>

            <button
              type="button"
              onClick={openContact}
              className="gallery-control border-[1.5px] border-[var(--tag-border)] bg-[var(--card)] px-3.5 py-2 font-mono text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
            >
              CONTACT &amp; RESUME ↗
            </button>

            <a
              href="#top"
              onClick={() => triggerClick("tick")}
              aria-label="Back to top"
              className="gallery-control inline-flex items-center justify-center border-[1.5px] border-[var(--tag-border)] bg-[var(--card)] p-2 text-[var(--ink)] hover:border-[var(--accent)]"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Expandable Site Colophon & Provenance */}
        <details
          className="editorial-drawer group rounded-[2px] border border-[var(--border)] bg-[var(--card)]"
          onToggle={() => triggerClick("drawer")}
        >
          <summary className="flex items-center justify-between gap-4 px-5 py-4 font-mono text-xs font-semibold tracking-[0.1em] uppercase text-[var(--ink)] hover:bg-[var(--surface)]">
            <span className="inline-flex items-center gap-2.5">
              <ChevronDown
                className="h-4 w-4 text-[var(--accent)] transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
              <span>SITE COLOPHON &amp; BUILD NOTES</span>
            </span>
            <span className="text-[10px] text-[var(--muted)] hidden sm:inline">
              HUMAN-DESIGNED · AI-COMPILED
            </span>
          </summary>

          <div className="border-t border-[var(--border)] p-5 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs leading-[1.7] text-[var(--muted)]">
            <div className="space-y-2">
              <div className="font-mono text-[10px] font-bold tracking-[0.12em] uppercase text-[var(--accent)]">
                01 {"//"} AUTHORSHIP &amp; RESEARCH
              </div>
              <p>
                Bruce Davis designed the information architecture, threat briefs
                (MITRE ATT&amp;CK, MITRE ATLAS, NIST AI RMF), and GLASSBOX
                auditor workflows—backed by 15+ years of enterprise IAM delivery
                at Bank of America, Wells Fargo, and Starbucks.
              </p>
            </div>

            <div className="space-y-2">
              <div className="font-mono text-[10px] font-bold tracking-[0.12em] uppercase text-[var(--ink)]">
                02 {"//"} ENGINEERING WORKFLOW
              </div>
              <p>
                Bruce orchestrated AI coding tools to compile the Next.js App
                Router, TypeScript, Tailwind CSS, Three.js blast-radius
                topology, and custom stencil graphics—reviewing every security
                claim and interaction directly.
              </p>
            </div>

            <div className="space-y-2">
              <div className="font-mono text-[10px] font-bold tracking-[0.12em] uppercase text-[var(--ink)]">
                03 {"//"} VISUAL SYSTEM
              </div>
              <ul className="font-mono text-[11px] space-y-1 text-[var(--ink)]/90">
                <li>DISPLAY: Space Grotesk</li>
                <li>BODY: Plus Jakarta Sans</li>
                <li>MONO: JetBrains Mono</li>
                <li>
                  THEME:{" "}
                  {theme === "light"
                    ? "Gallery Light (#FAFAFA / #111215 / #E11D48)"
                    : "Studio Dark (#0D0E11 / #F5F6F8 / #E11D48)"}
                </li>
              </ul>
            </div>
          </div>
        </details>

        {/* Bottom Copyright Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-1 font-mono text-[11px] tracking-[0.08em] uppercase text-[var(--muted)]">
          <span>© 2026 {CONTACT_INFO.name.toUpperCase()}</span>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={CONTACT_INFO.glassbox}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--accent)]"
            >
              GLASSBOX ↗
            </a>
            <a
              href={CONTACT_INFO.github}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--accent)]"
            >
              GITHUB ↗
            </a>
            <a
              href={CONTACT_INFO.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--accent)]"
            >
              LINKEDIN ↗
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
