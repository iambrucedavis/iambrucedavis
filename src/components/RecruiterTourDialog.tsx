"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  FileDown,
  ShieldCheck,
  X,
} from "lucide-react";
import { PORTFOLIO_PROJECTS, SITE_PROFILE } from "@/data/site";
import { usePortfolio } from "./PortfolioContext";

let cachedDisplayTransitionSupport: boolean | undefined;

function canTransitionDisplay(): boolean {
  if (cachedDisplayTransitionSupport !== undefined) {
    return cachedDisplayTransitionSupport;
  }
  if (
    typeof window === "undefined" ||
    !window.CSS?.supports?.("transition-behavior", "allow-discrete") ||
    !document.body
  ) {
    return false;
  }
  const probe = document.createElement("div");
  probe.style.cssText =
    "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  void getComputedStyle(probe).display;
  probe.style.display = "none";
  cachedDisplayTransitionSupport = getComputedStyle(probe).display === "block";
  probe.remove();
  return cachedDisplayTransitionSupport;
}

function supportsTopLayerExit(): boolean {
  return (
    typeof window !== "undefined" &&
    Boolean(window.CSS?.supports?.("overlay", "auto")) &&
    canTransitionDisplay()
  );
}

const ROLE_TRACKS = [
  {
    id: "glassbox" as const,
    roleBadge: "AI Security · IAM",
    metricPlain: "91 -> 16 simulated risk reduction",
    metricTech: "ATT&CK T1528 · OWASP LLM06 · RFC 8693",
  },
  {
    id: "shadowvet" as const,
    roleBadge: "GRC · Third-Party Risk",
    metricPlain: "Instant Block / Guardrail / Approve brief",
    metricTech: "NIST AI RMF 1.0 · OWASP LLM02/03 · ZDR",
  },
  {
    id: "nightwatch" as const,
    roleBadge: "CTI · SOC Detection",
    metricPlain: "3 breach replays with stop controls",
    metricTech: "ATT&CK · ATLAS AML.T0051 · Entra ID KQL",
  },
] as const;

interface RecruiterTourDialogProps {
  open: boolean;
  onClose: () => void;
}

