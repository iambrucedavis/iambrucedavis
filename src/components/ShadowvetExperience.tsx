"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Radar,
  RotateCcw,
  Shield,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Terminal,
  X,
} from "lucide-react";
import {
  computeSimulatedRisk,
  formatExecutiveBriefMarkdown,
  formatMitreTagForLens,
  formatSeverityLabel,
  getRiskTierLabel,
  getScoreBreakdown,
  getScoreVerdict,
  getShortCode,
  getVendorRiskAxes,
  getVendorTabLabel,
  SHADOWVET_FRAMEWORK,
  SHADOWVET_VENDORS,
  type OsintSeverity,
  type ShadowvetVendor,
  type VendorRiskAxes,
  type VendorVerdict,
} from "@/lib/shadowvet";
import { AnimatedStencil } from "./AnimatedStencil";
import { usePortfolio } from "./PortfolioContext";
import { ShadowvetRiskRadar } from "./ShadowvetRiskRadar";

interface CustomRiskFactor {
  id: string;
  label: string;
  detail: string;
  points: number;
  axis: keyof VendorRiskAxes;
  severity: OsintSeverity;
  mitre: string;
  guardrail: string;
}

const CUSTOM_RISK_FACTORS: CustomRiskFactor[] = [
  {
    id: "broad-oauth",
    label: "Tenant-Wide Mail / Calendar OAuth Scopes",
    detail: "Requests Mail.ReadWrite, Calendars.ReadWrite, or offline_access across users.",
    points: 26,
    axis: "oauthScope",
    severity: "CRITICAL",
    mitre: "MITRE ATT&CK T1528 (Steal Application Access Token)",
    guardrail: "Restrict Entra ID app consent to admin approval and scope to read-only sandbox mailboxes.",
  },
  {
    id: "no-zdr",
    label: "No Zero-Data-Retention (ZDR) / Trains on Customer Prompts",
    detail: "Default terms retain transcripts, files, or prompts for secondary model training.",
    points: 22,
    axis: "zdrPolicy",
    severity: "CRITICAL",
    mitre: "MITRE ATLAS AML.T0024 (Exfiltration via ML Inference API)",
    guardrail: "Require signed Enterprise Zero-Data-Retention DPA before pilot approval.",
  },
  {
    id: "no-soc2",
    label: "No Verified SOC 2 Type II or ISO 42001 Attestation",
    detail: "Young vendor or missing independent security audit and vulnerability disclosure program.",
    points: 18,
    axis: "compliance",
    severity: "HIGH",
    mitre: "NIST AI RMF GOVERN 6.1 (Third-Party AI Governance)",
    guardrail: "Mandate independent penetration test summary and SOC 2 Type II bridge letter.",
  },
  {
    id: "unlisted-subproc",
    label: "Unlisted Offshore Inference Sub-Processors",
    detail: "Routes prompts or recordings through opaque third-party LLM APIs outside data residency.",
    points: 16,
    axis: "subProcessors",
    severity: "HIGH",
    mitre: "NIST AI RMF MAP 4.1 (Third-Party Supply-Chain Risk)",
    guardrail: "Require full sub-processor disclosure and single-region US/EU inference pinning.",
  },
  {
    id: "agent-shell",
    label: "Autonomous Tool / Shell Execution Without HITL",
    detail: "Agent can write files, invoke webhooks, or run terminal commands without user approval.",
    points: 18,
    axis: "agentAutonomy",
    severity: "CRITICAL",
    mitre: "MITRE ATLAS AML.T0051 (Indirect Prompt Injection & Tool Abuse)",
    guardrail: "Disable autonomous write/shell tools and enforce mandatory human-in-the-loop gates.",
  },
];

function getVerdictStampClasses(verdict: VendorVerdict): string {
  switch (verdict) {
    case "BLOCK":
      return "border-[var(--crimson)] text-[#FF6B7D] bg-[var(--crimson-soft)] shadow-[0_0_18px_-6px_rgba(239,35,60,0.6)]";
    case "APPROVE WITH GUARDRAILS":
      return "border-[var(--gold)] text-[var(--gold-ink)] bg-[var(--gold-soft)]";
    case "APPROVE":
      return "border-[var(--contained)] text-[#34D399] bg-[var(--contained-soft)] shadow-[0_0_18px_-6px_rgba(16,185,129,0.5)]";
  }
}

function getSeverityClasses(severity: OsintSeverity): {
  badge: string;
  dot: string;
} {
  switch (severity) {
    case "CRITICAL":
      return {
        badge: "bg-[var(--crimson)] text-white",
        dot: "bg-[var(--crimson)]",
      };
    case "HIGH":
      return {
        badge: "bg-[var(--crimson-soft)] text-[#FF6B7D]",
        dot: "bg-[var(--crimson)]",
      };
    case "MEDIUM":
      return {
        badge: "bg-[var(--gold-soft)] text-[var(--gold-ink)]",
        dot: "bg-[var(--gold)]",
      };
    case "LOW":
      return {
        badge: "bg-[var(--contained-soft)] text-[#34D399]",
        dot: "bg-[var(--contained)]",
      };
  }
}

