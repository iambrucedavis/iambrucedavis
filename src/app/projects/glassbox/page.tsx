import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUpRight,
  ExternalLink,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { AnimatedStencil } from "@/components/AnimatedStencil";
import { GlassboxCaseStudy } from "@/components/GlassboxCaseStudy";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SITE_PROFILE } from "@/data/site";

export const metadata: Metadata = {
  title: "GLASSBOX — Cloud & AI Permission Exposure Auditor | Bruce Eric Davis",
  description:
    "Interactive case study for GLASSBOX: auditing cloud bots, Microsoft Entra ID service principals, GCP IAM bindings, and AI tool manifests.",
};

const AUDIT_CHECKS = [
  {
    code: "GB-ENTRA-01",
    surface: "Microsoft Entra ID Service Principals",
    severity: "CRITICAL",
    finding:
      "Flags tenant-wide read/write scopes (Directory.ReadWrite.All, Mail.ReadWrite, Files.ReadWrite.All) granted to automated bots or unowned apps.",
    remediation: "Enforce ApplicationAccessPolicy + RFC 8693 token downscoping",
    mitre: "ATT&CK T1528 · T1098",
  },
  {
    code: "GB-CRED-02",
    surface: "Static Secrets & Stale Credentials",
    severity: "HIGH",
    finding:
      "Identifies long-lived client secrets without rotation policies attached to non-human accounts and CI/CD pipelines.",
    remediation: "Migrate to HashiCorp Vault dynamic leases or OIDC Workload Identity",
    mitre: "ATT&CK T1552.001",
  },
  {
    code: "GB-MCP-03",
    surface: "MCP Tool Manifests & AI Guardrails",
    severity: "CRITICAL",
    finding:
      "Audits Model Context Protocol (MCP) server manifests for wildcard filesystem or database scopes and unrestricted outbound URL fetches.",
    remediation: "Pin read-only parameterized tools + require human approval gates",
    mitre: "ATLAS AML.T0051.001",
  },
  {
    code: "GB-IAM-04",
    surface: "Cloud IAM Primitive Roles",
    severity: "HIGH",
    finding:
      "Detects overly broad owner roles (such as GCP roles/owner) attached to AI indexing or orchestration service accounts.",
    remediation: "Replace with bucket-conditioned custom IAM roles and zero JSON keys",
    mitre: "ATT&CK T1078.004",
  },
] as const;

