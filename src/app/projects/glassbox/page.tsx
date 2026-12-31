import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowUpRight, ShieldAlert, ShieldCheck } from "lucide-react";
import { AnimatedStencil } from "@/components/AnimatedStencil";
import { GlassboxCaseStudy } from "@/components/GlassboxCaseStudy";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SITE_PROFILE } from "@/data/site";

export const metadata: Metadata = {
  title: "GLASSBOX — Cloud & AI Permission Exposure Auditor | Bruce Eric Davis",
  description:
    "Interactive case study for GLASSBOX: auditing Entra ID service principals, GCP IAM bindings, and MCP tool manifests to expose non-human identity blast radius.",
};

const AUDIT_CHECKS = [
  {
    code: "GB-ENTRA-01",
    surface: "Microsoft Entra ID Service Principals",
    severity: "CRITICAL",
    finding:
      "Flags tenant-wide delegated or application scopes (Directory.ReadWrite.All, Mail.ReadWrite, Files.ReadWrite.All) granted to autonomous agents or unowned apps.",
    remediation: "Enforce ApplicationAccessPolicy + RFC 8693 token downscoping",
    mitre: "ATT&CK T1528 · T1098",
  },
  {
    code: "GB-CRED-02",
    surface: "Static Secrets & Stale Credentials",
    severity: "HIGH",
    finding:
      "Identifies long-lived client secrets without rotation policies attached to non-human identities and CI/CD pipelines.",
    remediation: "Migrate to HashiCorp Vault dynamic leases or OIDC Workload Identity",
    mitre: "ATT&CK T1552.001",
  },
  {
    code: "GB-MCP-03",
    surface: "MCP Tool Manifests & Agentic Guardrails",
    severity: "CRITICAL",
    finding:
      "Audits Model Context Protocol (MCP) server manifests for wildcard filesystem/database execution scopes and unrestricted outbound URL fetches.",
    remediation: "Pin read-only parameterized tools + require HITL confirmation gates",
    mitre: "ATLAS AML.T0051.001",
  },
  {
    code: "GB-IAM-04",
    surface: "Cloud IAM Primitive Roles",
    severity: "HIGH",
    finding:
      "Detects overly broad primitive bindings (such as GCP roles/owner) attached to RAG or orchestration service accounts.",
    remediation: "Replace with bucket-conditioned custom IAM roles and zero JSON keys",
    mitre: "ATT&CK T1078.004",
  },
] as const;

