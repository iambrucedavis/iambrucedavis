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
  plainLabel: string;
  technicalLabel: string;
  plainDetail: string;
  technicalDetail: string;
  points: number;
  axis: keyof VendorRiskAxes;
  severity: OsintSeverity;
  mitre: string;
  guardrail: string;
}

const CUSTOM_RISK_FACTORS: CustomRiskFactor[] = [
  {
    id: "broad-oauth",
    plainLabel: "Asks for full work email or calendar access",
    technicalLabel: "Tenant-Wide Mail / Calendar OAuth Scopes",
    plainDetail:
      "The app can read or change messages and calendar invites across employee accounts.",
    technicalDetail:
      "Requests Mail.ReadWrite, Calendars.ReadWrite, or offline_access across users.",
    points: 26,
    axis: "oauthScope",
    severity: "CRITICAL",
    mitre: "MITRE ATT&CK T1528 (Steal Application Access Token)",
    guardrail:
      "Restrict Entra ID app consent to admin approval and scope to read-only sandbox mailboxes.",
  },
  {
    id: "no-zdr",
    plainLabel: "Keeps or trains AI on company prompts & recordings",
    technicalLabel: "No Zero-Data-Retention (ZDR) / Trains on Customer Prompts",
    plainDetail:
      "Default terms allow the vendor to reuse private files or call notes to train its AI.",
    technicalDetail:
      "Default terms retain transcripts, files, or prompts for secondary model training.",
    points: 22,
    axis: "zdrPolicy",
    severity: "CRITICAL",
    mitre: "MITRE ATLAS AML.T0024 (Exfiltration via ML Inference API)",
    guardrail:
      "Require signed Enterprise Zero-Data-Retention DPA before pilot approval.",
  },
  {
    id: "no-soc2",
    plainLabel: "No independent security audit (SOC 2 / ISO)",
    technicalLabel: "No Verified SOC 2 Type II or ISO 42001 Attestation",
    plainDetail:
      "Brand-new vendor or missing third-party proof that they protect customer data.",
    technicalDetail:
      "Young vendor or missing independent security audit and vulnerability disclosure program.",
    points: 18,
    axis: "compliance",
    severity: "HIGH",
    mitre: "NIST AI RMF GOVERN 6.1 (Third-Party AI Governance)",
    guardrail:
      "Mandate independent penetration test summary and SOC 2 Type II bridge letter.",
  },
  {
    id: "unlisted-subproc",
    plainLabel: "Sends data to hidden outside AI servers",
    technicalLabel: "Unlisted Offshore Inference Sub-Processors",
    plainDetail:
      "Quietly forwards recordings or files to outside companies without clear data location rules.",
    technicalDetail:
      "Routes prompts or recordings through opaque third-party LLM APIs outside data residency.",
    points: 16,
    axis: "subProcessors",
    severity: "HIGH",
    mitre: "NIST AI RMF MAP 4.1 (Third-Party Supply-Chain Risk)",
    guardrail:
      "Require full sub-processor disclosure and single-region US/EU inference pinning.",
  },
  {
    id: "agent-shell",
    plainLabel: "AI can edit files or run commands without asking",
    technicalLabel: "Autonomous Tool / Shell Execution Without HITL",
    plainDetail:
      "The assistant takes actions automatically without a human clicking Approve.",
    technicalDetail:
      "Agent can write files, invoke webhooks, or run terminal commands without user approval.",
    points: 18,
    axis: "agentAutonomy",
    severity: "CRITICAL",
    mitre: "MITRE ATLAS AML.T0051 (Indirect Prompt Injection & Tool Abuse)",
    guardrail:
      "Disable autonomous write/shell tools and enforce mandatory human-in-the-loop gates.",
  },
];

