"use client";

import React from "react";
import { ArrowUpRight, Lock, Sparkles } from "lucide-react";
import { usePortfolio } from "./PortfolioContext";

export function EasterEggHud() {
  const { discoveredEggs, openLabVault } = usePortfolio();
  const count = discoveredEggs.length;
  const unlocked = count >= 3;

  return (
    <div className="fixed bottom-4 right-4 z-30">
      <button
        type="button"
        onClick={() => {
          if (unlocked) openLabVault();
        }}
        disabled={!unlocked}
        aria-label={
          unlocked
            ? "Open unlocked Lab Vault drawer (3 of 3 Easter eggs discovered)"
            : `Hidden stencil Easter eggs discovered: ${count} of 3`
        }
        title={
          unlocked
            ? "All 3 stencil secrets found — open Lab Vault"
            : "Find 3 hidden stencil secrets on this page to unlock the Lab Vault"
        }
        className={`rounded-[2px] border-[1.5px] px-3 py-2 font-mono text-[10px] font-bold tracking-[0.1em] uppercase inline-flex items-center gap-2.5 shadow-[3px_3px_0_0_var(--tag-shadow)] transition-all ${
          unlocked
            ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)] cursor-pointer hover:-translate-x-[1px] hover:-translate-y-[1px]"
            : "border-[var(--tag-border)] bg-[var(--card)] text-[var(--ink)] cursor-default"
        }`}
      >
        {unlocked ? (
          <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        ) : (
          <Lock className="h-3 w-3 text-[var(--muted)] shrink-0" aria-hidden="true" />
        )}

        <span>
          {unlocked ? "LAB VAULT UNLOCKED" : `DISCOVERED: ${count}/3`}
        </span>

        {/* 3 Minimal Discovery Pips */}
        <span className="inline-flex items-center gap-1" aria-hidden="true">
          {[0, 1, 2].map((idx) => (
            <span
              key={idx}
              className={`h-1.5 w-1.5 ${
                idx < count
                  ? unlocked
                    ? "bg-[var(--accent-ink)]"
                    : "bg-[var(--accent)]"
                  : "bg-[var(--border)]"
              }`}
            />
          ))}
        </span>

        {unlocked && (
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
