"use client";

import React, { useCallback, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  GripVertical,
  ShieldAlert,
} from "lucide-react";
import { RAW_PERMISSION_JSON } from "@/data/portfolio";
import { usePortfolio } from "./PortfolioContext";

export function SignalNoiseSlider() {
  const { lens, triggerClick } = usePortfolio();
  const [splitPercent, setSplitPercent] = useState<number>(48);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const updateFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const raw = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(0, Math.min(100, Math.round(raw)));
    setSplitPercent(clamped);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setSplitPercent((p) => Math.max(0, p - 5));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setSplitPercent((p) => Math.min(100, p + 5));
    } else if (e.key === "Home") {
      e.preventDefault();
      setSplitPercent(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setSplitPercent(100);
    }
  };

  const setPreset = (value: number) => {
    triggerClick("tick");
    setSplitPercent(value);
  };

  return (
    <div
      data-no-tilt="true"
      className="glass-recessed rounded-2xl overflow-hidden h-full flex flex-col"
    >
      {/* Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--glass-border)] px-4 py-3">
        <div className="flex items-center gap-2 font-mono text-[10px] sm:text-[11px] font-semibold tracking-[0.1em] uppercase text-[var(--ink)]">
          <span
            className="h-2 w-2 rounded-full led-accent shrink-0"
            aria-hidden="true"
          />
          <span>SIGNAL-TO-NOISE SPLIT INSPECTOR</span>
          <span className="hidden sm:inline text-[var(--muted)] font-normal">
            — DRAG DIVIDER
          </span>
        </div>

        {/* Illuminated Glass Pill Presets */}
        <div className="flex items-center gap-1.5">
          {[
            { label: "RAW NOISE", val: 100 },
            { label: "50/50", val: 50 },
            { label: "GLASSBOX SIGNAL", val: 0 },
          ].map((preset) => {
            const isActive = Math.abs(splitPercent - preset.val) <= 4;
            return (
              <button
                key={preset.label}
                type="button"
                aria-pressed={isActive}
                onClick={() => setPreset(preset.val)}
                className={`rounded-full px-2.5 py-1 font-mono text-[10px] tracking-[0.07em] uppercase cursor-pointer transition-all duration-200 hover:-translate-y-0.5 active:translate-y-[1px] ${
                  isActive
                    ? "bg-[var(--accent)] text-[var(--accent-ink)] font-bold shadow-[var(--accent-glow)]"
                    : "glass-panel text-[var(--ink)] hover:border-[var(--accent)]/60"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Comparison Viewport */}
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative select-none touch-none overflow-hidden min-h-[400px] sm:min-h-[380px] flex-1 cursor-ew-resize"
      >
        {/* RIGHT BASE LAYER: Clean GLASSBOX Structured Risk Summary (SIGNAL) */}
        <div className="w-full h-full min-h-[400px] sm:min-h-[380px] bg-[var(--glass-elevated)] p-4 sm:p-6 flex flex-col justify-between">
          <div>
            {/* Signal Top Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 mb-4 border-b border-[var(--glass-border)]">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)]/50 bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.1em] uppercase text-[var(--accent)]">
                  GLASSBOX {"//"} SIGNAL
                </span>
                <span className="font-mono text-[11px] font-medium text-[var(--ink)]">
                  sp-rag-orchestrator-prod
                </span>
              </div>

              <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--danger)]/50 bg-[var(--danger-soft)] px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.08em] uppercase text-[var(--danger)]">
                <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                <span>BLAST RADIUS: 92 / 100</span>
              </div>
            </div>

            {/* Structured Findings Stack */}
            <div className="space-y-2.5">
              <div className="glass-panel rounded-xl p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle
                      className="h-4 w-4 text-[var(--danger)] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <div className="font-mono text-[11px] font-semibold text-[var(--ink)]">
                        01 · Tenant-Wide Directory + Cloud Owner Escalation
                      </div>
                      <p className="text-xs text-[var(--muted)] mt-0.5 leading-relaxed">
                        {lens === "plain"
                          ? "An automated AI bot holds master admin keys across email, files, and cloud finance records with no person listed as owner."
                          : "Entra Directory.ReadWrite.All paired with GCP roles/owner creates cross-cloud lateral blast radius."}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-[10px] font-bold text-[var(--danger)] shrink-0">
                    CRIT
                  </span>
                </div>
              </div>

              <div className="glass-panel rounded-xl p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle
                      className="h-4 w-4 text-[var(--warning)] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <div className="font-mono text-[11px] font-semibold text-[var(--ink)]">
                        02 · Unbounded MCP Tool Wildcard (hitl: false)
                      </div>
                      <p className="text-xs text-[var(--muted)] mt-0.5 leading-relaxed">
                        {lens === "plain"
                          ? "The AI assistant can change files and run database commands on its own without pausing for a human approval click."
                          : "mcp://fs/* & db://prod/ledger:* allow prompt-injected write execution; downscope + enforce HITL gate."}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-[10px] font-bold text-[var(--warning)] shrink-0">
                    HIGH
                  </span>
                </div>
              </div>

              <div className="glass-panel rounded-xl p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="h-4 w-4 text-[var(--accent)] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <div className="font-mono text-[11px] font-semibold text-[var(--ink)]">
                        03 · Stale Static Secret (418 Days) → Workload Identity
                      </div>
                      <p className="text-xs text-[var(--muted)] mt-0.5 leading-relaxed">
                        {lens === "plain"
                          ? "A 1-click fix is ready: turn off the 418-day static password, assign a real owner, and switch to auto-expiring access."
                          : "Replace key_id_9a8f21e with ephemeral OIDC federated credential + 15m Vault dynamic lease."}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-[10px] font-bold text-[var(--accent)] shrink-0">
                    FIX READY
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Signal Bottom Telemetry Bar */}
          <div className="mt-4 pt-3 border-t border-[var(--glass-border)] flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.1em] uppercase text-[var(--muted)]">
            <span>MAPPED: NIST AI RMF MAP 1.5 · OWASP LLM06</span>
            <span className="text-[var(--ink)] font-bold">
              TRIAGE TIME: 8 SECONDS
            </span>
          </div>
        </div>

        {/* LEFT OVERLAY LAYER: Raw Multi-Cloud JSON Permission Sprawl (NOISE) */}
        <div
          aria-hidden={splitPercent <= 10}
          style={{
            clipPath: `inset(0 ${100 - splitPercent}% 0 0)`,
          }}
          className="absolute inset-0 bg-[var(--code-bg)] text-[var(--code-ink)] p-4 sm:p-6 flex flex-col justify-between pointer-events-none"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[var(--code-border)]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff4d6d]/40 bg-[#ff4d6d]/15 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.1em] uppercase text-[#ff7b93]">
              RAW TELEMETRY {"//"} NOISE
            </span>
            <span className="font-mono text-[10px] tracking-[0.08em] uppercase text-[var(--code-muted)]">
              MULTI-CLOUD IAM + MCP DUMP · UNSTRUCTURED
            </span>
          </div>

          <pre className="font-mono text-[11px] sm:text-xs leading-[1.55] overflow-hidden text-[var(--code-ink)]/90 flex-1">
            <code>{RAW_PERMISSION_JSON}</code>
          </pre>

          <div className="mt-3 pt-2.5 border-t border-[var(--code-border)] flex items-center justify-between font-mono text-[10px] tracking-[0.1em] uppercase text-[var(--code-muted)]">
            <span>412 RAW POLICY NODES · 0 OWNERS ASSIGNED</span>
            <span>ALERT FATIGUE INDEX: HIGH</span>
          </div>
        </div>

        {/* DRAGGABLE VERTICAL LASER DIVIDER */}
        <div
          role="slider"
          tabIndex={0}
          aria-label="Signal-to-Noise comparison slider"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={splitPercent}
          aria-valuetext={`${splitPercent}% raw JSON noise, ${100 - splitPercent}% GLASSBOX structured signal`}
          onKeyDown={handleKeyDown}
          style={{ left: `clamp(14px, ${splitPercent}%, calc(100% - 14px))` }}
          className="absolute top-0 bottom-0 -translate-x-1/2 w-8 flex items-center justify-center z-20 cursor-ew-resize group focus-visible:outline-none"
        >
          {/* Glowing Accent Divider Beam */}
          <div className="w-[2px] h-full bg-[var(--accent)] shadow-[var(--accent-glow)]" />

          {/* Frosted Glass Drag Handle */}
          <div className="absolute top-1/2 -translate-y-1/2 h-11 w-7 rounded-full glass-panel-elevated flex items-center justify-center group-focus-visible:ring-2 group-focus-visible:ring-[var(--accent)]">
            <GripVertical
              className="h-4 w-4 text-[var(--accent)]"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