export default function GlassboxProjectPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <SiteHeader />

      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-8 py-8 sm:py-12 space-y-12">
          {/* Top Breadcrumb & Hero */}
          <div className="space-y-6 border-b border-[var(--border-strong)] pb-8">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 font-mono text-xs font-semibold tracking-[0.06em] uppercase"
            >
              <Link
                href="/#projects"
                className="inline-flex min-h-[44px] items-center gap-1.5 text-[var(--muted)] hover:text-[var(--crimson-bright)] transition-colors"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>All Projects</span>
              </Link>
              <span className="text-[var(--border-strong)]" aria-hidden="true">
                /
              </span>
              <span className="text-[var(--gold-ink)]">
                Project 01 · Cloud &amp; AI Permission Auditor
              </span>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 space-y-4">
                <div className="space-y-1.5">
                  <h1 className="font-display font-bold text-4xl sm:text-5xl leading-[1.04] tracking-[-0.03em] text-[var(--ink)]">
                    GLASSBOX
                  </h1>
                  <p className="font-display font-semibold text-xl sm:text-2xl tracking-[-0.015em] text-[var(--gold-ink)]">
                    Cloud &amp; AI Permission Exposure Auditor
                  </p>
                </div>

                <p className="max-w-[62ch] text-base sm:text-[17px] leading-[1.7] text-[var(--ink-body)]">
                  Automated AI assistants and cloud bots often hold master keys to company email, files, and databases without anyone noticing. GLASSBOX inspects those hidden permissions, explains the risk clearly, and produces a locked-down replacement config you can copy and apply.
                </p>

                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
                  <a
                    href={SITE_PROFILE.glassboxLiveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="primary-cta inline-flex min-h-[48px] items-center justify-center gap-2 px-5 text-xs font-semibold tracking-[0.08em] uppercase"
                  >
                    <span>Open Live App</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>

                  <a
                    href="#interactive-audit"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] px-5 text-xs font-semibold tracking-[0.08em] uppercase text-[var(--ink)] hover:border-[var(--crimson)] transition-colors"
                  >
                    <span>Try Interactive Demo</span>
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-4 flex justify-center">
                <div className="relative w-full max-w-[220px] sm:max-w-[250px] aspect-square rounded-[2px] border border-[var(--gold-border)] bg-[var(--bg-recessed)] tactical-dots p-5 overflow-hidden">
                  <AnimatedStencil
                    variant="glassbox"
                    src="/stencils/glassbox-key.png"
                    alt=""
                    priority
                    className="relative z-10 h-full w-full"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Architecture Pipeline + Audit Workbench */}
          <GlassboxCaseStudy />

          {/* Problem & Analyst Approach */}
          <section
            aria-labelledby="glassbox-problem-heading"
            className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10 border-y border-[var(--border-strong)] py-9"
          >
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase text-[var(--crimson-bright)]">
                <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                <span>The Problem</span>
              </div>
              <h2
                id="glassbox-problem-heading"
                className="font-display font-bold text-2xl tracking-[-0.02em] text-balance"
              >
                Machine and AI accounts outnumber employees—and rarely get checked.
              </h2>
              <p className="text-sm leading-[1.7] text-[var(--ink-body)]">
                When teams connect an AI helper or cloud workflow to Microsoft Entra ID, Google Cloud, or tool servers, they often reuse broad admin keys with no expiration date. If a key leaks or an attacker tricks the AI with hidden instructions, the damage spreads across every system that key can reach.
              </p>
            </div>

            <div className="space-y-2.5 md:border-l md:border-[var(--border)] md:pl-9">
              <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase text-[var(--contained-ink)]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>How GLASSBOX Solves It</span>
              </div>
              <h2 className="font-display font-bold text-2xl tracking-[-0.02em] text-balance">
                Turn raw permission files into clear, copy-ready fixes.
              </h2>
              <p className="text-sm leading-[1.7] text-[var(--ink-body)]">
                GLASSBOX pairs deterministic rule checks with plain-language explanations—helping security analysts, identity engineers, and AI platform teams shrink wildcard roles, replace permanent secrets with short-lived tokens, and require human approval before risky actions.
              </p>
            </div>
          </section>

          {/* Core Audit Coverage: Structured Rule Matrix */}
          <section aria-labelledby="glassbox-coverage-heading" className="space-y-5">
            <div className="space-y-1">
              <p className="font-mono text-xs font-bold uppercase text-[var(--gold-ink)]">
                Audit Coverage · Detection Rules
              </p>
              <h2
                id="glassbox-coverage-heading"
                className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.02em]"
              >
                What GLASSBOX Checks
              </h2>
            </div>

            <div className="rounded-[2px] border border-[var(--border-strong)] divide-y divide-[var(--border)] bg-[var(--card)] overflow-hidden">
              {AUDIT_CHECKS.map((item) => (
                <div
                  key={item.code}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-4 px-5 py-5 items-start"
                >
                  <div className="lg:col-span-3 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[var(--gold-ink)]">
                        {item.code}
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
                    <h3 className="font-display font-bold text-base text-[var(--ink)]">
                      {item.surface}
                    </h3>
                    <span className="inline-block rounded-[2px] border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono text-xs font-semibold text-[var(--ink-body)]">
                      {item.mitre}
                    </span>
                  </div>

                  <p className="lg:col-span-5 text-sm leading-[1.65] text-[var(--ink-body)]">
                    {item.finding}
                  </p>

                  <div className="lg:col-span-4 lg:border-l lg:border-[var(--border)] lg:pl-5 space-y-1">
                    <div className="font-mono text-xs font-bold uppercase text-[var(--contained-ink)]">
                      Recommended Fix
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
              className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold tracking-[0.06em] uppercase text-[var(--muted)] hover:text-[var(--ink)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Portfolio</span>
            </Link>

            <Link
              href="/projects/shadowvet"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-bold tracking-[0.06em] uppercase text-[var(--crimson-bright)] hover:underline"
            >
              <span>Next Project: SHADOWVET Vendor Risk</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
