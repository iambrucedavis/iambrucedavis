"use client";

import React, { useState } from "react";
import { usePortfolio } from "./PortfolioContext";

interface RedactionRevealProps {
  label: string;
  tone?: "crimson" | "amber" | "neutral";
  defaultRevealed?: boolean;
  className?: string;
}

/**
 * Interactive "Redaction Reveal" badge:
 * Displays a crisp spycraft dark redaction bar that smoothly slides away
 * on hover, focus, individual click, or global Declassify toggle.
 */
export function RedactionReveal({
  label,
  tone = "neutral",
  defaultRevealed = false,
  className = "",
}: RedactionRevealProps) {
  const { declassifiedAll, triggerClick } = usePortfolio();
  const [pinnedOpen, setPinnedOpen] = useState<boolean>(defaultRevealed);

  const isRevealed = declassifiedAll || pinnedOpen;

  const toneClasses =
    tone === "crimson"
      ? "border-[var(--accent)] text-[var(--accent)] bg-[var(--accent-soft)]"
      : tone === "amber"
        ? "border-[var(--amber)] text-[var(--amber)] bg-[var(--amber-soft)]"
        : "border-[var(--border-strong)] text-[var(--ink)] bg-[var(--surface)]";

  const pipColor =
    tone === "crimson"
      ? "bg-[var(--accent)]"
      : tone === "amber"
        ? "bg-[var(--amber)]"
        : "bg-[var(--muted)]";

  return (
    <button
      type="button"
      onClick={() => {
        triggerClick("tick");
        setPinnedOpen((prev) => !prev);
      }}
      aria-pressed={isRevealed}
      title={
        isRevealed
          ? `${label} (click to redact)`
          : `Redacted highlight: ${label} (hover or click to declassify)`
      }
      className={`group/redact relative inline-flex items-center gap-1.5 overflow-hidden rounded-[2px] border px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.11em] uppercase cursor-pointer select-none active:translate-y-[1px] ${toneClasses} ${className}`}
    >
      <span
        className={`h-1.5 w-1.5 shrink-0 ${pipColor}`}
        aria-hidden="true"
      />
      <span>{label}</span>

      {/* Sliding Dark Redaction Bar */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 flex items-center justify-between px-2 bg-[var(--redaction-bar)] text-[var(--redaction-ink)] origin-right transition-transform duration-300 ease-out ${
          isRevealed
            ? "scale-x-0"
            : "scale-x-100 group-hover/redact:scale-x-0 group-focus-visible/redact:scale-x-0"
        }`}
      >
        <span className={`h-1.5 w-1.5 shrink-0 ${pipColor}`} />
        <span className="font-mono text-[9px] tracking-[0.16em] opacity-75">
          REDACTED
        </span>
      </span>
    </button>
  );
}