export function RecruiterTourDialog({
  open,
  onClose,
}: RecruiterTourDialogProps) {
  const { lens, setLens } = usePortfolio();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  const animatedClose = useCallback(async () => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open) {
      onClose();
      return;
    }

    if (!supportsTopLayerExit()) {
      dialog.setAttribute("data-closing", "");
      const animations = dialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => setTimeout(r, 340)),
        ]);
      }
      if (!dialog.hasAttribute("data-closing")) return;
      dialog.removeAttribute("data-closing");
    }

    dialog.close();
    onClose();
  }, [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      dialog.removeAttribute("data-closing");
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      void animatedClose();
    }
  }, [open, animatedClose]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) {
      void animatedClose();
    }
  };

  const handleCancel = (e: React.SyntheticEvent<HTMLDialogElement>) => {
    e.preventDefault();
    void animatedClose();
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_PROFILE.email);
    } catch {
      const input = document.createElement("input");
      input.value = SITE_PROFILE.email;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2400);
  };

  const handleJumpToSection = (sectionId: string) => {
    void animatedClose();
    window.setTimeout(() => {
      const el = document.getElementById(sectionId);
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  return (
    <dialog
      ref={dialogRef}
      id="recruiter-tour-dialog"
      aria-modal="true"
      aria-labelledby="recruiter-tour-heading"
      onClick={handleBackdropClick}
      onCancel={handleCancel}
      className="stage-dossier-dialog"
    >
      <div className="relative h-full w-full">
        <div
          ref={sheetRef}
          className="stage-dossier-sheet fixed inset-y-0 right-0 flex h-[100dvh] w-full max-w-[500px] flex-col justify-between overflow-y-auto stage-scroll-clean border-l border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--ink)] shadow-[-24px_0_72px_-16px_rgba(0,0,0,0.55)]"
        >
          <div>
            {/* Sticky Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--bg-elevated)] px-5 sm:px-6 py-3">
              <h2
                id="recruiter-tour-heading"
                className="flex items-center gap-2 font-mono text-xs font-bold tracking-[0.11em] uppercase text-[var(--ink)]"
              >
                <Clock
                  className="h-3.5 w-3.5 text-[var(--crimson-bright)] shrink-0"
                  aria-hidden="true"
                />
                <span>10-Second Recruiter Tour</span>
              </h2>

              <button
                type="button"
                autoFocus
                onClick={() => void animatedClose()}
                aria-label="Close 10-Second Recruiter Tour"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] px-3 text-xs font-semibold text-[var(--ink)] hover:border-[var(--crimson)] hover:text-[var(--crimson-bright)] cursor-pointer transition-colors"
              >
                <span>Close</span>
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Step 01: Role Fit & Enterprise Snapshot */}
            <div className="border-b border-[var(--border)] px-5 sm:px-6 py-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold tracking-[0.1em] uppercase text-[var(--crimson-bright)]">
                  01 · Candidate Fit Snapshot
                </span>

                <div
                  role="radiogroup"
                  aria-label="Tour reading mode"
                  className="inline-flex items-center rounded-[2px] border border-[var(--border-strong)] bg-[var(--surface)] p-0.5"
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={lens === "plain"}
                    onClick={() => setLens("plain")}
                    className={`min-h-[36px] rounded-[2px] px-2.5 text-[11px] font-semibold cursor-pointer transition-colors ${
                      lens === "plain"
                        ? "bg-[var(--crimson)] text-white"
                        : "text-[var(--muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    Recruiter
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={lens === "technical"}
                    onClick={() => setLens("technical")}
                    className={`min-h-[36px] rounded-[2px] px-2.5 text-[11px] font-semibold cursor-pointer transition-colors ${
                      lens === "technical"
                        ? "bg-[var(--crimson)] text-white"
                        : "text-[var(--muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    Technical
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--ink)]">
                  {SITE_PROFILE.fullName}
                </p>
                <p className="text-sm leading-[1.6] text-[var(--ink-body)]">
                  {lens === "plain"
                    ? "15+ years defending enterprise accounts at Bank of America, Wells Fargo, and Starbucks. Builds live interactive tools that turn hidden identity and AI risks into clear business and security decisions."
                    : "15+ years in regulated enterprise IAM & HashiCorp Vault governance (Bank of America, Wells Fargo, Starbucks). Translates OAuth, NHI, and Shadow AI tradecraft into MITRE ATT&CK / ATLAS, OWASP LLM, and NIST AI RMF controls."}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[
                  "CTI · Threat Intelligence",
                  "GRC · AI Vendor Risk",
                  "AI Security · IAM",
                  "PMP · ISC2 CC",
                  "Charlotte, NC / Remote",
                ].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--ink)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Step 02: 1-Click Live Demos Mapped to Open Roles */}
            <div className="border-b border-[var(--border)] px-5 sm:px-6 py-5 space-y-3.5">
              <div className="space-y-1">
                <p className="font-mono text-[11px] font-bold tracking-[0.1em] uppercase text-[var(--crimson-bright)]">
                  02 · Test a Live Tool by Role (1 Click)
                </p>
                <p className="text-xs text-[var(--muted)]">
                  Every demo runs live in-browser—no login, slides, or setup required.
                </p>
              </div>

              <div className="space-y-2.5">
                {ROLE_TRACKS.map((track) => {
                  const project = PORTFOLIO_PROJECTS.find(
                    (p) => p.id === track.id
                  );
                  if (!project) return null;

                  return (
                    <Link
                      key={project.id}
                      href={project.href}
                      onClick={() => void animatedClose()}
                      className="group block rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] p-3.5 hover:border-[var(--crimson)] transition-colors"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="font-mono text-xs font-bold uppercase"
                              style={{ color: project.accentTextVar }}
                            >
                              {project.index} · {project.name}
                            </span>
                            <span className="rounded-[2px] border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--muted)]">
                              {track.roleBadge}
                            </span>
                          </div>
                          <div className="font-display text-sm font-bold text-[var(--ink)] group-hover:text-[var(--crimson-bright)] transition-colors">
                            {lens === "plain"
                              ? project.plainTitle
                              : project.shortTitle}
                          </div>
                          <div className="font-mono text-[11px] text-[var(--muted)]">
                            {lens === "plain"
                              ? track.metricPlain
                              : track.metricTech}
                          </div>
                        </div>

                        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[2px] border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] group-hover:border-[var(--crimson)] group-hover:text-[var(--crimson-bright)] transition-colors">
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </span>
                      </div>

                      <div className="mt-2.5 border-t border-[var(--border)] pt-2 space-y-1">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.07em] uppercase text-[var(--ink)]">
                          <span
                            className="h-1.5 w-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: project.accentVar }}
                            aria-hidden="true"
                          />
                          <span>Why This Matters Now</span>
                        </span>
                        <p className="text-xs leading-[1.52] text-[var(--ink-body)]">
                          {project.activeThreatContext}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Step 03: Fast Navigation */}
            <div className="px-5 sm:px-6 py-4 space-y-2.5">
              <p className="font-mono text-[11px] font-bold tracking-[0.1em] uppercase text-[var(--muted)]">
                03 · Skip Straight to Proof
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleJumpToSection("experience")}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] px-3 text-xs font-semibold text-[var(--ink)] hover:border-[var(--crimson)] cursor-pointer transition-colors"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[var(--crimson-bright)]" aria-hidden="true" />
                  <span>Experience &amp; Skills</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleJumpToSection("briefs")}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] px-3 text-xs font-semibold text-[var(--ink)] hover:border-[var(--crimson)] cursor-pointer transition-colors"
                >
                  <span>Threat Briefs</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[var(--muted)]" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Sticky Footer: Instant Resume & Email */}
          <div className="sticky bottom-0 border-t border-[var(--border)] bg-[var(--bg-elevated)] px-5 sm:px-6 py-4 space-y-2.5">
            <div className="flex flex-col sm:flex-row gap-2">
              <a
                href={SITE_PROFILE.resumePath}
                download="Bruce-Eric-Davis-Resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="primary-cta flex-1 inline-flex min-h-[46px] items-center justify-center gap-2 px-4 text-xs font-semibold tracking-[0.07em] uppercase"
              >
                <FileDown className="h-4 w-4" aria-hidden="true" />
                <span>Download Resume (PDF)</span>
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] px-4 text-xs font-semibold tracking-[0.06em] uppercase text-[var(--ink)] hover:border-[var(--crimson)] cursor-pointer transition-colors"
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
                    <span>Copy Email</span>
                  </>
                )}
              </button>
            </div>
            <div role="status" aria-live="polite" className="sr-only">
              {copied ? `Copied ${SITE_PROFILE.email} to clipboard.` : ""}
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
