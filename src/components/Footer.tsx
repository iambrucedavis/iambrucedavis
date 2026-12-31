"use client";

import React from "react";
import { ArrowUp, ChevronDown, Volume2, VolumeX } from "lucide-react";
import { CONTACT_INFO, HERO_CONTENT } from "@/data/portfolio";
import { usePortfolio } from "./PortfolioContext";

export function Footer() {
  const { theme, soundEnabled, toggleSound, openDossier, triggerClick } =
    usePortfolio();

  return (
    <footer className="mt-auto">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 pt-6 pb-12 sm:pb-16">
        <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-8">
          {/* Top Footer Control Row */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-7 border-b border-[var(--glass-border)]">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 font-mono text-xs font-bold tracking-[0.12em] uppercase text-[var(--ink)]">
                <span
                  className="h-2 w-2 rounded-full led-accent"
                  aria-hidden="true"
                />
                <span>{HERO_CONTENT.monogram}</span>
              </div>
              <p className="text-sm text-[var(--muted)] max-w-md">
                Information Architecture, Non-Human Identity Governance, and
                Enterprise IAM/PAM delivery. Based in Charlotte, NC.
              </p>
            </div>

            {/* Utility Controls: Audio Mute Toggle + Dossier + Top */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={toggleSound}
                aria-pressed={soundEnabled}
                className="glass-pill inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--ink)] cursor-pointer"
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
                <span>SWITCH AUDIO: {soundEnabled ? "ON" : "MUTED"}</span>
              </button>

              <button
                type="button"
                onClick={openDossier}
                className="glass-pill rounded-full px-4 py-2 font-mono text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--ink)] hover:text-[var(--accent)] cursor-pointer"
              >
                CONTACT DOSSIER ↗
              </button>

              <a
                href="#top"
                onClick={() => triggerClick("tick")}
                aria-label="Back to top"
                className="glass-pill inline-flex items-center justify-center rounded-full p-2.5 text-[var(--ink)]"
              >
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Expandable System Colophon & Provenance Drawer */}
          <details
            className="editorial-drawer group glass-recessed rounded-2xl overflow-hidden"
            onToggle={() => triggerClick("drawer")}
          >
            <summary className="flex items-center justify-between gap-4 px-5 py-4 font-mono text-xs font-semibold tracking-[0.1em] uppercase text-[var(--ink)] hover:bg-[var(--glass)]">
              <span className="inline-flex items-center gap-2.5">
                <ChevronDown
                  className="h-4 w-4 text-[var(--accent)] transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
                <span>SYSTEM COLOPHON &amp; PROVENANCE</span>
              </span>
              <span className="text-[10px] text-[var(--muted)] hidden sm:inline">
                HUMAN-ARCHITECTED · AI-COMPILED
              </span>
            </summary>

            <div className="border-t border-[var(--glass-border)] p-5 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs leading-[1.7] text-[var(--muted)]">
              <div className="space-y-2">
                <div className="font-mono text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--accent)]">
                  01 {"//"} HUMAN AUTHORSHIP &amp; IA
                </div>
                <p>
                  Bruce Davis architected the Information Architecture, dual-lens
                  executive/architect content model, non-human identity taxonomy,
                  GRC control mappings, and editorial copy for this site—grounded
                  in 15+ years of enterprise IAM/PAM execution at Bank of America,
                  Wells Fargo, and Starbucks.
                </p>
              </div>

              <div className="space-y-2">
                <div className="font-mono text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--signal)]">
                  02 {"//"} AI ENGINEERING ORCHESTRATION
                </div>
                <p>
                  In keeping with Principle 03 (Epistemic Provenance), Bruce
                  orchestrated AI engineering tools as a compiler to assemble the
                  Next.js App Router, TypeScript, Tailwind CSS, Three.js spatial
                  WebGL telemetry, and Web Audio micro-interactions—reviewing
                  every control claim and visual boundary directly.
                </p>
              </div>

              <div className="space-y-2">
                <div className="font-mono text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--ink)]">
                  03 {"//"} TYPOGRAPHY &amp; SPATIAL GLASS SYSTEM
                </div>
                <ul className="font-mono text-[11px] space-y-1 text-[var(--ink)]/90">
                  <li>DISPLAY: Syne (700/800)</li>
                  <li>HEADINGS: Space Grotesk</li>
                  <li>BODY: Plus Jakarta Sans</li>
                  <li>HUD TELEMETRY: JetBrains Mono</li>
                  <li>
                    FINISH:{" "}
                    {theme === "midnight"
                      ? "Neo-Tokyo Midnight HUD (#07090E / #00F0FF / #CCFF00)"
                      : "Daylight Architectural Glass (#EAEFF5 / #0057FF / #FF3B00)"}
                  </li>
                </ul>
              </div>
            </div>
          </details>

          {/* Bottom Copyright Bar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-1 font-mono text-[11px] tracking-[0.08em] uppercase text-[var(--muted)]">
            <span>
              © 2027 {CONTACT_INFO.name.toUpperCase()} · ALL RIGHTS RESERVED
            </span>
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
      </div>
    </footer>
  );
}