function legacyCopyText(text: string): boolean {
  const prev = document.activeElement as HTMLElement | null;
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.cssText = "position:fixed;top:0;left:0;opacity:0;";
  document.body.appendChild(field);
  field.select();
  try {
    return document.execCommand("copy");
  } finally {
    field.remove();
    prev?.focus({ preventScroll: true });
  }
}

export function ShadowvetExperience() {
  const { lens, setLens } = usePortfolio();

  // 0..2 = preset vendors, 3 = custom quick triage calculator
  const [selectedTab, setSelectedTab] = useState<number>(0);
  const [checkedByVendor, setCheckedByVendor] = useState<
    Record<string, number[]>
  >({});

  // Custom Triage State
  const [customVendorName, setCustomVendorName] = useState<string>("Acme AI NoteTaker");
  const [activeRiskIds, setActiveRiskIds] = useState<string[]>([
    "broad-oauth",
    "no-zdr",
    "unlisted-subproc",
  ]);

  // Clipboard toast state
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">(
    "idle"
  );
  const [toastMessage, setToastMessage] = useState<string>("");
  const lastAnnouncementRef = useRef<string>("");
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get("vendor");
    if (!requested) return;
    if (requested === "custom") {
      const raf = requestAnimationFrame(() => setSelectedTab(3));
      return () => cancelAnimationFrame(raf);
    }
    const matchIdx = SHADOWVET_VENDORS.findIndex((v) => v.id === requested);
    if (matchIdx >= 0) {
      const raf = requestAnimationFrame(() => setSelectedTab(matchIdx));
      return () => cancelAnimationFrame(raf);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const isCustomMode = selectedTab === 3;

  // Build synthetic vendor object for Custom Quick Triage mode
  const customSynthesis = useMemo(() => {
    const activeFactors = CUSTOM_RISK_FACTORS.filter((f) =>
      activeRiskIds.includes(f.id)
    );
    const score = Math.min(
      98,
      Math.max(
        10,
        10 + activeFactors.reduce((acc, f) => acc + f.points, 0)
      )
    );
    const verdict = getScoreVerdict(score);

    const axes: VendorRiskAxes = {
      oauthScope: activeRiskIds.includes("broad-oauth") ? 90 : 18,
      zdrPolicy: activeRiskIds.includes("no-zdr") ? 88 : 16,
      compliance: activeRiskIds.includes("no-soc2") ? 82 : 18,
      subProcessors: activeRiskIds.includes("unlisted-subproc") ? 80 : 16,
      agentAutonomy: activeRiskIds.includes("agent-shell") ? 88 : 20,
    };

    const vendorObj: ShadowvetVendor = {
      id: "v-custom-triage",
      codename: "DOSSIER // CUSTOM",
      vendorName: customVendorName.trim() || "Candidate AI Tool",
      category: "Custom Shadow AI Quick Triage",
      requestedBy: "Interactive Intake Assessment",
      verdict,
      riskScore: score,
      executiveSummary:
        verdict === "BLOCK"
          ? `${customVendorName.trim() || "This candidate tool"} exhibits critical data-retention or OAuth exposure signals (${activeFactors.length} active flags) and should be blocked until enterprise controls are verified.`
          : verdict === "APPROVE WITH GUARDRAILS"
            ? `${customVendorName.trim() || "This candidate tool"} shows moderate exposure (${activeFactors.length} flags) and can proceed to limited pilot only under enforced ZDR and least-privilege scopes.`
            : `${customVendorName.trim() || "This candidate tool"} presents low baseline exposure with no critical OAuth or retention flags—suitable for standard SSO onboarding.`,
      technicalSummary:
        activeFactors.length > 0
          ? `Active exposure vectors: ${activeFactors.map((f) => f.label).join("; ")}. Computed composite index ${score}/100 under NIST AI RMF 1.0 & ATT&CK weighting.`
          : "Zero critical OAuth, ZDR, or autonomous execution flags selected. Baseline composite risk index 10/100.",
      osintSignals: activeFactors.map((f) => ({
        source: f.label,
        finding: f.detail,
        severity: f.severity,
      })),
      permissionBlastRadius: activeFactors.map((f) => ({
        scope: f.label,
        risk: f.detail,
        mitreMapping: f.mitre,
      })),
      guardrails:
        activeFactors.length > 0
          ? activeFactors.map((f) => f.guardrail)
          : ["Enforce Entra ID SSO with Conditional Access device compliance."],
    };

    return { vendorObj, axes, activeFactors };
  }, [activeRiskIds, customVendorName]);

  const vendor = isCustomMode
    ? customSynthesis.vendorObj
    : (SHADOWVET_VENDORS[selectedTab] ?? SHADOWVET_VENDORS[0]);

  const checkedIndices = isCustomMode ? [] : (checkedByVendor[vendor.id] ?? []);
  const { baseline, simulated, reduction, ratio, simulatedVerdict } =
    computeSimulatedRisk(vendor, checkedIndices);

  const activeScore = reduction > 0 ? simulated : baseline;
  const activeVerdict = reduction > 0 ? simulatedVerdict : vendor.verdict;
  const verdictShifted = reduction > 0 && simulatedVerdict !== vendor.verdict;

  const { baseline: baselineAxes, current: currentAxes } = isCustomMode
    ? { baseline: customSynthesis.axes, current: customSynthesis.axes }
    : getVendorRiskAxes(vendor, ratio);

  const scoreBreakdown = isCustomMode
    ? [
        {
          label: "OAuth & API Scope Blast Radius",
          points: Math.round(customSynthesis.axes.oauthScope * 0.35),
          max: 35,
        },
        {
          label: "AI Governance, ZDR & Autonomy",
          points: Math.round(
            ((customSynthesis.axes.zdrPolicy + customSynthesis.axes.agentAutonomy) / 2) *
              0.35
          ),
          max: 35,
        },
        {
          label: "OSINT Posture & Compliance",
          points: Math.round(
            ((customSynthesis.axes.compliance + customSynthesis.axes.subProcessors) / 2) *
              0.3
          ),
          max: 30,
        },
      ]
    : getScoreBreakdown(vendor, ratio);

  const gaugeColorVar =
    activeScore >= 70
      ? "var(--alert)"
      : activeScore >= 35
        ? "var(--warning)"
        : "var(--contained)";

  const handleSelectTab = (idx: number) => {
    if (idx === selectedTab) return;
    setSelectedTab(idx);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      const nextId = idx === 3 ? "custom" : SHADOWVET_VENDORS[idx]?.id;
      if (nextId) {
        url.searchParams.set("vendor", nextId);
        window.history.replaceState(null, "", `${url.pathname}${url.search}`);
      }
    }
  };

  const handleToggleGuardrail = (guardrailIdx: number) => {
    setCheckedByVendor((prev) => {
      const current = prev[vendor.id] ?? [];
      const exists = current.includes(guardrailIdx);
      const next = exists
        ? current.filter((i) => i !== guardrailIdx)
        : [...current, guardrailIdx].sort((a, b) => a - b);
      return { ...prev, [vendor.id]: next };
    });
  };

  const handleToggleCustomFactor = (factorId: string) => {
    setActiveRiskIds((prev) =>
      prev.includes(factorId)
        ? prev.filter((id) => id !== factorId)
        : [...prev, factorId]
    );
  };

  const handleResetGuardrails = () => {
    if (checkedIndices.length === 0) return;
    setCheckedByVendor((prev) => ({ ...prev, [vendor.id]: [] }));
  };

  const handleCopyBrief = async () => {
    const markdown = formatExecutiveBriefMarkdown(vendor, checkedIndices, lens);

    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(markdown);
        ok = true;
      } else {
        ok = legacyCopyText(markdown);
      }
    } catch {
      ok = legacyCopyText(markdown);
    }

    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }

    let message = ok
      ? `Copied ${getShortCode(vendor.codename)} (${vendor.vendorName}) Markdown brief to clipboard`
      : "Copy failed — check browser clipboard permissions";
    if (message === lastAnnouncementRef.current) {
      message += "\u00A0";
    }
    lastAnnouncementRef.current = message;

    setCopyStatus(ok ? "copied" : "failed");
    setToastMessage(message);

    toastTimerRef.current = window.setTimeout(() => {
      setCopyStatus("idle");
      setToastMessage("");
    }, 3000);
  };

  const dismissToast = () => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setCopyStatus("idle");
    setToastMessage("");
  };

  return (
    <div
      id="top"
      className="mx-auto max-w-[1240px] px-4 sm:px-8 py-8 sm:py-12 space-y-10"
    >
      {/* Top Bar: Breadcrumb + Clean Codename/Subtitle + Stencil Accent + Audience Toggle */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-7 border-b border-[var(--border-strong)]">
        <div className="flex items-start gap-5">
          <div className="hidden sm:block w-16 h-16 shrink-0 mt-1 rounded-[2px] border border-[var(--crimson)]/30 bg-[#0B0D13] p-1.5">
            <AnimatedStencil
              variant="shadowvet"
              src="/stencils/shadowvet-mug.png"
              alt="ShadowVet coffee mug stencil"
              compact
              className="h-full w-full"
            />
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] font-semibold tracking-[0.11em] uppercase">
              <Link
                href="/#projects"
                className="inline-flex items-center gap-1.5 text-[var(--muted)] hover:text-[var(--crimson)]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>All Projects</span>
              </Link>
              <span className="text-[var(--border-strong)]" aria-hidden="true">
                /
              </span>
              <span className="text-[var(--crimson)]">
                PROJECT 02 {"//"} SHADOW AI &amp; OSINT VENDOR TRIAGE
              </span>
            </div>

            <div className="space-y-0.5">
              <h1 className="font-display font-bold text-4xl sm:text-5xl leading-[1.02] tracking-[-0.035em] text-[var(--ink)]">
                SHADOWVET
              </h1>
              <p className="font-display font-semibold text-lg sm:text-xl tracking-[-0.015em] text-[var(--muted)]">
                Shadow AI &amp; SaaS Vendor Risk Intelligence Dossier
              </p>
            </div>
          </div>
        </div>

        {/* Synchronized [ EXECUTIVE | TECHNICAL ] Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <span className="font-mono text-[11px] font-semibold tracking-[0.1em] uppercase text-[var(--muted)] hidden sm:inline">
            AUDIENCE
          </span>
          <div
            role="radiogroup"
            aria-label="Dossier Audience Framing"
            className="inline-flex items-center rounded-[2px] border border-[var(--border)] bg-[var(--surface)] p-0.5"
          >
            <button
              type="button"
              role="radio"
              aria-checked={lens === "executive"}
              onClick={() => setLens("executive")}
              className={`rounded-[2px] px-3.5 py-1.5 text-xs font-semibold tracking-[0.06em] uppercase cursor-pointer transition-colors ${
                lens === "executive"
                  ? "bg-[var(--crimson)] text-white"
                  : "text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              Executive
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={lens === "technical"}
              onClick={() => setLens("technical")}
              className={`rounded-[2px] px-3.5 py-1.5 text-xs font-semibold tracking-[0.06em] uppercase cursor-pointer transition-colors ${
                lens === "technical"
                  ? "bg-[var(--crimson)] text-white"
                  : "text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              Technical
            </button>
          </div>
        </div>
      </div>

      {/* 4-Tab Vendor Selector Strip (3 Preset Dossiers + 1 Live Custom Triage Calculator) */}
      <div
        role="tablist"
        aria-label="Shadow AI vendor dossiers and custom triage"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5"
      >
        {SHADOWVET_VENDORS.map((item, idx) => {
          const active = idx === selectedTab;
          const scoreColor =
            item.riskScore >= 70
              ? "text-[var(--alert)]"
              : item.riskScore >= 35
                ? "text-[var(--warning)]"
                : "text-[var(--contained)]";

          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectTab(idx)}
              className={`group text-left rounded-[2px] px-4 py-4 flex flex-col justify-between gap-3 cursor-pointer border transition-all ${
                active
                  ? "border-[var(--crimson)] bg-[#151924] shadow-[0_0_24px_-10px_rgba(239,35,60,0.48)]"
                  : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--border-strong)]"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div
                    className={`font-mono text-xs font-bold tracking-[0.04em] uppercase truncate ${
                      active
                        ? "text-[var(--ink)]"
                        : "text-[var(--muted)] group-hover:text-[var(--ink)]"
                    }`}
                  >
                    {getVendorTabLabel(item)}
                  </div>
                  <div className="text-xs text-[var(--muted)] truncate mt-0.5">
                    {item.category}
                  </div>
                </div>

                <span
                  className={`shrink-0 inline-flex items-baseline gap-1 rounded-[2px] bg-[var(--surface)] px-2 py-0.5 font-mono text-[11px] font-bold ${scoreColor}`}
                >
                  <span>{item.riskScore}</span>
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-none border-[1.5px] px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.1em] uppercase ${getVerdictStampClasses(
                    item.verdict
                  )}`}
                >
                  {item.verdict === "BLOCK" ? (
                    <ShieldAlert className="h-3 w-3 shrink-0" aria-hidden="true" />
                  ) : item.verdict === "APPROVE" ? (
                    <ShieldCheck className="h-3 w-3 shrink-0" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
                  )}
                  <span className="truncate">{item.verdict}</span>
                </span>
              </div>
            </button>
          );
        })}

        {/* Tab 04: Interactive Custom Quick-Triage Calculator */}
        <button
          type="button"
          role="tab"
          aria-selected={isCustomMode}
          onClick={() => handleSelectTab(3)}
          className={`group text-left rounded-[2px] px-4 py-4 flex flex-col justify-between gap-3 cursor-pointer border transition-all ${
            isCustomMode
              ? "border-[var(--crimson)] bg-[var(--card)] shadow-[var(--card-shadow)]"
              : "border-dashed border-[var(--border-strong)] bg-[var(--bg)] hover:bg-[var(--card)]"
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold tracking-[0.04em] uppercase text-[var(--crimson)]">
                <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>SV-CUSTOM: TRIAGE</span>
              </div>
              <div className="text-xs text-[var(--muted)] truncate mt-0.5">
                Score any AI tool live
              </div>
            </div>
            <span className="shrink-0 rounded-[2px] bg-[var(--crimson-soft)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--crimson)]">
              LIVE
            </span>
          </div>

          <div className="font-mono text-[10px] font-semibold tracking-[0.09em] uppercase text-[var(--muted)]">
            INTERACTIVE CALCULATOR →
          </div>
        </button>
      </div>

      {/* Main Risk Exposure & 5-Axis Radar Stage */}
      <section
        aria-label="Vendor Risk Exposure and 5-Axis Radar"
        className="rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] p-6 sm:p-8 lg:p-9 shadow-[var(--card-shadow)]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left 7 Columns: Risk Gauge, Live Verdict Transition & Summary */}
          <div className="lg:col-span-7 space-y-6">
            {/* Dossier Identity + Live Verdict Stamp */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.1em] uppercase text-[var(--muted)]">
                <span className="text-[var(--crimson)] font-bold">
                  {vendor.codename}
                </span>
                <span aria-hidden="true">/</span>
                <span>{vendor.requestedBy}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {verdictShifted && (
                  <>
                    <span className="rounded-none border border-[var(--border-strong)] px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.1em] uppercase text-[var(--muted)] line-through">
                      {vendor.verdict}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-[var(--contained)]" aria-hidden="true" />
                  </>
                )}
                <span
                  key={`verdict-${vendor.id}-${activeVerdict}`}
                  className={`lens-animate inline-flex items-center gap-1.5 rounded-none border-2 px-3 py-1 font-mono text-[11px] font-bold tracking-[0.12em] uppercase ${getVerdictStampClasses(
                    activeVerdict
                  )}`}
                >
                  {activeVerdict}
                </span>
              </div>
            </div>

            {/* Animated Horizontal Risk Exposure Gauge (0–100) */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <div className="font-mono text-[11px] font-semibold tracking-[0.1em] uppercase text-[var(--muted)]">
                    RISK EXPOSURE INDEX (0–100)
                  </div>
                  <div className="flex flex-wrap items-baseline gap-3 mt-1">
                    <span
                      className="font-display font-bold text-4xl sm:text-5xl tracking-[-0.04em] leading-none transition-colors duration-300"
                      style={{ color: gaugeColorVar }}
                    >
                      {activeScore}
                    </span>
                    <span className="font-mono text-xs font-semibold text-[var(--muted)]">
                      / 100
                    </span>

                    {reduction > 0 && (
                      <span className="lens-animate inline-flex items-center gap-1 rounded-[2px] bg-[var(--contained-soft)] px-2.5 py-0.5 font-mono text-[10.5px] font-bold tracking-[0.07em] uppercase text-[var(--contained)]">
                        −{reduction} PTS SIMULATED (BASE {baseline})
                      </span>
                    )}
                  </div>
                </div>

                <span
                  key={`tier-${vendor.id}-${activeScore}-${lens}`}
                  className="lens-animate font-mono text-[11px] font-bold tracking-[0.08em] uppercase text-[var(--ink)]"
                >
                  {getRiskTierLabel(activeScore, lens)}
                </span>
              </div>

              {/* Gauge Track */}
              <div
                role="meter"
                aria-label={`${vendor.vendorName} risk exposure score`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={activeScore}
                aria-valuetext={`${activeScore} out of 100 — ${activeVerdict}`}
                className="relative h-3.5 w-full rounded-[2px] bg-[var(--surface)] overflow-hidden"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-[35%] w-px bg-[var(--border-strong)] z-20"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-[70%] w-px bg-[var(--border-strong)] z-20"
                />

                {reduction > 0 && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 opacity-25 transition-[width] duration-500 ease-out"
                    style={{
                      width: `${baseline}%`,
                      backgroundColor:
                        baseline >= 70
                          ? "var(--alert)"
                          : baseline >= 35
                            ? "var(--warning)"
                            : "var(--contained)",
                    }}
                  />
                )}

                <div
                  className="relative z-10 h-full rounded-[2px] transition-[width,background-color] duration-500 ease-out"
                  style={{
                    width: `${activeScore}%`,
                    backgroundColor: gaugeColorVar,
                  }}
                />
              </div>

              <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.09em] uppercase text-[var(--muted)]">
                <span>00 · CLEARED</span>
                <span className="hidden sm:inline">35 · GUARDRAILS</span>
                <span>70 · BLOCK</span>
                <span>100</span>
              </div>
            </div>

            {/* Dual-Audience Summary */}
            <div className="pt-4 border-t border-[var(--border)] space-y-2.5">
              <div className="flex items-center justify-between gap-2 font-mono text-[11px] font-bold tracking-[0.1em] uppercase">
                <span className="inline-flex items-center gap-1.5 text-[var(--ink)]">
                  {lens === "technical" ? (
                    <Terminal className="h-3.5 w-3.5 text-[var(--crimson)]" aria-hidden="true" />
                  ) : (
                    <Shield className="h-3.5 w-3.5 text-[var(--crimson)]" aria-hidden="true" />
                  )}
                  <span>
                    {lens === "executive"
                      ? "Executive Risk Summary"
                      : "Technical Telemetry Summary"}
                  </span>
                </span>
                <span className="text-[var(--muted)] font-medium hidden sm:inline">
                  {SHADOWVET_FRAMEWORK}
                </span>
              </div>

              <p
                key={`summary-${vendor.id}-${lens}-${activeScore}`}
                className="lens-animate font-display font-semibold text-lg sm:text-[1.25rem] leading-[1.45] tracking-[-0.015em] text-[var(--ink)]"
              >
                {lens === "executive"
                  ? vendor.executiveSummary
                  : vendor.technicalSummary}
              </p>
            </div>
          </div>

          {/* Right 5 Columns: Data-Driven 5-Axis Editorial Risk Radar */}
          <div className="lg:col-span-5">
            <ShadowvetRiskRadar
              codename={getShortCode(vendor.codename)}
              vendorName={vendor.vendorName}
              baselineAxes={baselineAxes}
              currentAxes={currentAxes}
              activeScore={activeScore}
              hasMitigation={reduction > 0}
            />
          </div>
        </div>
      </section>

      {/* Bottom Analytical Grid (Custom Calculator OR Balanced 2-Column Preset Dossier) */}
      {isCustomMode ? (
        <section
          aria-label="Custom Shadow AI Triage Calculator"
          className="grid grid-cols-1 lg:grid-cols-12 gap-10"
        >
          <div className="lg:col-span-7 space-y-5">
            <div className="pb-3 border-b border-[var(--border-strong)] space-y-1">
              <div className="font-mono text-[11px] font-bold tracking-[0.12em] uppercase text-[var(--crimson)]">
                01 {"//"} CUSTOM INTAKE ASSESSMENT
              </div>
              <h2 className="font-display font-bold text-2xl tracking-[-0.02em] text-[var(--ink)]">
                Toggle Observed Vendor Risk Signals
              </h2>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="custom-vendor-name"
                className="block font-mono text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--muted)]"
              >
                Candidate AI / SaaS Tool Name
              </label>
              <input
                id="custom-vendor-name"
                type="text"
                value={customVendorName}
                onChange={(e) => setCustomVendorName(e.target.value)}
                placeholder="e.g. Acme AI Meeting Assistant"
                className="w-full rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] px-3.5 py-2.5 text-sm font-medium text-[var(--ink)]"
              />
            </div>

            <div className="space-y-2.5">
              {CUSTOM_RISK_FACTORS.map((factor) => {
                const active = activeRiskIds.includes(factor.id);
                return (
                  <label
                    key={factor.id}
                    className={`flex items-start gap-3.5 rounded-[2px] border px-4 py-3.5 cursor-pointer transition-colors ${
                      active
                        ? "border-[var(--crimson)]/40 bg-[var(--crimson-soft)]/55"
                        : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={() => handleToggleCustomFactor(factor.id)}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] border-[1.5px] ${
                        active
                          ? "border-[var(--crimson)] bg-[var(--crimson)] text-white"
                          : "border-[var(--border-strong)] bg-[var(--bg)]"
                      }`}
                    >
                      {active && <Check className="h-3 w-3 stroke-[3]" />}
                    </span>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[var(--ink)]">
                          {factor.label}
                        </span>
                        <span className="font-mono text-[11px] font-bold text-[var(--crimson)]">
                          +{factor.points} PTS
                        </span>
                      </div>
                      <p className="text-xs leading-[1.55] text-[var(--muted)]">
                        {factor.detail}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="pb-3 border-b border-[var(--border-strong)] space-y-1">
              <div className="font-mono text-[11px] font-bold tracking-[0.12em] uppercase text-[var(--contained)]">
                02 {"//"} AUTO-GENERATED GUARDRAILS
              </div>
              <h2 className="font-display font-bold text-2xl tracking-[-0.02em] text-[var(--ink)]">
                Required Controls Before Pilot
              </h2>
            </div>

            <ul className="space-y-2.5">
              {vendor.guardrails.map((g, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 rounded-[2px] border border-[var(--border)] bg-[var(--card)] p-3.5 text-sm leading-[1.55] text-[var(--ink-body)]"
                >
                  <ShieldCheck
                    className="h-4 w-4 text-[var(--contained)] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{g}</span>
                </li>
              ))}
            </ul>

            {/* Scoring Formula Card */}
            <div className="rounded-[2px] border border-[var(--border)] bg-[var(--surface)]/65 p-5 space-y-3.5">
              <div className="font-mono text-[11px] font-bold tracking-[0.1em] uppercase text-[var(--ink)]">
                Weighted Score Breakdown
              </div>
              <div className="space-y-3">
                {scoreBreakdown.map((row) => (
                  <div key={row.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[var(--ink-body)]">
                        {row.label}
                      </span>
                      <span className="font-mono font-bold text-[var(--ink)]">
                        {row.points} / {row.max}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[var(--bg)] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.min(100, (row.points / row.max) * 100)}%`,
                          backgroundColor: gaugeColorVar,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section
          aria-label="External OSINT Signals, Scoring Breakdown, and Permission Blast Radius"
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pt-1"
        >
          {/* Left Column: External OSINT Signals + Transparent Weighted Scoring Breakdown */}
          <div className="lg:col-span-5 space-y-9">
            <div className="space-y-5">
              <div className="flex items-baseline justify-between gap-3 pb-3 border-b border-[var(--border-strong)]">
                <div className="space-y-1">
                  <div className="font-mono text-[11px] font-bold tracking-[0.12em] uppercase text-[var(--crimson)]">
                    01 {"//"} EXTERNAL RECONNAISSANCE
                  </div>
                  <h2 className="font-display font-bold text-xl sm:text-2xl tracking-[-0.02em] text-[var(--ink)]">
                    External OSINT Signals
                  </h2>
                </div>
                <span className="font-mono text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--muted)]">
                  {vendor.osintSignals.length} SIGNALS
                </span>
              </div>

              <ul className="divide-y divide-[var(--border)]">
                {vendor.osintSignals.map((signal) => {
                  const sev = getSeverityClasses(signal.severity);
                  return (
                    <li
                      key={`${vendor.id}-${signal.source}`}
                      className="py-4 first:pt-1 last:pb-0 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 font-mono text-[11.5px] font-bold tracking-[0.05em] uppercase text-[var(--ink)]">
                          <span
                            className={`h-2 w-2 rounded-full shrink-0 ${sev.dot}`}
                            aria-hidden="true"
                          />
                          <span>{signal.source}</span>
                        </span>

                        <span
                          key={`sev-${vendor.id}-${signal.source}-${lens}`}
                          className={`lens-animate rounded-[2px] px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.09em] uppercase ${sev.badge}`}
                        >
                          {formatSeverityLabel(signal.severity, lens)}
                        </span>
                      </div>

                      <p className="text-sm leading-[1.62] text-[var(--ink-body)] pl-4">
                        {signal.finding}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Transparent Weighted Scoring Breakdown (Balances Left & Right Column Heights) */}
            <div className="rounded-[2px] border border-[var(--border)] bg-[var(--card)] p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
                <span className="font-mono text-[11px] font-bold tracking-[0.11em] uppercase text-[var(--ink)]">
                  Scoring Methodology
                </span>
                <span className="font-mono text-[10.5px] font-semibold uppercase text-[var(--muted)]">
                  WEIGHTED / 100
                </span>
              </div>

              <div className="space-y-3.5">
                {scoreBreakdown.map((row) => (
                  <div key={row.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[var(--ink-body)]">
                        {row.label}
                      </span>
                      <span className="font-mono font-bold text-[var(--ink)]">
                        {row.points} / {row.max}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[var(--surface)] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500 ease-out"
                        style={{
                          width: `${Math.min(100, (row.points / row.max) * 100)}%`,
                          backgroundColor: gaugeColorVar,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Permission Blast Radius & Interactive Guardrail Simulator */}
          <div className="lg:col-span-7 space-y-9">
            <div className="space-y-5">
              <div className="flex items-baseline justify-between gap-3 pb-3 border-b border-[var(--border-strong)]">
                <div className="space-y-1">
                  <div className="font-mono text-[11px] font-bold tracking-[0.12em] uppercase text-[var(--crimson)]">
                    02 {"//"} OAUTH &amp; AGENT SCOPE AUDIT
                  </div>
                  <h2 className="font-display font-bold text-xl sm:text-2xl tracking-[-0.02em] text-[var(--ink)]">
                    Permission Blast Radius
                  </h2>
                </div>
                <span className="font-mono text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--muted)]">
                  {vendor.permissionBlastRadius.length} SCOPES
                </span>
              </div>

              <ul className="divide-y divide-[var(--border)]">
                {vendor.permissionBlastRadius.map((item) => {
                  const mitre = formatMitreTagForLens(item.mitreMapping, lens);
                  const isAtlas = mitre.framework === "MITRE ATLAS";
                  return (
                    <li
                      key={`${vendor.id}-${item.scope}`}
                      className="py-4 first:pt-1 last:pb-0 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2.5">
                        <span className="font-mono text-xs sm:text-[13px] font-bold text-[var(--ink)]">
                          {item.scope}
                        </span>

                        <span
                          key={`mitre-${vendor.id}-${item.scope}-${lens}`}
                          className={`lens-animate inline-flex items-center gap-1.5 rounded-[2px] px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.07em] uppercase ${
                            isAtlas
                              ? "bg-[var(--crimson-soft)] text-[#FF6B7D]"
                              : "bg-[var(--slate-soft)] text-[var(--slate)]"
                          }`}
                        >
                          <Radar className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>{mitre.label}</span>
                        </span>
                      </div>

                      <p className="text-sm leading-[1.6] text-[var(--ink-body)]">
                        {item.risk}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Interactive Guardrails Checklist */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border-strong)]">
                <div className="space-y-1">
                  <div className="font-mono text-[11px] font-bold tracking-[0.12em] uppercase text-[var(--contained)]">
                    03 {"//"} INTERACTIVE MITIGATION SIMULATOR
                  </div>
                  <h3 className="font-display font-bold text-lg sm:text-xl tracking-[-0.02em] text-[var(--ink)]">
                    Approval Guardrails
                  </h3>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-mono text-[11px] font-bold tracking-[0.08em] uppercase text-[var(--contained)]">
                    {checkedIndices.length} / {vendor.guardrails.length} APPROVED
                  </span>
                  {checkedIndices.length > 0 && (
                    <button
                      type="button"
                      onClick={handleResetGuardrails}
                      className="inline-flex items-center gap-1 rounded-[2px] bg-[var(--surface)] px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.08em] uppercase text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-2.5" role="group" aria-label="Mitigation guardrail controls">
                {vendor.guardrails.map((guardrail, idx) => {
                  const checked = checkedIndices.includes(idx);
                  return (
                    <label
                      key={`${vendor.id}-guardrail-${idx}`}
                      className={`group flex items-start gap-3.5 rounded-[2px] border px-4 py-3.5 cursor-pointer transition-all has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--crimson)] ${
                        checked
                          ? "border-[var(--contained)]/35 bg-[var(--contained-soft)] text-[var(--ink)]"
                          : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--border-strong)] text-[var(--ink)]"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleToggleGuardrail(idx)}
                        className="sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] border-[1.5px] transition-colors ${
                          checked
                            ? "border-[var(--contained)] bg-[var(--contained)] text-white"
                            : "border-[var(--border-strong)] bg-[var(--bg)] group-hover:border-[var(--ink)]"
                        }`}
                      >
                        {checked && <Check className="h-3 w-3 stroke-[3]" />}
                      </span>
                      <span
                        className={`text-sm leading-[1.55] ${
                          checked ? "text-[var(--ink)] font-medium" : "text-[var(--ink-body)]"
                        }`}
                      >
                        {guardrail}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Action Bar: [ COPY EXECUTIVE BRIEF ] + Next Project Link */}
      <section
        aria-label="Dossier Export Actions"
        className="pt-8 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={handleCopyBrief}
            className="primary-cta inline-flex items-center gap-2.5 min-h-[42px] px-5 py-2.5 text-xs font-semibold tracking-[0.09em] uppercase cursor-pointer"
          >
            {copyStatus === "copied" ? (
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>
              {copyStatus === "copied"
                ? "Executive Brief Copied"
                : "Copy Executive Brief"}
            </span>
          </button>

          <span className="text-xs text-[var(--muted)]">
            Exports structured Markdown dossier + active guardrail state
          </span>
        </div>

        <Link
          href="/projects/nightwatch"
          className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.09em] uppercase text-[var(--ink)] hover:text-[var(--crimson)] shrink-0"
        >
          <span>Next: NIGHTWATCH Attack Simulator</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </section>

      {/* Accessible Confirmation Toast */}
      <div
        role="region"
        aria-label="Clipboard notifications"
        className="pointer-events-none fixed bottom-6 right-6 z-50 max-w-sm"
      >
        <div
          role="status"
          aria-live="polite"
          className={`pointer-events-auto flex items-center gap-3 rounded-[2px] px-4 py-3 font-mono text-xs font-semibold shadow-xl transition-opacity duration-200 ${
            toastMessage
              ? "opacity-100"
              : "opacity-0 pointer-events-none"
          } ${
            copyStatus === "failed"
              ? "bg-[var(--alert)] text-white"
              : "bg-[var(--card)] text-[var(--ink)] border border-[var(--border-strong)]"
          }`}
        >
          {copyStatus === "copied" && (
            <Check
              className="h-4 w-4 text-[var(--contained)] shrink-0"
              aria-hidden="true"
            />
          )}
          <span className="leading-snug">{toastMessage}</span>
          {toastMessage && (
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="ml-1 inline-flex items-center justify-center rounded-[2px] p-1 text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer shrink-0"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
