"use client";

import React from "react";
import { ArrowUp, ChevronDown, Volume2, VolumeX } from "lucide-react";
import { CONTACT_INFO, HERO_CONTENT } from "@/data/portfolio";
import { usePortfolio } from "./PortfolioContext";

export function Footer() {
  const { theme, soundEnabled, toggleSound, openDossier, triggerClick } =
    usePortfolio();

  return (
    <footer className="mt-auto bg-[var(--surface)]">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        {/* Top Footer Control Row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-[var(--border)]">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 font-mono text-xs font-bold tracking-[0.12em] uppercase text-[var(--ink)]">
              <span
                className="inline-flex h-4 w-4 items-center justify-center border border-[var(--ink)] bg-[var(--accent)] text-[9px] text-[var(--accent-ink)]"
                aria-hidden="true"
              >
                +
              </span>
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
              className="tactile-btn inline-flex items-center gap-2 border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 py-2 font-mono text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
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
              className="tactile-btn border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 py-2 font-mono text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
            >
              CONTACT DOSSIER ↗
            </button>

            <a
              href="#top"
              onClick={() => triggerClick("tick")}
              aria-label="Back to top"
              className="tactile-btn inline-flex items-center justify-center border border-[var(--border-strong)] bg-[var(--surface-elevated)] p-2 text-[var(--ink)] hover:border-[var(--ink)]"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Expandable System Colophon & Provenance Drawer */}
        <details
          className="editorial-drawer group border border-[var(--border-strong)] bg-[var(--surface-elevated)]"
          onToggle={() => triggerClick("drawer")}
        >
          <summary className="flex items-center justify-between gap-4 px-5 py-4 font-mono text-xs font-semibold tracking-[0.1em] uppercase text-[var(--ink)] hover:bg-[var(--surface-recessed)]">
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

          <div className="border-t border-[var(--border)] p-5 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs leading-[1.7] text-[var(--muted)]">
            <div className="space-y-2">
              <div className="font-mono text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--ink)]">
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
              <div className="font-mono text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--ink)]">
                02 {"//"} AI ENGINEERING ORCHESTRATION
              </div>
              <p>
                In keeping with Principle 03 (Epistemic Provenance), Bruce
                orchestrated AI engineering tools as a compiler to assemble the
                Next.js App Router, TypeScript, Tailwind CSS, Three.js WebGL
                telemetry, and Web Audio micro-interactions—reviewing every
                control claim and visual boundary directly.
              </p>
            </div>

            <div className="space-y-2">
              <div className="font-mono text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--ink)]">
                03 {"//"} TYPOGRAPHY &amp; MATERIAL SYSTEM
              </div>
              <ul className="font-mono text-[11px] space-y-1 text-[var(--ink)]/90">
                <li>DISPLAY: Space Grotesk</li>
                <li>UI / BODY: Plus Jakarta Sans</li>
                <li>TELEMETRY: JetBrains Mono</li>
                <li>SPATIAL: Three.js WebGL (60fps)</li>
                <li>
                  FINISH:{" "}
                  {theme === "daylight"
                    ? "Daylight Bureau (#F2F0EA / #FF3B00 / #0047FF)"
                    : "Night Shift (#0C0D0F / #CCFF00 / #FF2A5F)"}
                </li>
              </ul>
            </div>
          </div>
        </details>

        {/* Bottom Copyright Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2 font-mono text-[11px] tracking-[0.08em] uppercase text-[var(--muted)]">
          <span>
            © 2027 {CONTACT_INFO.name.toUpperCase()} · ALL RIGHTS RESERVED
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={CONTACT_INFO.glassbox}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--ink)]"
            >
              GLASSBOX ↗
            </a>
            <a
              href={CONTACT_INFO.github}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--ink)]"
            >
              GITHUB ↗
            </a>
            <a
              href={CONTACT_INFO.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--ink)]"
            >
              LINKEDIN ↗
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
