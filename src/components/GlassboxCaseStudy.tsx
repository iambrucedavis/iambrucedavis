"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Copy,
  ScanLine,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { usePortfolio } from "./PortfolioContext";

interface AuditSpecimen {
  id: string;
  ruleCode: string;
  tabTitle: string;
  plainTitle: string;
  surface: string;
  severity: "CRITICAL" | "HIGH";
  mitre: string[];
  exposedScore: number;
  remediatedScore: number;
  plainRiskSummary: string;
  technicalRiskSummary: string;
  plainRemediationSummary: string;
  technicalRemediationSummary: string;
  flaggedFindings: {
    label: string;
    plainDetail: string;
    technicalDetail: string;
  }[];
  exposedCode: string[];
  exposedHighlightLines: number[];
  remediatedCode: string[];
  remediatedHighlightLines: number[];
}

const AUDIT_SPECIMENS: AuditSpecimen[] = [
  {
    id: "entra-sp",
    ruleCode: "GB-ENTRA-01",
    tabTitle: "Entra ID Service Principal",
    plainTitle: "Over-Trusted Email Bot",
    surface: "Microsoft Entra ID · Machine Account",
    severity: "CRITICAL",
    mitre: ["ATT&CK T1528", "ATT&CK T1098", "ATT&CK T1552.001"],
    exposedScore: 91,
    remediatedScore: 16,
    plainRiskSummary:
      "This AI bot uses a 2-year permanent password and can read or edit every executive mailbox in the company. If that password leaks, attackers get silent access to everyone's email.",
    technicalRiskSummary:
      "Tenant-wide application grants combined with a 24-month static client secret allow silent exfiltration of every executive mailbox if the secret leaks or an agent is prompt-injected.",
    plainRemediationSummary:
      "Removes the permanent password, shrinks access to short 15-minute passes, and limits the bot to reading one small pilot group instead of the whole company.",
    technicalRemediationSummary:
      "Replaces tenant-wide application scopes with RFC 8693 scoped delegated access limited to an RBAC security group and eliminates static secrets via Workload Identity Federation.",
    flaggedFindings: [
      {
        label: "Company-Wide Access",
        plainDetail:
          "The bot can read and change all mailboxes and files across the entire organization.",
        technicalDetail:
          "Directory.ReadWrite.All & Mail.ReadWrite granted without ApplicationAccessPolicy scoping.",
      },
      {
        label: "2-Year Static Password",
        plainDetail:
          "Uses a long-lived static secret that never rotates automatically.",
        technicalDetail:
          "730-day static client secret stored in CI/CD environment variables (no Vault dynamic lease).",
      },
    ],
    exposedCode: [
      "{",
      '  "appDisplayName": "Exec-Copilot-Orchestrator",',
      '  "authMethod": "client_secret_static",',
      '  "secretLifetimeDays": 730,',
      '  "requiredResourceAccess": [',
      '    "Directory.ReadWrite.All",',
      '    "Mail.ReadWrite",',
      '    "Files.ReadWrite.All",',
      '    "offline_access"',
      "  ],",
      '  "applicationAccessPolicy": null',
      "}",
    ],
    exposedHighlightLines: [2, 3, 5, 6, 7, 10],
    remediatedCode: [
      "{",
      '  "appDisplayName": "Exec-Copilot-Orchestrator",',
      '  "authMethod": "federated_workload_identity_oidc",',
      '  "tokenExchange": "RFC_8693_downscoped_15m",',
      '  "requiredResourceAccess": [',
      '    "Mail.Read.Shared (delegated)"',
      "  ],",
      '  "applicationAccessPolicy": "SG-Pilot-Mailboxes-RO",',
      '  "conditionalAccess": "CAE_RealTime_Revocation"',
      "}",
    ],
    remediatedHighlightLines: [2, 3, 5, 7, 8],
  },
  {
    id: "mcp-manifest",
    ruleCode: "GB-MCP-03",
    tabTitle: "MCP Tool Manifest",
    plainTitle: "Unchecked AI Assistant Tools",
    surface: "Model Context Protocol · AI Agent",
    severity: "CRITICAL",
    mitre: ["ATLAS AML.T0051.001", "ATLAS AML.T0054", "ATT&CK T1041"],
    exposedScore: 88,
    remediatedScore: 14,
    plainRiskSummary:
      "This AI assistant can run raw database commands, access any file, and send data to outside websites—all without asking a human first. Hidden text inside an outside PDF can hijack it.",
    technicalRiskSummary:
      "Unguarded wildcard tool execution and unrestricted outbound fetch allow an indirect prompt injection inside an external PDF or invite to query CRM tables and exfiltrate records silently.",
    plainRemediationSummary:
      "Locks the AI to one safe read-only summary tool, blocks outside web requests, and forces a human confirmation click before any changes happen.",
    technicalRemediationSummary:
      "Pins MCP tools to read-only parameterized handlers, disables external egress, and enforces mandatory human-in-the-loop (HITL) approval before any state mutation.",
    flaggedFindings: [
      {
        label: "No Human Approval Check",
        plainDetail:
          "The AI can modify files and run database queries automatically without asking a person.",
        technicalDetail:
          "hitlConfirmation is disabled on destructive database and filesystem tools.",
      },
      {
        label: "Unblocked Outside Web Access",
        plainDetail:
          "The AI is allowed to send company data to untrusted outside web links.",
        technicalDetail:
          "allowExternalFetch permits silent data exfiltration via outbound URLs.",
      },
    ],
    exposedCode: [
      "{",
      '  "mcpServer": "crm-analyst-bridge",',
      '  "tools": ["fs:*", "sql:execute_raw", "http:fetch"],',
      '  "hitlConfirmation": false,',
      '  "allowExternalFetch": true,',
      '  "credentialInheritance": "caller_full_rbac"',
      "}",
    ],
    exposedHighlightLines: [2, 3, 4, 5],
    remediatedCode: [
      "{",
      '  "mcpServer": "crm-analyst-bridge",',
      '  "tools": ["crm:get_deal_summary_ro"],',
      '  "hitlConfirmation": "required_for_all_writes",',
      '  "allowExternalFetch": false,',
      '  "credentialInheritance": "scoped_read_only_token"',
      "}",
    ],
    remediatedHighlightLines: [2, 3, 4, 5],
  },
  {
    id: "gcp-iam",
    ruleCode: "GB-IAM-04",
    tabTitle: "GCP IAM Binding",
    plainTitle: "Over-Privileged Cloud Indexer",
    surface: "Google Cloud · AI Search Account",
    severity: "HIGH",
    mitre: ["ATT&CK T1078.004", "ATT&CK T1530"],
    exposedScore: 79,
    remediatedScore: 12,
    plainRiskSummary:
      "A search bot that only needs to read one document folder was handed the full 'Project Owner' role—meaning a single bug could let an attacker take over the whole cloud account.",
    technicalRiskSummary:
      "Attaching the primitive roles/owner binding to a document-indexing service account gives a compromised RAG container full project takeover capability, including KMS and IAM edits.",
    plainRemediationSummary:
      "Replaces 'Project Owner' with a narrow read-only role restricted to the one approved folder and deletes exported key files.",
    technicalRemediationSummary:
      "Replaces primitive roles/owner with a custom least-privilege object-viewer role conditioned strictly on the single knowledge-base bucket and strips exported JSON keys.",
    flaggedFindings: [
      {
        label: "Full Project Owner Role",
        plainDetail:
          "Grants thousands of unnecessary admin powers to a simple document reader.",
        technicalDetail:
          "roles/owner grants 4,000+ permissions including IAM policy modification.",
      },
      {
        label: "Downloaded Key Files",
        plainDetail:
          "Two permanent key files exist outside automated security rotation.",
        technicalDetail:
          "User-managed JSON service account keys lack expiry or workload binding.",
      },
    ],
    exposedCode: [
      "{",
      '  "member": "serviceAccount:rag-indexer@prod-ai.iam.gserviceaccount.com",',
      '  "role": "roles/owner",',
      '  "condition": null,',
      '  "userManagedKeys": 2',
      "}",
    ],
    exposedHighlightLines: [2, 3, 4],
    remediatedCode: [
      "{",
      '  "member": "serviceAccount:rag-indexer@prod-ai.iam.gserviceaccount.com",',
      '  "role": "projects/prod-ai/roles/ragBucketViewer",',
      '  "condition": "resource.name.startsWith(\'buckets/kb-approved/\')",',
      '  "userManagedKeys": 0',
      "}",
    ],
    remediatedHighlightLines: [2, 3, 4],
  },
];