export default function GlassboxProjectPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <SiteHeader />

      <main className="flex-1">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-8 py-10 sm:py-14 space-y-14">
          {/* Top Breadcrumb & Hero */}
          <div className="space-y-6 border-b border-[var(--border-strong)] pb-10">
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] font-semibold tracking-[0.11em] uppercase">
              <Link
                href="/#projects"
                className="inline-flex items-center gap-1.5 text-[var(--muted)] hover:text-[var(--crimson-bright)] transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>All Projects</span>
              </Link>
              <span className="text-[var(--border-strong)]" aria-hidden="true">
                /
              </span>
              <span className="text-[var(--gold-ink)]">
                PROJECT 01 {"//"} NON-HUMAN IDENTITY &amp; AI PERMISSION AUDIT
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-8 space-y-4">
                <div className="space-y-1.5">
                  <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-[3.4rem] leading-[1.02] tracking-[-0.035em] text-[var(--ink)]">
                    GLASSBOX
                  </h1>
                  <p className="font-display font-semibold text-xl sm:text-2xl tracking-[-0.02em] text-[var(--gold-ink)]">
                    Cloud &amp; AI Permission Exposure Auditor
                  </p>
                </div>

                <p className="max-w-[62ch] text-base sm:text-[17px] leading-[1.7] text-[var(--ink-body)]">
                  Autonomous AI agents and cloud integrations routinely inherit wildcard admin tokens, unrotated secrets, and unguarded tool scopes. GLASSBOX scans those hidden permission graphs into prioritized threat findings and copy-ready least-privilege remediation diffs.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href={SITE_PROFILE.glassboxLiveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="primary-cta inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold tracking-[0.09em] uppercase"
                  >
                    <span>Launch Live App</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>

                  <a
                    href="#interactive-audit"
                    className="inline-flex items-center gap-2 rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] px-5 py-3 text-xs font-semibold tracking-[0.09em] uppercase text-[var(--ink)] hover:border-[var(--crimson)] transition-colors"
                  >
                    <span>Run Interactive Audit</span>
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {/* Illuminated Animated Obsidian Key Specimen */}
              <div className="lg:col-span-4 flex justify-center">
                <div className="relative w-full max-w-[270px] aspect-square rounded-[2px] border border-[var(--gold)]/35 bg-[#0B0D13] tactical-dots p-6 overflow-hidden">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-40 w-40 rounded-full bg-[var(--gold)]/20 blur-[48px]"
                  />
                  <AnimatedStencil
                    variant="glassbox"
                    src="/stencils/glassbox-key.png"
                    alt="Skeleton key taped to a wall with a gold crown tag representing over-privileged admin tokens"
                    priority
                    className="relative z-10 h-full w-full"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Architecture Pipeline + Laser Audit Policy Diff */}
          <GlassboxCaseStudy />

          {/* Problem & Analyst Approach */}
          <section
            aria-label="Threat Model and Analyst Approach"
            className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 border-y border-[var(--border-strong)] py-10"
          >
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] font-bold tracking-[0.12em] uppercase text-[#FF6B7D]">
                <ShieldAlert className="h-4 w-4 text-[var(--crimson)]" aria-hidden="true" />
                <span>The Threat Problem</span>
              </div>
              <h2 className="font-display font-bold text-2xl tracking-[-0.02em] text-balance">
                Non-human identities outnumber humans—and rarely get audited.
              </h2>
              <p className="text-sm leading-[1.7] text-[var(--ink-body)]">
                When teams wire an LLM assistant or RAG pipeline into Microsoft Entra ID, Google Cloud, or MCP tool servers, they routinely reuse broad service principals or static API keys with no owner and no expiry. If an attacker steals a token or triggers indirect prompt injection, the blast radius spans every downstream datastore the agent can touch.
              </p>
            </div>

            <div className="space-y-3 md:border-l md:border-[var(--border)] md:pl-10">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] font-bold tracking-[0.12em] uppercase text-[#34D399]">
                <ShieldCheck className="h-4 w-4 text-[var(--contained)]" aria-hidden="true" />
                <span>The Analyst Approach</span>
              </div>
              <h2 className="font-display font-bold text-2xl tracking-[-0.02em] text-balance">
                Turn raw IAM &amp; MCP manifests into executable remediation.
              </h2>
              <p className="text-sm leading-[1.7] text-[var(--ink-body)]">
                GLASSBOX pairs deterministic permission checks with plain-language risk prioritization—helping threat analysts, IAM engineers, and AI platform teams isolate wildcard roles, enforce OAuth 2.0 RFC 8693 token downscoping, and put human-in-the-loop gates on destructive agent actions before deployment.
              </p>
            </div>
          </section>

          {/* Core Audit Coverage: Structured Rule Matrix */}
          <section aria-label="Core Detection Rules Matrix" className="space-y-5">
            <div className="space-y-1">
              <p className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--gold-ink)]">
                AUDIT COVERAGE // DETECTION RULES MATRIX
              </p>
              <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.025em]">
                What GLASSBOX Evaluates
              </h2>
            </div>

            <div className="rounded-[2px] border border-[var(--border-strong)] divide-y divide-[var(--border)] bg-[var(--card)] overflow-hidden">
              {AUDIT_CHECKS.map((item) => (
                <div
                  key={item.code}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-4 px-5 py-5 items-start hover:bg-[#161A25] transition-colors"
                >
                  <div className="lg:col-span-3 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold tracking-[0.08em] text-[var(--gold-ink)]">
                        {item.code}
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
                    <h3 className="font-display font-bold text-base text-[var(--ink)]">
                      {item.surface}
                    </h3>
                    <span className="inline-block rounded-[2px] border border-[var(--border)] bg-[#090B10] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[var(--ink-body)]">
                      {item.mitre}
                    </span>
                  </div>

                  <p className="lg:col-span-5 text-sm leading-[1.65] text-[var(--ink-body)]">
                    {item.finding}
                  </p>

                  <div className="lg:col-span-4 lg:border-l lg:border-[var(--border)] lg:pl-5 space-y-1">
                    <div className="font-mono text-[10.5px] font-bold uppercase tracking-[0.09em] text-[#34D399]">
                      Remediation Control
                    </div>
                    <p className="text-sm leading-[1.55] text-[var(--ink)] font-medium">
                      {item.remediation}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Bottom Navigation Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-6">
            <Link
              href="/#projects"
              className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.09em] uppercase text-[var(--muted)] hover:text-[var(--ink)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Portfolio</span>
            </Link>

            <Link
              href="/projects/shadowvet"
              className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.09em] uppercase text-[var(--crimson-bright)] hover:text-white transition-colors"
            >
              <span>Next Project: SHADOWVET Vendor Risk</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