function getVerdictStampClasses(verdict: VendorVerdict): string {
  switch (verdict) {
    case "BLOCK":
      return "border-[var(--crimson-border)] text-[var(--crimson-bright)] bg-[var(--crimson-soft)]";
    case "APPROVE WITH GUARDRAILS":
      return "border-[var(--gold-border)] text-[var(--gold-ink)] bg-[var(--gold-soft)]";
    case "APPROVE":
      return "border-[var(--contained-border)] text-[var(--contained-ink)] bg-[var(--contained-soft)]";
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
        badge: "bg-[var(--crimson-soft)] text-[var(--crimson-bright)]",
        dot: "bg-[var(--crimson)]",
      };
    case "MEDIUM":
      return {
        badge: "bg-[var(--gold-soft)] text-[var(--gold-ink)]",
        dot: "bg-[var(--gold)]",
      };
    case "LOW":
      return {
        badge: "bg-[var(--contained-soft)] text-[var(--contained-ink)]",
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

  const [selectedTab, setSelectedTab] = useState<number>(0);
  const [checkedByVendor, setCheckedByVendor] = useState<
    Record<string, number[]>
  >({});

  const [customVendorName, setCustomVendorName] =
    useState<string>("Acme AI NoteTaker");
  const [activeRiskIds, setActiveRiskIds] = useState<string[]>([
    "broad-oauth",
    "no-zdr",
    "unlisted-subproc",
  ]);

  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">(
    "idle"
  );
  const [toastMessage, setToastMessage] = useState<string>("");
  const lastAnnouncementRef = useRef<string>("");
  const toastTimerRef = useRef<number | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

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

  const customSynthesis = useMemo(() => {
    const activeFactors = CUSTOM_RISK_FACTORS.filter((f) =>
      activeRiskIds.includes(f.id)
    );
    const score = Math.min(
      98,
      Math.max(10, 10 + activeFactors.reduce((acc, f) => acc + f.points, 0))
    );
    const verdict = getScoreVerdict(score);

    const axes: VendorRiskAxes = {
      oauthScope: activeRiskIds.includes("broad-oauth") ? 90 : 18,
      zdrPolicy: activeRiskIds.includes("no-zdr") ? 88 : 16,
      compliance: activeRiskIds.includes("no-soc2") ? 82 : 18,
      subProcessors: activeRiskIds.includes("unlisted-subproc") ? 80 : 16,
      agentAutonomy: activeRiskIds.includes("agent-shell") ? 88 : 20,
    };

    const name = customVendorName.trim() || "Candidate AI Tool";
    const vendorObj: ShadowvetVendor = {
      id: "v-custom-triage",
      codename: "DOSSIER // CUSTOM",
      vendorName: name,
      category: "Custom AI Tool Triage",
      requestedBy: "Interactive Intake Calculator",
      verdict,
      riskScore: score,
      executiveSummary:
        verdict === "BLOCK"
          ? `${name} has ${activeFactors.length} major privacy or account-access red flags and should be blocked until security controls are verified.`
          : verdict === "APPROVE WITH GUARDRAILS"
            ? `${name} has ${activeFactors.length} moderate risk flags and should only run in a small pilot with written safety rules.`
            : `${name} shows low baseline risk with no major data-training or mailbox-access red flags.`,
      technicalSummary:
        activeFactors.length > 0
          ? `Active exposure vectors: ${activeFactors.map((f) => f.technicalLabel).join("; ")}. Composite index ${score}/100 under NIST AI RMF 1.0 & ATT&CK weighting.`
          : "Zero critical OAuth, ZDR, or autonomous execution flags selected. Baseline composite risk index 10/100.",
      osintSignals: activeFactors.map((f) => ({
        source: f.technicalLabel,
        finding: f.technicalDetail,
        severity: f.severity,
      })),
      permissionBlastRadius: activeFactors.map((f) => ({
        scope: f.technicalLabel,
        risk: f.technicalDetail,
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
          plainLabel: "Account & Email Access Requested",
          points: Math.round(customSynthesis.axes.oauthScope * 0.35),
          max: 35,
        },
        {
          label: "AI Governance, ZDR & Autonomy",
          plainLabel: "Data Training & AI Guardrails",
          points: Math.round(
            ((customSynthesis.axes.zdrPolicy +
              customSynthesis.axes.agentAutonomy) /
              2) *
              0.35
          ),
          max: 35,
        },
        {
          label: "OSINT Posture & Compliance",
          plainLabel: "Security Track Record & Audits",
          points: Math.round(
            ((customSynthesis.axes.compliance +
              customSynthesis.axes.subProcessors) /
              2) *
              0.3
          ),
          max: 30,
        },
      ]
    : getScoreBreakdown(vendor, ratio);

  const gaugeColorVar =
    activeScore >= 70
      ? "var(--crimson-bright)"
      : activeScore >= 35
        ? "var(--gold-ink)"
        : "var(--contained-ink)";

  const gaugeBarColor =
    activeScore >= 70
      ? "var(--crimson)"
      : activeScore >= 35
        ? "var(--gold)"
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

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    let nextIdx = idx;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % 4;
    else if (e.key === "ArrowLeft") nextIdx = (idx + 3) % 4;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = 3;
    else return;

    e.preventDefault();
    handleSelectTab(nextIdx);
    tabRefs.current[nextIdx]?.focus();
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
      ? `Copied ${vendor.vendorName} risk brief to clipboard`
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
    }, 3200);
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
      className="mx-auto max-w-[1240px] px-4 sm:px-8 py-8 sm:py-12 space-y-8"
    >
      {/* Top Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-[var(--border-strong)]">
        <div className="flex items-start gap-4">
          <div className="hidden sm:block w-16 h-16 shrink-0 mt-1 rounded-[2px] border border-[var(--crimson-border)] bg-[var(--bg-recessed)] p-1.5">
            <AnimatedStencil
              variant="shadowvet"
              src="/stencils/shadowvet-mug.png"
              alt=""
              compact
              className="h-full w-full"
            />
          </div>

          <div className="space-y-1.5">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 font-mono text-xs font-semibold uppercase"
            >
              <Link
                href="/#projects"
                className="inline-flex min-h-[44px] items-center gap-1.5 text-[var(--muted)] hover:text-[var(--crimson-bright)]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>All Projects</span>
              </Link>
              <span className="text-[var(--border-strong)]" aria-hidden="true">
                /
              </span>
              <span className="text-[var(--crimson-bright)]">
                Project 02 · AI Vendor Safety Checker
              </span>
            </nav>

            <h1 className="font-display font-bold text-3xl sm:text-5xl leading-[1.04] tracking-[-0.03em] text-[var(--ink)]">
              SHADOWVET
            </h1>
            <p className="font-display font-medium text-base sm:text-xl text-[var(--muted)]">
              {lens === "plain"
                ? "Check whether an AI app is safe before employees connect their work accounts."
                : "Shadow AI & SaaS Vendor Risk Intelligence Dossier"}
            </p>
          </div>
        </div>

        {/* Synchronized Reading Mode Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <span className="font-mono text-xs font-semibold uppercase text-[var(--muted)] hidden sm:inline">
            Mode
          </span>
          <div
            role="radiogroup"
            aria-label="Dossier reading mode"
            className="inline-flex items-center rounded-[2px] border border-[var(--border-strong)] bg-[var(--surface)] p-0.5"
          >
            <button
              type="button"
              role="radio"
              aria-checked={lens === "plain"}
              onClick={() => setLens("plain")}
              className={`min-h-[44px] rounded-[2px] px-3.5 text-xs font-semibold cursor-pointer transition-colors ${
                lens === "plain"
                  ? "bg-[var(--crimson)] text-white"
                  : "text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              Plain English
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={lens === "technical"}
              onClick={() => setLens("technical")}
              className={`min-h-[44px] rounded-[2px] px-3.5 text-xs font-semibold cursor-pointer transition-colors ${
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

      {/* 2x2 Compact Mobile / 4-Column Desktop Vendor Selector */}
      <div
        role="tablist"
        aria-label="Select a vendor dossier or custom calculator"
        className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5"
      >
        {SHADOWVET_VENDORS.map((item, idx) => {
          const active = idx === selectedTab;
          const scoreColor =
            item.riskScore >= 70
              ? "text-[var(--crimson-bright)]"
              : item.riskScore >= 35
                ? "text-[var(--gold-ink)]"
                : "text-[var(--contained-ink)]";

          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              id={`sv-tab-${idx}`}
              type="button"
              role="tab"
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              onClick={() => handleSelectTab(idx)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              className={`relative min-h-[78px] text-left rounded-[2px] p-3 sm:p-4 flex flex-col justify-between gap-2 cursor-pointer border transition-colors ${
                active
                  ? "border-[var(--crimson)] bg-[var(--card)]"
                  : "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)]"
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[3px] bg-[var(--crimson)]"
                />
              )}
              <div className="flex items-start justify-between gap-1.5">
                <div className="min-w-0">
                  <div className="font-display text-sm font-bold text-[var(--ink)] leading-snug">
                    {item.vendorName}
                  </div>
                  <div className="hidden sm:block text-xs text-[var(--muted)] truncate mt-0.5">
                    {item.category}
                  </div>
                </div>

                <span
                  className={`shrink-0 rounded-[2px] bg-[var(--bg-recessed)] px-2 py-0.5 font-mono text-xs font-bold ${scoreColor}`}
                >
                  {item.riskScore}
                </span>
              </div>

              <span
                className={`inline-flex w-fit items-center gap-1 rounded-[2px] border px-2 py-0.5 font-mono text-[10.5px] font-bold uppercase ${getVerdictStampClasses(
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
                <span className="truncate">
                  {item.verdict === "APPROVE WITH GUARDRAILS"
                    ? "GUARDRAILS"
                    : item.verdict}
                </span>
              </span>
            </button>
          );
        })}

        {/* Tab 4: Custom Triage Calculator */}
        <button
          ref={(el) => {
            tabRefs.current[3] = el;
          }}
          id="sv-tab-3"
          type="button"
          role="tab"
          aria-selected={isCustomMode}
          tabIndex={isCustomMode ? 0 : -1}
          onClick={() => handleSelectTab(3)}
          onKeyDown={(e) => handleTabKeyDown(e, 3)}
          className={`relative min-h-[78px] text-left rounded-[2px] p-3 sm:p-4 flex flex-col justify-between gap-2 cursor-pointer border transition-colors ${
            isCustomMode
              ? "border-[var(--crimson)] bg-[var(--card)]"
              : "border-dashed border-[var(--border-strong)] bg-[var(--bg-recessed)] hover:bg-[var(--card)]"
          }`}
        >
          {isCustomMode && (
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[3px] bg-[var(--crimson)]"
            />
          )}
          <div className="flex items-start justify-between gap-1.5">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-[var(--crimson-bright)]">
                <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Custom Score</span>
              </div>
              <div className="hidden sm:block text-xs text-[var(--muted)] mt-0.5">
                Test any AI app live
              </div>
            </div>
            <span className="shrink-0 rounded-[2px] bg-[var(--crimson-soft)] px-2 py-0.5 font-mono text-[10.5px] font-bold text-[var(--crimson-bright)]">
              LIVE
            </span>
          </div>

          <span className="font-mono text-[10.5px] font-semibold uppercase text-[var(--muted)]">
            Interactive Calculator
          </span>
        </button>
      </div>

      {/* Tab Panel Container */}
      <div
        role="tabpanel"
        aria-labelledby={`sv-tab-${selectedTab}`}
        className="space-y-8"
      >
        {/* Main Risk Exposure & 5-Area Breakdown Stage */}
        <section
          aria-label="Vendor Risk Summary"
          className="rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] p-5 sm:p-8 shadow-[var(--card-shadow)]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs font-mono font-semibold text-[var(--muted)]">
                  <span className="text-[var(--crimson-bright)] font-bold">
                    {vendor.vendorName}
                  </span>{" "}
                  · {vendor.requestedBy}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {verdictShifted && (
                    <>
                      <span className="rounded-[2px] border border-[var(--border-strong)] px-2 py-0.5 font-mono text-xs font-bold uppercase text-[var(--muted)] line-through">
                        {vendor.verdict}
                      </span>
                      <ArrowRight
                        className="h-4 w-4 text-[var(--contained-ink)]"
                        aria-hidden="true"
                      />
                    </>
                  )}
                  <span
                    key={`verdict-${vendor.id}-${activeVerdict}`}
                    className={`lens-animate inline-flex items-center gap-1.5 rounded-[2px] border-2 px-3 py-1 font-mono text-xs font-bold uppercase ${getVerdictStampClasses(
                      activeVerdict
                    )}`}
                  >
                    {activeVerdict}
                  </span>
                </div>
              </div>

              {/* Risk Meter */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <div className="font-mono text-xs font-semibold uppercase text-[var(--muted)]">
                      Overall Risk Score (0–100)
                    </div>
                    <div className="flex flex-wrap items-baseline gap-2.5 mt-1">
                      <span
                        className="font-display font-bold text-4xl sm:text-5xl tracking-[-0.04em] leading-none"
                        style={{ color: gaugeColorVar }}
                      >
                        {activeScore}
                      </span>
                      <span className="font-mono text-sm font-semibold text-[var(--muted)]">
                        / 100
                      </span>

                      {reduction > 0 && (
                        <span className="lens-animate inline-flex items-center rounded-[2px] bg-[var(--contained-soft)] px-2.5 py-0.5 font-mono text-xs font-bold text-[var(--contained-ink)]">
                          −{reduction} pts with guardrails (was {baseline})
                        </span>
                      )}
                    </div>
                  </div>

                  <span className="text-xs font-bold text-[var(--ink)]">
                    {getRiskTierLabel(activeScore, lens)}
                  </span>
                </div>

                <div
                  role="meter"
                  aria-label={`${vendor.vendorName} risk score`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={activeScore}
                  aria-valuetext={`${activeScore} out of 100 — ${activeVerdict}`}
                  className="relative h-4 w-full rounded-[2px] bg-[var(--surface)] overflow-hidden"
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
                      className="absolute inset-y-0 left-0 opacity-25"
                      style={{
                        width: `${baseline}%`,
                        backgroundColor: "var(--crimson)",
                      }}
                    />
                  )}
                  <div
                    className="relative z-10 h-full rounded-[2px] transition-[width] duration-400"
                    style={{
                      width: `${activeScore}%`,
                      backgroundColor: gaugeBarColor,
                    }}
                  />
                </div>

                <div className="flex items-center justify-between font-mono text-[11px] uppercase text-[var(--muted)]">
                  <span>0 · Safe</span>
                  <span>35 · Guardrails</span>
                  <span>70 · Block</span>
                  <span>100</span>
                </div>
              </div>

              {/* Dual-Audience Summary */}
              <div className="pt-4 border-t border-[var(--border)] space-y-2">
                <div className="flex items-center justify-between gap-2 font-mono text-xs font-bold uppercase">
                  <span className="inline-flex items-center gap-1.5 text-[var(--ink)]">
                    {lens === "technical" ? (
                      <Terminal
                        className="h-4 w-4 text-[var(--crimson-bright)]"
                        aria-hidden="true"
                      />
                    ) : (
                      <Shield
                        className="h-4 w-4 text-[var(--crimson-bright)]"
                        aria-hidden="true"
                      />
                    )}
                    <span>
                      {lens === "plain"
                        ? "Plain-English Verdict"
                        : "Technical Telemetry Summary"}
                    </span>
                  </span>
                  {lens === "technical" && (
                    <span className="text-[var(--muted)] font-medium hidden sm:inline">
                      {SHADOWVET_FRAMEWORK}
                    </span>
                  )}
                </div>

                <p className="font-display font-semibold text-base sm:text-xl leading-[1.48] text-[var(--ink)]">
                  {lens === "plain"
                    ? vendor.executiveSummary
                    : vendor.technicalSummary}
                </p>
              </div>
            </div>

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

        {/* Bottom Analytical Grid */}
        {isCustomMode ? (
          <section
            aria-labelledby="custom-triage-heading"
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            <div className="lg:col-span-7 space-y-5">
              <div className="pb-3 border-b border-[var(--border-strong)] space-y-1">
                <div className="font-mono text-xs font-bold uppercase text-[var(--crimson-bright)]">
                  01 · Custom Tool Assessment
                </div>
                <h2
                  id="custom-triage-heading"
                  className="font-display font-bold text-2xl text-[var(--ink)]"
                >
                  Check Every Red Flag You See
                </h2>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="custom-vendor-name"
                  className="block text-sm font-semibold text-[var(--ink)]"
                >
                  AI or SaaS App Name
                </label>
                <input
                  id="custom-vendor-name"
                  type="text"
                  value={customVendorName}
                  onChange={(e) => setCustomVendorName(e.target.value)}
                  placeholder="e.g. Acme AI Meeting Assistant"
                  className="w-full min-h-[48px] rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] px-4 text-sm font-medium text-[var(--ink)]"
                />
              </div>

              <div className="space-y-2.5">
                {CUSTOM_RISK_FACTORS.map((factor) => {
                  const active = activeRiskIds.includes(factor.id);
                  const inputId = `custom-factor-${factor.id}`;
                  return (
                    <label
                      key={factor.id}
                      htmlFor={inputId}
                      className={`flex min-h-[56px] items-start gap-3.5 rounded-[2px] border px-4 py-3.5 cursor-pointer transition-colors ${
                        active
                          ? "border-[var(--crimson-border)] bg-[var(--crimson-soft)]"
                          : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <input
                        id={inputId}
                        type="checkbox"
                        checked={active}
                        onChange={() => handleToggleCustomFactor(factor.id)}
                        className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--crimson)] cursor-pointer"
                      />
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[var(--ink)]">
                            {lens === "plain"
                              ? factor.plainLabel
                              : factor.technicalLabel}
                          </span>
                          <span className="font-mono text-xs font-bold text-[var(--crimson-bright)]">
                            +{factor.points} pts
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm leading-[1.55] text-[var(--ink-body)]">
                          {lens === "plain"
                            ? factor.plainDetail
                            : factor.technicalDetail}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="pb-3 border-b border-[var(--border-strong)] space-y-1">
                <div className="font-mono text-xs font-bold uppercase text-[var(--contained-ink)]">
                  02 · Required Safety Controls
                </div>
                <h2 className="font-display font-bold text-2xl text-[var(--ink)]">
                  Controls Needed Before Approval
                </h2>
              </div>

              <ul className="space-y-2.5">
                {vendor.guardrails.map((g, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 rounded-[2px] border border-[var(--border)] bg-[var(--card)] p-4 text-sm leading-[1.6] text-[var(--ink-body)]"
                  >
                    <ShieldCheck
                      className="h-4 w-4 text-[var(--contained-ink)] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{g}</span>
                  </li>
                ))}
              </ul>

              <div className="rounded-[2px] border border-[var(--border)] bg-[var(--card)] p-5 space-y-3.5">
                <h3 className="font-mono text-xs font-bold uppercase text-[var(--ink)]">
                  Weighted Score Breakdown
                </h3>
                <div className="space-y-3">
                  {scoreBreakdown.map((row) => (
                    <div key={row.label} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[var(--ink-body)]">
                          {lens === "plain" ? row.plainLabel : row.label}
                        </span>
                        <span className="font-mono font-bold text-[var(--ink)]">
                          {row.points} / {row.max}
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[var(--surface)] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${Math.min(100, (row.points / row.max) * 100)}%`,
                            backgroundColor: gaugeBarColor,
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
            aria-label="Vendor Evidence and Guardrails"
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10"
          >
            {/* Left Column: External Background Signals + Scoring Breakdown */}
            <div className="lg:col-span-5 space-y-8">
              <div className="space-y-4">
                <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-[var(--border-strong)]">
                  <div className="space-y-0.5">
                    <div className="font-mono text-xs font-bold uppercase text-[var(--crimson-bright)]">
                      01 · Background Check
                    </div>
                    <h2 className="font-display font-bold text-xl sm:text-2xl text-[var(--ink)]">
                      {lens === "plain"
                        ? "Public Security Findings"
                        : "External OSINT Signals"}
                    </h2>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[var(--muted)]">
                    {vendor.osintSignals.length} items
                  </span>
                </div>

                <ul className="divide-y divide-[var(--border)]">
                  {vendor.osintSignals.map((signal) => {
                    const sev = getSeverityClasses(signal.severity);
                    return (
                      <li
                        key={`${vendor.id}-${signal.source}`}
                        className="py-4 first:pt-1 last:pb-0 space-y-1.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase text-[var(--ink)]">
                            <span
                              className={`h-2 w-2 rounded-full shrink-0 ${sev.dot}`}
                              aria-hidden="true"
                            />
                            <span>{signal.source}</span>
                          </span>

                          <span
                            className={`rounded-[2px] px-2 py-0.5 font-mono text-xs font-bold uppercase ${sev.badge}`}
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

              <div className="rounded-[2px] border border-[var(--border)] bg-[var(--card)] p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-[var(--border)] pb-2.5">
                  <h3 className="font-mono text-xs font-bold uppercase text-[var(--ink)]">
                    How This Score Is Calculated
                  </h3>
                  <span className="font-mono text-xs text-[var(--muted)]">
                    / 100
                  </span>
                </div>

                <div className="space-y-3">
                  {scoreBreakdown.map((row) => (
                    <div key={row.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[var(--ink-body)]">
                          {lens === "plain" ? row.plainLabel : row.label}
                        </span>
                        <span className="font-mono font-bold text-[var(--ink)]">
                          {row.points} / {row.max}
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[var(--surface)] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-400"
                          style={{
                            width: `${Math.min(100, (row.points / row.max) * 100)}%`,
                            backgroundColor: gaugeBarColor,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Permission Blast Radius + Interactive Guardrail Simulator */}
            <div className="lg:col-span-7 space-y-8">
              <div className="space-y-4">
                <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-[var(--border-strong)]">
                  <div className="space-y-0.5">
                    <div className="font-mono text-xs font-bold uppercase text-[var(--crimson-bright)]">
                      02 · Access Requested
                    </div>
                    <h2 className="font-display font-bold text-xl sm:text-2xl text-[var(--ink)]">
                      {lens === "plain"
                        ? "What Could Leak If Compromised"
                        : "Permission Blast Radius"}
                    </h2>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[var(--muted)]">
                    {vendor.permissionBlastRadius.length} scopes
                  </span>
                </div>

                <ul className="divide-y divide-[var(--border)]">
                  {vendor.permissionBlastRadius.map((item) => {
                    const mitre = formatMitreTagForLens(
                      item.mitreMapping,
                      lens
                    );
                    const isAtlas = mitre.framework === "MITRE ATLAS";
                    return (
                      <li
                        key={`${vendor.id}-${item.scope}`}
                        className="py-4 first:pt-1 last:pb-0 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-sm font-bold text-[var(--ink)]">
                            {item.scope}
                          </span>

                          <span
                            className={`inline-flex items-center gap-1.5 rounded-[2px] px-2.5 py-0.5 font-mono text-xs font-bold ${
                              isAtlas
                                ? "bg-[var(--crimson-soft)] text-[var(--crimson-bright)]"
                                : "bg-[var(--slate-soft)] text-[var(--slate-ink)]"
                            }`}
                          >
                            <Radar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{mitre.label}</span>
                          </span>
                        </div>

                        <p className="text-sm leading-[1.62] text-[var(--ink-body)]">
                          {item.risk}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Interactive Guardrails Checklist (Native Accessible Checkboxes) */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border-strong)]">
                  <div className="space-y-0.5">
                    <div className="font-mono text-xs font-bold uppercase text-[var(--contained-ink)]">
                      03 · Test Safety Controls
                    </div>
                    <h2 className="font-display font-bold text-xl text-[var(--ink)]">
                      Check Guardrails to Lower Risk Score
                    </h2>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[var(--contained-ink)]">
                      {checkedIndices.length} / {vendor.guardrails.length} active
                    </span>
                    {checkedIndices.length > 0 && (
                      <button
                        type="button"
                        onClick={handleResetGuardrails}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--ink)] hover:border-[var(--crimson)] cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Reset</span>
                      </button>
                    )}
                  </div>
                </div>

                <div
                  className="space-y-2.5"
                  role="group"
                  aria-label="Mitigation guardrail controls"
                >
                  {vendor.guardrails.map((guardrail, idx) => {
                    const checked = checkedIndices.includes(idx);
                    const checkId = `guardrail-${vendor.id}-${idx}`;
                    return (
                      <label
                        key={checkId}
                        htmlFor={checkId}
                        className={`flex min-h-[54px] items-start gap-3.5 rounded-[2px] border px-4 py-3.5 cursor-pointer transition-colors ${
                          checked
                            ? "border-[var(--contained-border)] bg-[var(--contained-soft)] text-[var(--ink)]"
                            : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--border-strong)] text-[var(--ink)]"
                        }`}
                      >
                        <input
                          id={checkId}
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleToggleGuardrail(idx)}
                          className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--contained)] cursor-pointer"
                        />
                        <span
                          className={`text-sm leading-[1.58] ${
                            checked
                              ? "text-[var(--ink)] font-semibold"
                              : "text-[var(--ink-body)]"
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
      </div>

      {/* Action Bar */}
      <section
        aria-label="Export brief and next project"
        className="pt-6 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <button
            type="button"
            onClick={handleCopyBrief}
            className="primary-cta inline-flex min-h-[48px] items-center justify-center gap-2 px-5 text-xs font-semibold tracking-[0.07em] uppercase cursor-pointer"
          >
            {copyStatus === "copied" ? (
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>
              {copyStatus === "copied"
                ? "Brief Copied to Clipboard"
                : "Copy Summary Brief (Markdown)"}
            </span>
          </button>

          <span className="text-xs text-[var(--muted)]">
            Copies the full assessment &amp; active guardrails
          </span>
        </div>

        <Link
          href="/projects/nightwatch"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-bold tracking-[0.06em] uppercase text-[var(--crimson-bright)] hover:underline shrink-0"
        >
          <span>Next: NIGHTWATCH Attack Simulator</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>

      {/* Accessible Confirmation Toast */}
      <div
        role="region"
        aria-label="Clipboard notifications"
        className="pointer-events-none fixed bottom-4 right-4 left-4 sm:left-auto z-50 sm:max-w-sm"
      >
        <div
          role="status"
          aria-live="polite"
          className={`pointer-events-auto flex items-center justify-between gap-3 rounded-[2px] px-4 py-3 text-xs font-semibold shadow-xl transition-opacity duration-200 ${
            toastMessage ? "opacity-100" : "opacity-0 pointer-events-none"
          } ${
            copyStatus === "failed"
              ? "bg-[var(--crimson)] text-white"
              : "bg-[var(--card)] text-[var(--ink)] border border-[var(--border-strong)]"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {copyStatus === "copied" && (
              <Check
                className="h-4 w-4 text-[var(--contained-ink)] shrink-0"
                aria-hidden="true"
              />
            )}
            <span className="leading-snug">{toastMessage}</span>
          </div>
          {toastMessage && (
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer shrink-0"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
