"use client";

import React from "react";
import { ArrowUpRight, Lock, Sparkles } from "lucide-react";
import { usePortfolio } from "./PortfolioContext";

export function EasterEggHud() {
  const { discoveredEggs, openLabVault } = usePortfolio();
  const count = discoveredEggs.length;
  const unlocked = count >= 3;

  return (
    <div className="fixed bottom-5 right-5 z-30">
      <button
        type="button"
        onClick={() => {
          if (unlocked) openLabVault();
        }}
        disabled={!unlocked}
        aria-label={
          unlocked
            ? "Open unlocked Lab Vault drawer (3 of 3 Easter eggs discovered)"
            : `Hidden secrets discovered: ${count} of 3`
        }
        title={
          unlocked
            ? "All 3 secrets found — open Lab Vault"
            : "Explore the 3D artwork & footer to unlock the hidden Lab Vault"
        }
        className={`rounded-[2px] px-3.5 py-2 font-mono text-[10px] font-semibold tracking-[0.11em] uppercase inline-flex items-center gap-2.5 backdrop-blur-md transition-all ${
          unlocked
            ? "bg-[var(--accent)] text-[var(--accent-ink)] shadow-lg cursor-pointer hover:-translate-y-0.5"
            : "bg-[var(--card)]/90 text-[var(--muted)] shadow-[var(--card-shadow)] cursor-default"
        }`}
      >
        {unlocked ? (
          <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        ) : (
          <Lock className="h-3 w-3 shrink-0 opacity-70" aria-hidden="true" />
        )}

        <span>
          {unlocked ? "LAB VAULT UNLOCKED" : `DISCOVERED: ${count}/3`}
        </span>

        <span className="inline-flex items-center gap-1" aria-hidden="true">
          {[0, 1, 2].map((idx) => (
            <span
              key={idx}
              className={`h-1.5 w-1.5 ${
                idx < count
                  ? unlocked
                    ? "bg-[var(--accent-ink)]"
                    : "bg-[var(--accent)]"
                  : "bg-[var(--muted)]/30"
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
