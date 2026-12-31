"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  KeyRound,
  Lock,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import {
  ARTIFACTS,
  ARTIFACT_CATEGORIES,
  type ArtifactCategory,
} from "@/data/portfolio";
import { usePortfolio } from "./PortfolioContext";
import { ScrambleText } from "./ScrambleText";
import { SignalNoiseSlider } from "./SignalNoiseSlider";
import { TiltCard } from "./TiltCard";
import { TopologyCanvas } from "./TopologyCanvas";

export function ArtifactsSection() {
  const { lens, lensGeneration, triggerClick } = usePortfolio();
  const [activeCategory, setActiveCategory] =
    useState<ArtifactCategory>("ALL");

  const visibleArtifacts =
    activeCategory === "ALL"
      ? ARTIFACTS
      : ARTIFACTS.filter((a) => a.categories.includes(activeCategory));

  const handleCategoryChange = (cat: ArtifactCategory) => {
    if (cat === activeCategory) return;
    triggerClick("tick");
    setActiveCategory(cat);
  };

  return (
    <section
      id="artifacts"
      aria-labelledby="artifacts-heading"
      className="relative"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8 sm:mb-10">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.14em] uppercase text-[var(--accent)] mb-3">
              <span className="h-1.5 w-1.5 rounded-full led-accent" aria-hidden="true" />
              <span>SECTION 02</span>
              <span className="text-[var(--muted)]">{"//"}</span>
              <span className="text-[var(--muted)]">
                INTERACTIVE PORTFOLIO DECK
              </span>
            </div>
            <h2
              id="artifacts-heading"
              className="font-syne font-extrabold text-3xl sm:text-5xl leading-[1.03] tracking-[-0.03em] text-[var(--ink)]"
            >
              Deployed Governance Artifacts.
            </h2>
          </div>

          <p className="font-mono text-xs text-[var(--muted)] max-w-md leading-relaxed">
            Live tools, AI permission guardrails, and battle-tested password
            vault work built to help any organization—small or large—see hidden
            access risks and lock them down.
          </p>
        </div>

        {/* Sleek Illuminated Glass Pill Category Filters */}
        <div
          role="tablist"
          aria-label="Filter governance artifacts"
          className="flex flex-wrap items-center gap-2.5 mb-8"
        >
          {ARTIFACT_CATEGORIES.map((category) => {
            const isActive = activeCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleCategoryChange(category.id)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-[11px] font-semibold tracking-[0.08em] uppercase cursor-pointer transition-all duration-200 hover:-translate-y-0.5 active:translate-y-[1px] ${
                  isActive
                    ? "glass-panel-elevated text-[var(--ink)] border-[var(--accent)]/65 shadow-[var(--pill-shadow)]"
                    : "glass-pill text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full transition-all ${
                    isActive ? "led-accent" : "bg-[var(--muted)]/40"
                  }`}
                  aria-hidden="true"
                />
                <span>{category.label}</span>
              </button>
            );
          })}
        </div>

        {/* Portfolio Deck Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {visibleArtifacts.map((artifact) => {
            const isFlagship = artifact.id === "glassbox";
            return (
              <TiltCard
                key={artifact.id}
                maxTilt={isFlagship ? 1.1 : 2.2}
                className={isFlagship ? "lg:col-span-2" : "flex"}
              >
                <article className="w-full glass-panel rounded-3xl overflow-hidden flex flex-col justify-between">
                  {/* Top HUD Status Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--glass-border)] px-5 sm:px-7 py-3.5">
                    <span className="font-mono text-[11px] font-bold tracking-[0.12em] uppercase text-[var(--accent)]">
                      {artifact.code}
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-full glass-recessed px-3 py-1 font-mono text-[10px] tracking-[0.12em] uppercase text-[var(--muted)]">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isFlagship ? "led-signal" : "led-accent"
                        }`}
                        aria-hidden="true"
                      />
                      {artifact.status}
                    </span>
                  </div>

                  {/* Main Card Body */}
                  <div className="p-5 sm:p-7 flex-1 flex flex-col gap-6">
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                      <div className="max-w-3xl">
                        <h3 className="font-heading font-bold text-2xl sm:text-[1.85rem] leading-[1.12] tracking-[-0.025em] text-[var(--ink)] mb-3">
                          {artifact.title}
                        </h3>

                        <p
                          key={`${artifact.id}-${lens}`}
                          className="lens-animate text-[15px] leading-[1.72] text-[var(--muted)]"
                        >
                          {artifact.description[lens]}
                        </p>
                      </div>

                      {artifact.liveUrl && (
                        <a
                          href={artifact.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => triggerClick("tick")}
                          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 font-mono text-[11px] font-bold tracking-[0.09em] uppercase text-[var(--accent-ink)] shadow-[var(--accent-glow)] transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-[1px] shrink-0 self-start"
                        >
                          <span>{artifact.liveLabel}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>

                    {/* Tag Strip with ScrambleText Declassification */}
                    <div className="flex flex-wrap gap-2">
                      {artifact.tags.map((tag) => (
                        <span
                          key={tag}
                          className="glass-recessed rounded-full px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.1em] uppercase text-[var(--ink)]"
                        >
                          <ScrambleText text={tag} triggerKey={lensGeneration} />
                        </span>
                      ))}
                    </div>

                    {/* CARD 01 FLAGSHIP: Signal-to-Noise Split Slider + Mini 3D Topology Preview */}
                    {artifact.id === "glassbox" && (
                      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 pt-1 items-stretch">
                        <div className="xl:col-span-7">
                          <SignalNoiseSlider />
                        </div>
                        <div className="xl:col-span-5">
                          <TopologyCanvas />
                        </div>
                      </div>
                    )}

                    {/* CARD 02: Expandable Architecture Drawer (RFC 8693 & HITL) */}
                    {artifact.id === "mcp-oauth-guardrails" && (
                      <details
                        data-no-tilt="true"
                        className="editorial-drawer group glass-recessed rounded-2xl overflow-hidden mt-auto"
                        onToggle={() => triggerClick("drawer")}
                      >
                        <summary className="flex items-center justify-between gap-3 px-4 py-3.5 font-mono text-xs font-semibold tracking-[0.08em] uppercase text-[var(--ink)] hover:bg-[var(--glass)]">
                          <span className="inline-flex items-center gap-2">
                            <ChevronDown
                              className="h-4 w-4 text-[var(--accent)] transition-transform group-open:rotate-180"
                              aria-hidden="true"
                            />
                            <span>
                              INSPECT ARCHITECTURE DRAWER {"//"} RFC 8693 &amp; HITL GATES
                            </span>
                          </span>
                          <span className="text-[10px] text-[var(--muted)] hidden sm:inline">
                            SPEC v2.4
                          </span>
                        </summary>

                        <div className="border-t border-[var(--glass-border)] p-4 sm:p-5 space-y-5">
                          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                            {[
                              {
                                step: "01",
                                title: "Human Principal",
                                detail: "Entra ID OIDC JWT (Session Scoped)",
                                icon: UserCheck,
                              },
                              {
                                step: "02",
                                title: "RFC 8693 Exchange",
                                detail: "Downscoped aud + act agent claim (TTL 5m)",
                                icon: KeyRound,
                              },
                              {
                                step: "03",
                                title: "HITL Gate",
                                detail: "Cryptographic sign-off on write/delete calls",
                                icon: ShieldCheck,
                              },
                              {
                                step: "04",
                                title: "MCP Tool Server",
                                detail: "Deny-by-default manifest enforcement",
                                icon: Lock,
                              },
                            ].map((node, i) => {
                              const NodeIcon = node.icon;
                              return (
                                <div
                                  key={node.step}
                                  className="relative glass-panel rounded-xl p-3 flex flex-col gap-1.5"
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="font-mono text-[10px] font-bold text-[var(--accent)]">
                                      GATE {node.step}
                                    </span>
                                    <NodeIcon
                                      className="h-3.5 w-3.5 text-[var(--muted)]"
                                      aria-hidden="true"
                                    />
                                  </div>
                                  <div className="font-mono text-xs font-semibold text-[var(--ink)]">
                                    {node.title}
                                  </div>
                                  <p className="text-[11px] leading-snug text-[var(--muted)]">
                                    {node.detail}
                                  </p>
                                  {i < 3 && (
                                    <ArrowRight
                                      className="hidden sm:block absolute -right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--accent)] z-10"
                                      aria-hidden="true"
                                    />
                                  )}
                                </div>
                              );
                            })}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                            <div className="glass-panel rounded-xl p-3.5">
                              <div className="font-mono text-[11px] font-semibold uppercase text-[var(--accent)]">
                                {lens === "plain"
                                  ? "Short-Lived, Scoped Passes (RFC 8693)"
                                  : "Token Downscoping (RFC 8693)"}
                              </div>
                              <p className="text-xs text-[var(--muted)] mt-1 leading-relaxed">
                                {lens === "plain"
                                  ? "AI assistants never get permanent master keys. Every tool action uses a temporary 5-minute pass limited to one specific job—and logs which human started it."
                                  : "Agents never inherit broad user refresh tokens. Every MCP tool invocation receives a single-audience, least-privilege token embedding both sub and act provenance claims."}
                              </p>
                            </div>
                            <div className="glass-panel rounded-xl p-3.5">
                              <div className="font-mono text-[11px] font-semibold uppercase text-[var(--signal)]">
                                {lens === "plain"
                                  ? "Human Approval Before Risky Changes"
                                  : "Human-in-the-Loop (HITL) Interlock"}
                              </div>
                              <p className="text-xs text-[var(--muted)] mt-1 leading-relaxed">
                                {lens === "plain"
                                  ? "Before an AI tool can export customer files, change settings, or delete records, it pauses and shows a plain-English summary for a real person to approve."
                                  : "High-risk MCP actions (external egress, policy edits, bulk exports) pause execution and render a plain-English impact card for explicit operator approval before commit."}
                              </p>
                            </div>
                          </div>
                        </div>
                      </details>
                    )}

                    {/* CARD 03: Expandable Delivery Case Study Drawer */}
                    {artifact.id === "enterprise-iam-vault" && (
                      <details
                        data-no-tilt="true"
                        className="editorial-drawer group glass-recessed rounded-2xl overflow-hidden mt-auto"
                        onToggle={() => triggerClick("drawer")}
                      >
                        <summary className="flex items-center justify-between gap-3 px-4 py-3.5 font-mono text-xs font-semibold tracking-[0.08em] uppercase text-[var(--ink)] hover:bg-[var(--glass)]">
                          <span className="inline-flex items-center gap-2">
                            <ChevronDown
                              className="h-4 w-4 text-[var(--accent)] transition-transform group-open:rotate-180"
                              aria-hidden="true"
                            />
                            <span>
                              INSPECT DELIVERY CASE STUDY {"//"} VAULT &amp; CUTOVERS
                            </span>
                          </span>
                          <span className="text-[10px] text-[var(--muted)] hidden sm:inline">
                            PMP LEDGER
                          </span>
                        </summary>

                        <div className="border-t border-[var(--glass-border)] p-4 sm:p-5 space-y-4">
                          <div className="grid grid-cols-3 gap-2.5">
                            <div className="glass-panel rounded-xl p-3">
                              <div className="font-mono text-base sm:text-lg font-bold text-[var(--signal)]">
                                0
                              </div>
                              <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--muted)] mt-0.5">
                                CUTOVER OUTAGES
                              </div>
                            </div>
                            <div className="glass-panel rounded-xl p-3">
                              <div className="font-mono text-base sm:text-lg font-bold text-[var(--accent)]">
                                24h
                              </div>
                              <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--muted)] mt-0.5">
                                DYNAMIC LEASE TTL
                              </div>
                            </div>
                            <div className="glass-panel rounded-xl p-3">
                              <div className="font-mono text-base sm:text-lg font-bold text-[var(--ink)]">
                                100%
                              </div>
                              <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--muted)] mt-0.5">
                                AUDIT TRACEABILITY
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2.5 text-xs leading-relaxed text-[var(--muted)]">
                            <div className="glass-panel rounded-xl p-3.5">
                              <span className="font-mono font-semibold uppercase text-[var(--accent)] block mb-0.5">
                                {lens === "plain"
                                  ? "Automatic Password & Key Rotation"
                                  : "Secrets Rotation Architecture"}
                              </span>
                              {lens === "plain"
                                ? "Replaced hardcoded logins and shared spreadsheets with secure HashiCorp Vault and CyberArk vaults—so sensitive passwords rotate automatically on a schedule."
                                : "Migrated legacy application-tier static service credentials into HashiCorp Vault dynamic secret engines and CyberArk PAM safes, establishing clear namespace taxonomies by LOB, environment, and risk tier."}
                            </div>
                            <div className="glass-panel rounded-xl p-3.5">
                              <span className="font-mono font-semibold uppercase text-[var(--signal)] block mb-0.5">
                                {lens === "plain"
                                  ? "Zero-Downtime Upgrades & Audit Readiness"
                                  : "Multi-Team Infrastructure Cutovers & UAT Governance"}
                              </span>
                              {lens === "plain"
                                ? "Guided IT, software, and compliance teams through clear step-by-step checklists and testing gates—delivering clean audit records without interrupting daily operations."
                                : "Directed cross-functional IAM, application engineering, and compliance teams through phased cutover runbooks and structured SharePoint UAT validation gates—delivering verifiable audit sign-offs with zero production disruption."}
                            </div>
                          </div>
                        </div>
                      </details>
                    )}
                  </div>
                </article>
              </TiltCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