export function GlassboxCaseStudy() {
  const { lens, setLens } = usePortfolio();
  const [activeId, setActiveId] = useState<string>(AUDIT_SPECIMENS[0].id);
  const [viewMode, setViewMode] = useState<"both" | "exposed" | "remediated">(
    "both"
  );
  const [scanning, setScanning] = useState<boolean>(false);
  const [remediationApplied, setRemediationApplied] = useState<boolean>(false);
  const [copied, setCopied] = useState(false);
  const [liveStatus, setLiveStatus] = useState<string>("");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const specimen =
    AUDIT_SPECIMENS.find((s) => s.id === activeId) ?? AUDIT_SPECIMENS[0];

  useEffect(() => {
    if (!scanning) return;
    const t = window.setTimeout(() => {
      setScanning(false);
      setLiveStatus(
        `Scan complete for ${specimen.tabTitle}. Risk score ${specimen.exposedScore} out of 100.`
      );
    }, 1500);
    return () => window.clearTimeout(t);
  }, [scanning, specimen.exposedScore, specimen.tabTitle]);

  const handleSelectSpecimen = (id: string) => {
    setActiveId(id);
    setRemediationApplied(false);
    setScanning(true);
  };

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    let nextIdx = idx;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % AUDIT_SPECIMENS.length;
    else if (e.key === "ArrowLeft")
      nextIdx = (idx - 1 + AUDIT_SPECIMENS.length) % AUDIT_SPECIMENS.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = AUDIT_SPECIMENS.length - 1;
    else return;

    e.preventDefault();
    const target = AUDIT_SPECIMENS[nextIdx];
    if (target) {
      handleSelectSpecimen(target.id);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  const handleRunScan = () => {
    setRemediationApplied(false);
    setScanning(true);
    setLiveStatus(`Running permission scan on ${specimen.tabTitle}.`);
  };

  const handleApplyFix = () => {
    setScanning(false);
    setRemediationApplied((prev) => {
      const next = !prev;
      setLiveStatus(
        next
          ? `Safe fix simulated. Risk dropped from ${specimen.exposedScore} to ${specimen.remediatedScore} out of 100.`
          : `Reset to exposed state. Risk score ${specimen.exposedScore} out of 100.`
      );
      return next;
    });
  };

  const handleCopyRemediation = async () => {
    const text = specimen.remediatedCode.join("\n");
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setLiveStatus("Copied hardened JSON configuration to clipboard.");
    window.setTimeout(() => setCopied(false), 2000);
  };

  const displayedScore = remediationApplied
    ? specimen.remediatedScore
    : specimen.exposedScore;
  const ringCircumference = 2 * Math.PI * 26;
  const ringOffset =
    ringCircumference - (displayedScore / 100) * ringCircumference;
  const ringColor = remediationApplied ? "var(--contained-ink)" : "var(--crimson-bright)";

  return (
    <div className="space-y-10">
      {/* 4-Stage Audit Pipeline (Proper H2 -> H3 hierarchy) */}
      <section aria-labelledby="pipeline-heading" className="space-y-4">
        <div className="space-y-1">
          <p className="font-mono text-xs font-bold uppercase text-[var(--gold-ink)]">
            How It Works · 4-Step Audit Pipeline
          </p>
          <h2
            id="pipeline-heading"
            className="font-display font-bold text-2xl tracking-[-0.02em] text-[var(--ink)]"
          >
            From Over-Trusted Keys to Least-Privilege Fixes
          </h2>
        </div>

        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            {
              step: "01",
              title: "Read Permissions",
              plainDetail:
                "Imports cloud bot, AI assistant, or service account configuration files.",
              technicalDetail:
                "Parses Entra ID service principals, GCP IAM bindings, and MCP server JSON manifests.",
              accent: "var(--muted)",
            },
            {
              step: "02",
              title: "Spot Red Flags",
              plainDetail:
                "Catches company-wide master keys, permanent passwords, and missing human checks.",
              technicalDetail:
                "Flags wildcard admin scopes, static unrotated secrets, and missing HITL gates.",
              accent: "var(--gold-ink)",
            },
            {
              step: "03",
              title: "Show Attacker Path",
              plainDetail:
                "Explains exactly what a hacker could steal if that account is abused.",
              technicalDetail:
                "Links over-privileged tokens to MITRE ATT&CK & ATLAS abuse paths and blast radius.",
              accent: "var(--crimson-bright)",
            },
            {
              step: "04",
              title: "Generate Safe Fix",
              plainDetail:
                "Outputs a ready-to-copy locked-down configuration teams can apply right away.",
              technicalDetail:
                "Generates scoped RFC 8693, Vault lease, and custom IAM policy replacements.",
              accent: "var(--contained-ink)",
            },
          ].map((stage, idx) => (
            <li
              key={stage.step}
              className="flex flex-col justify-between rounded-[2px] border border-[var(--border)] bg-[var(--card)] p-4 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span
                  className="font-mono text-xs font-bold uppercase"
                  style={{ color: stage.accent }}
                >
                  Step {stage.step}
                </span>
                {idx < 3 && (
                  <ArrowRight
                    className="hidden lg:block h-4 w-4 text-[var(--muted)]"
                    aria-hidden="true"
                  />
                )}
              </div>
              <div className="space-y-1">
                <h3 className="font-display font-bold text-base text-[var(--ink)]">
                  {stage.title}
                </h3>
                <p className="text-xs sm:text-sm leading-[1.6] text-[var(--ink-body)]">
                  {lens === "plain" ? stage.plainDetail : stage.technicalDetail}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Interactive Audit Scanner & Policy Diff Workbench */}
      <section
        id="interactive-audit"
        aria-labelledby="interactive-audit-heading"
        className="space-y-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="font-mono text-xs font-bold uppercase text-[var(--crimson-bright)]">
              Interactive Audit Lab · Try It Live
            </p>
            <h2
              id="interactive-audit-heading"
              className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.02em] text-[var(--ink)]"
            >
              Inspect Exposed Permissions &amp; Simulate the Fix
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Synchronized Reading Mode Toggle */}
            <div
              role="radiogroup"
              aria-label="Explanation mode"
              className="inline-flex items-center rounded-[2px] border border-[var(--border-strong)] bg-[var(--surface)] p-0.5"
            >
              <button
                type="button"
                role="radio"
                aria-checked={lens === "plain"}
                onClick={() => setLens("plain")}
                className={`min-h-[44px] rounded-[2px] px-3 text-xs font-semibold cursor-pointer transition-colors ${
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
                className={`min-h-[44px] rounded-[2px] px-3 text-xs font-semibold cursor-pointer transition-colors ${
                  lens === "technical"
                    ? "bg-[var(--crimson)] text-white"
                    : "text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                Technical
              </button>
            </div>

            {/* Honest View Mode Toggle (Works accurately on both Phone & Desktop) */}
            <div
              role="radiogroup"
              aria-label="Comparison view"
              className="inline-flex items-center rounded-[2px] border border-[var(--border-strong)] bg-[var(--surface)] p-0.5"
            >
              {(
                [
                  { id: "both", label: "Both" },
                  { id: "exposed", label: "Before" },
                  { id: "remediated", label: "After Fix" },
                ] as const
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  role="radio"
                  aria-checked={viewMode === mode.id}
                  onClick={() => setViewMode(mode.id)}
                  className={`min-h-[44px] rounded-[2px] px-3 text-xs font-semibold cursor-pointer transition-colors ${
                    viewMode === mode.id
                      ? "bg-[var(--crimson)] text-white"
                      : "text-[var(--muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 3 Specimen Selector Tabs */}
        <div
          role="tablist"
          aria-label="Sample permission configurations"
          className="grid grid-cols-1 md:grid-cols-3 gap-3"
        >
          {AUDIT_SPECIMENS.map((item, idx) => {
            const active = item.id === specimen.id;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={`specimen-tab-${item.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                tabIndex={active ? 0 : -1}
                onClick={() => handleSelectSpecimen(item.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`relative min-h-[68px] text-left rounded-[2px] px-4 py-3.5 border transition-colors cursor-pointer ${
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
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[var(--gold-ink)]">
                    {item.ruleCode}
                  </span>
                  <span
                    className={`rounded-[2px] px-2 py-0.5 font-mono text-xs font-bold uppercase ${
                      item.severity === "CRITICAL"
                        ? "bg-[var(--crimson-soft)] text-[var(--crimson-bright)]"
                        : "bg-[var(--gold-soft)] text-[var(--gold-ink)]"
                    }`}
                  >
                    {item.severity}
                  </span>
                </div>
                <div className="mt-1 font-display font-bold text-base text-[var(--ink)]">
                  {lens === "plain" ? item.plainTitle : item.tabTitle}
                </div>
                <div className="mt-0.5 text-xs text-[var(--muted)]">
                  {item.surface}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Specimen Panel */}
        <div
          role="tabpanel"
          aria-labelledby={`specimen-tab-${specimen.id}`}
          className="rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] overflow-hidden shadow-[var(--card-shadow)]"
        >
          {/* Score Gauge + Action Buttons */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--border)] bg-[var(--surface)] px-4 sm:px-5 py-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-3">
                <svg
                  viewBox="0 0 64 64"
                  className="h-14 w-14 shrink-0"
                  role="img"
                  aria-label={`Risk score ${displayedScore} out of 100`}
                >
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    fill="none"
                    stroke="var(--border-strong)"
                    strokeWidth="5"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    fill="none"
                    stroke={ringColor}
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    transform="rotate(-90 32 32)"
                    className="transition-all duration-500 ease-out"
                  />
                  <text
                    x="32"
                    y="37"
                    textAnchor="middle"
                    fill="var(--ink)"
                    className="font-mono text-[14px] font-bold"
                  >
                    {displayedScore}
                  </text>
                </svg>

                <div>
                  <div className="font-mono text-xs font-bold uppercase text-[var(--muted)]">
                    {scanning
                      ? "Scanning config..."
                      : remediationApplied
                        ? "After Safe Fix"
                        : "Current Risk Score"}
                  </div>
                  <div className="flex items-center gap-2 font-mono text-sm font-bold">
                    <span className="text-[var(--crimson-bright)]">
                      {specimen.exposedScore}
                    </span>
                    <ArrowRight
                      className="h-3.5 w-3.5 text-[var(--muted)]"
                      aria-hidden="true"
                    />
                    <span className="text-[var(--contained-ink)]">
                      {specimen.remediatedScore} / 100
                    </span>
                  </div>
                </div>
              </div>

              {lens === "technical" && (
                <div className="flex flex-wrap gap-1.5">
                  {specimen.mitre.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-[2px] border border-[var(--border)] bg-[var(--card)] px-2 py-0.5 font-mono text-xs font-semibold text-[var(--ink-body)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleRunScan}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border border-[var(--crimson-border)] bg-[var(--crimson-soft)] px-3.5 text-xs font-semibold uppercase text-[var(--crimson-bright)] hover:bg-[var(--crimson)] hover:text-white cursor-pointer transition-colors"
              >
                <ScanLine className="h-4 w-4" aria-hidden="true" />
                <span>{scanning ? "Scanning..." : "Run Scan"}</span>
              </button>

              <button
                type="button"
                onClick={handleApplyFix}
                aria-pressed={remediationApplied}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border px-3.5 text-xs font-semibold uppercase cursor-pointer transition-colors ${
                  remediationApplied
                    ? "border-[var(--contained)] bg-[var(--contained)] text-white"
                    : "border-[var(--contained-border)] bg-[var(--contained-soft)] text-[var(--contained-ink)] hover:bg-[var(--contained)] hover:text-white"
                }`}
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>{remediationApplied ? "Fix Applied" : "Simulate Fix"}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyRemediation}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] px-3.5 text-xs font-semibold uppercase text-[var(--ink)] hover:border-[var(--crimson)] cursor-pointer transition-colors"
              >
                {copied ? (
                  <>
                    <Check
                      className="h-4 w-4 text-[var(--contained-ink)]"
                      aria-hidden="true"
                    />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copy Fix JSON</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Code Diff Panels (Wraps cleanly on mobile — zero clipped JSON!) */}
          <div
            className={`grid grid-cols-1 ${
              viewMode === "both"
                ? "lg:grid-cols-2 lg:divide-x lg:divide-[var(--border)]"
                : ""
            }`}
          >
            {viewMode !== "remediated" && (
              <div className="p-4 sm:p-6 space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-[var(--crimson-bright)]">
                    <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                    <span>Before: Exposed Config</span>
                  </span>
                  <span className="font-mono text-xs font-bold text-[var(--crimson-bright)]">
                    Risk {specimen.exposedScore}
                  </span>
                </div>

                <p className="text-sm leading-[1.65] text-[var(--ink-body)]">
                  {lens === "plain"
                    ? specimen.plainRiskSummary
                    : specimen.technicalRiskSummary}
                </p>

                <div className="relative overflow-hidden rounded-[2px] border border-[var(--code-border)] bg-[var(--code-bg)]">
                  {scanning && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 z-20 h-[3px] bg-[var(--crimson)] laser-scan-bar"
                    />
                  )}
                  <pre className="p-3.5 sm:p-4 font-mono text-xs leading-[1.7] text-[#E2E8F0] whitespace-pre-wrap break-words">
                    <code>
                      {specimen.exposedCode.map((line, idx) => {
                        const flagged =
                          specimen.exposedHighlightLines.includes(idx);
                        return (
                          <div
                            key={idx}
                            className={`px-2 -mx-2 ${
                              flagged
                                ? "bg-[#C8102E]/30 text-[#FFE4E6] border-l-2 border-[#FF7588]"
                                : "text-[#CBD5E1]"
                            }`}
                          >
                            <span className="inline-block w-5 select-none text-[11px] text-[#94A3B8]">
                              {idx + 1}
                            </span>
                            {line}
                          </div>
                        );
                      })}
                    </code>
                  </pre>
                </div>
              </div>
            )}

            {viewMode !== "exposed" && (
              <div
                className={`p-4 sm:p-6 space-y-3.5 border-t lg:border-t-0 border-[var(--border)] ${
                  remediationApplied ? "bg-[var(--contained-soft)]/30" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-[var(--contained-ink)]">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>After: Locked-Down Config</span>
                  </span>
                  <span className="font-mono text-xs font-bold text-[var(--contained-ink)]">
                    Risk {specimen.remediatedScore}
                  </span>
                </div>

                <p className="text-sm leading-[1.65] text-[var(--ink-body)]">
                  {lens === "plain"
                    ? specimen.plainRemediationSummary
                    : specimen.technicalRemediationSummary}
                </p>

                <div className="rounded-[2px] border border-[var(--contained-border)] bg-[var(--code-bg)]">
                  <pre className="p-3.5 sm:p-4 font-mono text-xs leading-[1.7] text-[#E2E8F0] whitespace-pre-wrap break-words">
                    <code>
                      {specimen.remediatedCode.map((line, idx) => {
                        const improved =
                          specimen.remediatedHighlightLines.includes(idx);
                        return (
                          <div
                            key={idx}
                            className={`px-2 -mx-2 ${
                              improved
                                ? "bg-[#047857]/35 text-[#D1FAE5] border-l-2 border-[#34D399]"
                                : "text-[#CBD5E1]"
                            }`}
                          >
                            <span className="inline-block w-5 select-none text-[11px] text-[#94A3B8]">
                              {idx + 1}
                            </span>
                            {line}
                          </div>
                        );
                      })}
                    </code>
                  </pre>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Flagged Findings Strip */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-[var(--border)] bg-[var(--surface)] px-4 sm:px-6 py-4">
            {specimen.flaggedFindings.map((finding) => (
              <div key={finding.label} className="flex items-start gap-2.5">
                <AlertTriangle
                  className="h-4 w-4 text-[var(--crimson-bright)] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="text-sm leading-[1.55]">
                  <span className="font-semibold text-[var(--ink)]">
                    {finding.label}:{" "}
                  </span>
                  <span className="text-[var(--ink-body)]">
                    {lens === "plain"
                      ? finding.plainDetail
                      : finding.technicalDetail}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div role="status" aria-live="polite" className="sr-only">
            {liveStatus}
          </div>
        </div>
      </section>
    </div>
  );
}
