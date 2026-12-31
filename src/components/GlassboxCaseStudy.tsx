"use client";

import React, { useEffect, useState } from "react";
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

interface AuditSpecimen {
  id: string;
  ruleCode: string;
  tabTitle: string;
  surface: string;
  severity: "CRITICAL" | "HIGH";
  mitre: string[];
  exposedScore: number;
  remediatedScore: number;
  riskSummary: string;
  remediationSummary: string;
  flaggedFindings: {
    label: string;
    detail: string;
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
    surface: "Microsoft Entra ID · Non-Human Identity",
    severity: "CRITICAL",
    mitre: ["ATT&CK T1528", "ATT&CK T1098", "ATT&CK T1552.001"],
    exposedScore: 91,
    remediatedScore: 16,
    riskSummary:
      "Tenant-wide application grants combined with a 24-month static client secret allow silent exfiltration of every executive mailbox if the secret leaks or an agent is prompt-injected.",
    remediationSummary:
      "Replaces tenant-wide application scopes with RFC 8693 scoped delegated access limited to an RBAC security group and eliminates static secrets via Workload Identity Federation.",
    flaggedFindings: [
      {
        label: "Wildcard Tenant Scope",
        detail: "Directory.ReadWrite.All & Mail.ReadWrite granted without ApplicationAccessPolicy scoping.",
      },
      {
        label: "Unrotated Static Secret",
        detail: "24-month client secret stored in CI/CD environment variables (no Vault dynamic lease).",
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
    surface: "Model Context Protocol · Enterprise AI Agent",
    severity: "CRITICAL",
    mitre: ["ATLAS AML.T0051.001", "ATLAS AML.T0054", "ATT&CK T1041"],
    exposedScore: 88,
    remediatedScore: 14,
    riskSummary:
      "Unguarded wildcard tool execution and unrestricted outbound fetch allow an indirect prompt injection inside an external PDF or invite to query CRM tables and exfiltrate records silently.",
    remediationSummary:
      "Pins MCP tools to read-only parameterized handlers, disables external egress, and enforces mandatory human-in-the-loop (HITL) approval before any state mutation.",
    flaggedFindings: [
      {
        label: "No Human-in-the-Loop Gate",
        detail: "hitlConfirmation is disabled on destructive database and filesystem tools.",
      },
      {
        label: "Unrestricted Outbound Egress",
        detail: "allowExternalFetch permits silent data exfiltration via outbound URLs.",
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
    surface: "Google Cloud IAM · RAG Indexing Service Account",
    severity: "HIGH",
    mitre: ["ATT&CK T1078.004", "ATT&CK T1530"],
    exposedScore: 79,
    remediatedScore: 12,
    riskSummary:
      "Attaching the primitive roles/owner binding to a document-indexing service account gives a compromised RAG container full project takeover capability, including KMS and IAM edits.",
    remediationSummary:
      "Replaces primitive roles/owner with a custom least-privilege object-viewer role conditioned strictly on the single knowledge-base bucket and strips exported JSON keys.",
    flaggedFindings: [
      {
        label: "Primitive Owner Binding",
        detail: "roles/owner grants 4,000+ permissions including IAM policy modification.",
      },
      {
        label: "Exported Static Key File",
        detail: "User-managed JSON service account key lacks expiry or workload binding.",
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
  const [activeId, setActiveId] = useState<string>(AUDIT_SPECIMENS[0].id);
  const [viewMode, setViewMode] = useState<"diff" | "exposed" | "remediated">("diff");
  const [scanning, setScanning] = useState<boolean>(false);
  const [remediationApplied, setRemediationApplied] = useState<boolean>(false);
  const [copied, setCopied] = useState(false);

  const specimen =
    AUDIT_SPECIMENS.find((s) => s.id === activeId) ?? AUDIT_SPECIMENS[0];

  useEffect(() => {
    if (!scanning) return;
    const t = window.setTimeout(() => setScanning(false), 1600);
    return () => window.clearTimeout(t);
  }, [scanning]);

  const handleSelectSpecimen = (id: string) => {
    setActiveId(id);
    setRemediationApplied(false);
    setScanning(true);
  };

  const handleRunScan = () => {
    setRemediationApplied(false);
    setScanning(true);
  };

  const handleApplyFix = () => {
    setScanning(false);
    setRemediationApplied((prev) => !prev);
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
    window.setTimeout(() => setCopied(false), 2000);
  };

  const displayedScore = remediationApplied
    ? specimen.remediatedScore
    : specimen.exposedScore;
  const ringCircumference = 2 * Math.PI * 26;
  const ringOffset =
    ringCircumference - (displayedScore / 100) * ringCircumference;
  const ringColor = remediationApplied ? "#10B981" : "#EF233C";

  return (
    <div className="space-y-12">
      {/* Animated 4-Stage Audit Pipeline */}
      <section aria-label="GLASSBOX Audit Pipeline Architecture" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--gold-ink)]">
            ARCHITECTURE // DETERMINISTIC AUDIT PIPELINE
          </p>
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--muted)]">
            ZERO-TRUST PERMISSION GRAPH → REMEDIATION
          </span>
        </div>

        <div className="rounded-[2px] border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-stretch">
            {[
              {
                step: "01",
                title: "Manifest Ingestion",
                detail: "Parses Entra ID service principals, GCP IAM bindings, and MCP server JSON manifests.",
                accent: "#94A3B8",
              },
              {
                step: "02",
                title: "Static Rule Engine",
                detail: "Flags wildcard admin scopes, static unrotated secrets, and missing HITL gates.",
                accent: "#FBBF24",
              },
              {
                step: "03",
                title: "ATT&CK & ATLAS Map",
                detail: "Links over-privileged tokens to real adversary abuse paths and blast radius.",
                accent: "#EF233C",
              },
              {
                step: "04",
                title: "Least-Privilege Diff",
                detail: "Generates scoped RFC 8693, Vault lease, and custom IAM policy replacements.",
                accent: "#10B981",
              },
            ].map((stage, idx) => (
              <div
                key={stage.step}
                className="group relative flex flex-col justify-between rounded-[2px] border border-[var(--border)] bg-[#0B0D13] p-4 space-y-2.5 hover:border-[var(--crimson)]/45 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span
                    className="font-mono text-[11px] font-bold tracking-[0.1em]"
                    style={{ color: stage.accent }}
                  >
                    STAGE {stage.step}
                  </span>
                  {idx < 3 && (
                    <ArrowRight
                      className="hidden md:block h-3.5 w-3.5 text-[var(--muted)] group-hover:text-[var(--crimson-bright)] group-hover:translate-x-0.5 transition-all"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <div className="space-y-1">
                  <h3 className="font-display font-bold text-base text-[var(--ink)]">
                    {stage.title}
                  </h3>
                  <p className="text-xs leading-[1.6] text-[var(--muted)]">
                    {stage.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Live Laser Audit Scanner & Policy Diff Workbench */}
      <section
        id="interactive-audit"
        aria-label="Interactive GLASSBOX Sample Audit and Policy Diff"
        className="space-y-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--crimson-bright)]">
              INTERACTIVE AUDIT LAB // LIVE SCAN &amp; POLICY DIFF
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.025em] text-[var(--ink)]">
              Scan Real Permission Findings &amp; Apply Least-Privilege
            </h2>
          </div>

          {/* View Mode Toggle */}
          <div
            role="radiogroup"
            aria-label="Policy Diff View Mode"
            className="inline-flex items-center self-start lg:self-auto rounded-[2px] border border-[var(--border)] bg-[#0B0D13] p-0.5"
          >
            {(
              [
                { id: "diff", label: "Side-by-Side" },
                { id: "exposed", label: "Exposed" },
                { id: "remediated", label: "Remediated" },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                role="radio"
                aria-checked={viewMode === mode.id}
                onClick={() => setViewMode(mode.id)}
                className={`rounded-[2px] px-3 py-1.5 text-[11px] font-semibold tracking-[0.06em] uppercase cursor-pointer transition-colors ${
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

        {/* 3 Specimen Selector Tabs */}
        <div
          role="tablist"
          aria-label="GLASSBOX sample audit configurations"
          className="grid grid-cols-1 md:grid-cols-3 gap-3"
        >
          {AUDIT_SPECIMENS.map((item) => {
            const active = item.id === specimen.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectSpecimen(item.id)}
                className={`text-left rounded-[2px] px-4 py-3.5 border transition-all cursor-pointer ${
                  active
                    ? "border-[var(--crimson)] bg-[#151924] shadow-[0_0_24px_-10px_rgba(239,35,60,0.5)]"
                    : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--border-strong)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold tracking-[0.08em] text-[var(--gold-ink)]">
                    {item.ruleCode}
                  </span>
                  <span
                    className={`rounded-[2px] px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                      item.severity === "CRITICAL"
                        ? "bg-[var(--crimson-soft)] text-[#FF6B7D]"
                        : "bg-[var(--gold-soft)] text-[var(--gold-ink)]"
                    }`}
                  >
                    {item.severity}
                  </span>
                </div>
                <div className="mt-1 font-display font-bold text-base text-[var(--ink)]">
                  {item.tabTitle}
                </div>
                <div className="mt-0.5 text-xs text-[var(--muted)] truncate">
                  {item.surface}
                </div>
              </button>
            );
          })}
        </div>

        {/* Main Interactive Diff Workbench */}
        <div className="rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] overflow-hidden shadow-[var(--card-shadow)]">
          {/* Interactive Score Ring + Scan & Apply Fix Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] bg-[#0C0F16] px-5 py-4">
            <div className="flex flex-wrap items-center gap-4">
              {/* Animated Circular Blast-Radius Gauge */}
              <div className="flex items-center gap-3">
                <svg viewBox="0 0 64 64" className="h-12 w-12 shrink-0" aria-hidden="true">
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    fill="none"
                    stroke="rgba(255,255,255,0.1)"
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
                    className="transition-all duration-700 ease-out"
                  />
                  <text
                    x="32"
                    y="36"
                    textAnchor="middle"
                    fill={ringColor}
                    className="font-mono text-[13px] font-bold"
                  >
                    {displayedScore}
                  </text>
                </svg>

                <div>
                  <div className="font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--muted)]">
                    {scanning
                      ? "SCANNING MANIFEST..."
                      : remediationApplied
                        ? "POST-FIX RESIDUAL"
                        : "BLAST RADIUS SCORE"}
                  </div>
                  <div className="flex items-center gap-2 font-mono text-xs font-bold">
                    <span className="text-[#FF6B7D]">
                      {specimen.exposedScore}
                    </span>
                    <ArrowRight className="h-3 w-3 text-[var(--muted)]" aria-hidden="true" />
                    <span className="text-[var(--contained)]">
                      {specimen.remediatedScore} / 100
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {specimen.mitre.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-[2px] border border-[var(--border)] bg-[#11141C] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[var(--ink-body)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleRunScan}
                className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--crimson)]/60 bg-[var(--crimson-soft)] px-3 py-1.5 text-[11px] font-semibold tracking-[0.08em] uppercase text-[#FF6B7D] hover:bg-[var(--crimson)] hover:text-white cursor-pointer transition-colors"
              >
                <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{scanning ? "Scanning..." : "Run Laser Scan"}</span>
              </button>

              <button
                type="button"
                onClick={handleApplyFix}
                className={`inline-flex items-center gap-1.5 rounded-[2px] border px-3 py-1.5 text-[11px] font-semibold tracking-[0.08em] uppercase cursor-pointer transition-colors ${
                  remediationApplied
                    ? "border-[var(--contained)] bg-[var(--contained)] text-white"
                    : "border-[var(--contained)]/55 bg-[var(--contained-soft)] text-[#34D399] hover:bg-[var(--contained)] hover:text-white"
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {remediationApplied ? "Fix Applied ✓" : "Simulate Fix"}
                </span>
              </button>

              <button
                type="button"
                onClick={handleCopyRemediation}
                className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1.5 text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--ink)] hover:border-[var(--crimson)] cursor-pointer transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--contained)]" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy JSON</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Code Diff Panels */}
          <div
            className={`grid grid-cols-1 ${
              viewMode === "diff" ? "lg:grid-cols-2 lg:divide-x lg:divide-[var(--border)]" : ""
            }`}
          >
            {viewMode !== "remediated" && (
              <div className="p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-[0.1em] uppercase text-[#FF6B7D]">
                    <ShieldAlert className="h-4 w-4 text-[var(--crimson)]" aria-hidden="true" />
                    <span>Exposed Manifest (Flagged)</span>
                  </span>
                  <span className="font-mono text-[11px] font-bold text-[#FF6B7D]">
                    RISK {specimen.exposedScore}
                  </span>
                </div>

                <div className="relative overflow-hidden rounded-[2px] border border-[var(--crimson)]/25 bg-[#07080B]">
                  {scanning && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 z-20 h-[3px] bg-[var(--crimson)] shadow-[0_0_18px_4px_rgba(239,35,60,0.8)] laser-scan-bar"
                    />
                  )}
                  <pre className="overflow-x-auto p-4 font-mono text-xs leading-[1.7] text-[#E2E8F0]">
                    <code>
                      {specimen.exposedCode.map((line, idx) => {
                        const flagged = specimen.exposedHighlightLines.includes(idx);
                        return (
                          <div
                            key={idx}
                            className={`px-2 -mx-2 transition-colors ${
                              flagged
                                ? "bg-[#EF233C]/22 text-[#FFE4E6] border-l-2 border-[#EF233C]"
                                : "text-[#CBD5E1]"
                            }`}
                          >
                            <span className="inline-block w-5 select-none text-[10px] text-[#64748B]">
                              {idx + 1}
                            </span>
                            {line}
                          </div>
                        );
                      })}
                    </code>
                  </pre>
                </div>

                <p className="text-sm leading-[1.6] text-[var(--ink-body)]">
                  {specimen.riskSummary}
                </p>
              </div>
            )}

            {viewMode !== "exposed" && (
              <div
                className={`p-5 sm:p-6 space-y-4 border-t lg:border-t-0 border-[var(--border)] transition-colors ${
                  remediationApplied ? "bg-[var(--contained-soft)]/20" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-[0.1em] uppercase text-[#34D399]">
                    <ShieldCheck className="h-4 w-4 text-[var(--contained)]" aria-hidden="true" />
                    <span>Least-Privilege Remediation</span>
                  </span>
                  <span className="font-mono text-[11px] font-bold text-[#34D399]">
                    RESIDUAL {specimen.remediatedScore}
                  </span>
                </div>

                <div className="rounded-[2px] border border-[var(--contained)]/30 bg-[#07080B]">
                  <pre className="overflow-x-auto p-4 font-mono text-xs leading-[1.7] text-[#E2E8F0]">
                    <code>
                      {specimen.remediatedCode.map((line, idx) => {
                        const improved = specimen.remediatedHighlightLines.includes(idx);
                        return (
                          <div
                            key={idx}
                            className={`px-2 -mx-2 ${
                              improved
                                ? "bg-[#10B981]/22 text-[#D1FAE5] border-l-2 border-[#10B981]"
                                : "text-[#CBD5E1]"
                            }`}
                          >
                            <span className="inline-block w-5 select-none text-[10px] text-[#64748B]">
                              {idx + 1}
                            </span>
                            {line}
                          </div>
                        );
                      })}
                    </code>
                  </pre>
                </div>

                <p className="text-sm leading-[1.6] text-[var(--ink-body)]">
                  {specimen.remediationSummary}
                </p>
              </div>
            )}
          </div>

          {/* Bottom Flagged Findings Strip */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-[var(--border)] bg-[#0A0C12] px-5 sm:px-6 py-4">
            {specimen.flaggedFindings.map((finding) => (
              <div key={finding.label} className="flex items-start gap-2.5">
                <AlertTriangle
                  className="h-4 w-4 text-[var(--crimson)] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="text-xs leading-[1.55]">
                  <span className="font-semibold text-[var(--ink)]">
                    {finding.label}:{" "}
                  </span>
                  <span className="text-[var(--muted)]">{finding.detail}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
