"use client";

import React from "react";
import { ArrowUp, Volume2, VolumeX } from "lucide-react";
import { CONTACT_INFO, HERO_CONTENT } from "@/data/portfolio";
import { usePortfolio } from "./PortfolioContext";

export function Footer() {
  const {
    soundEnabled,
    toggleSound,
    openContact,
    discoveredEggs,
    discoverEgg,
    triggerClick,
  } = usePortfolio();

  const stencilFound = discoveredEggs.includes("footer-stencil");

  return (
    <footer className="mt-auto bg-[var(--surface)]">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 pt-10 pb-20 sm:py-12 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 pb-6 border-b border-[var(--border)]">
          <div className="flex items-center gap-3">
            <span
              className="h-2.5 w-2.5 bg-[var(--accent)] shrink-0"
              aria-hidden="true"
            />
            <span className="font-mono text-xs font-bold tracking-[0.1em] uppercase text-[var(--ink)]">
              {HERO_CONTENT.brandMark}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={soundEnabled}
              className="gallery-control inline-flex items-center gap-2 border-[1.5px] border-[var(--tag-border)] bg-[var(--card)] px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.08em] uppercase text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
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
              className="gallery-control border-[1.5px] border-[var(--tag-border)] bg-[var(--card)] px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.08em] uppercase text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
            >
              CONTACT &amp; RESUME ↗
            </button>

            <a
              href="#top"
              onClick={() => triggerClick("tick")}
              aria-label="Back to top"
              className="gallery-control inline-flex items-center justify-center border-[1.5px] border-[var(--tag-border)] bg-[var(--card)] p-1.5 text-[var(--ink)] hover:border-[var(--accent)]"
            >
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Bottom Bar + Easter Egg #3 Hidden Footer Spray-Can Stencil */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-mono text-[11px] tracking-[0.08em] uppercase text-[var(--muted)] pr-0 sm:pr-44">
          <div className="inline-flex items-center gap-3">
            <span>© 2026 {CONTACT_INFO.name.toUpperCase()}</span>

            {/* Easter Egg #3: Subtle Hidden Stencil Spray-Can Motif */}
            <button
              type="button"
              onClick={() => discoverEgg("footer-stencil")}
              aria-label="Hidden stencil spray-can mark"
              title={
                stencilFound
                  ? "Stencil mark discovered (3/3)"
                  : "Curious mark — click to inspect"
              }
              className={`group inline-flex items-center gap-1.5 rounded-[2px] px-1.5 py-0.5 cursor-pointer transition-opacity ${
                stencilFound
                  ? "opacity-100 text-[var(--accent)]"
                  : "opacity-35 hover:opacity-100 hover:text-[var(--accent)]"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <rect x="7" y="9" width="10" height="12" rx="1" />
                <path d="M9 9 L10.5 5.5 L13.5 5.5 L15 9" />
                <line x1="12" y1="3" x2="12" y2="5" />
                <circle cx="16.5" cy="4" r="0.8" fill="currentColor" />
                <circle cx="19" cy="2.8" r="0.7" fill="currentColor" />
                <circle cx="19.2" cy="5.5" r="0.6" fill="currentColor" />
              </svg>
              {stencilFound && (
                <span className="text-[9px] font-bold">STENCIL ●</span>
              )}
            </button>
          </div>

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
