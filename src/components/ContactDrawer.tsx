"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  FileDown,
  Mail,
  Shield,
  X,
} from "lucide-react";
import { EXPERIENCE_HIGHLIGHTS, SITE_PROFILE } from "@/data/site";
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

export function ContactDrawer() {
  const { contactOpen, closeContact } = usePortfolio();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  const animatedClose = useCallback(async () => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open) {
      closeContact();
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
    closeContact();
  }, [closeContact]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (contactOpen) {
      dialog.removeAttribute("data-closing");
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      void animatedClose();
    }
  }, [contactOpen, animatedClose]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (sheetRef.current && !sheetRef.current.contains(e.target as Node)) {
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
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      const input = document.createElement("input");
      input.value = SITE_PROFILE.email;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      id="contact-resume-drawer"
      aria-modal="true"
      aria-labelledby="contact-drawer-heading"
      onClick={handleBackdropClick}
      onCancel={handleCancel}
      className="stage-dossier-dialog"
    >
      <div className="relative h-full w-full">
        <div
          ref={sheetRef}
          className="stage-dossier-sheet fixed inset-y-0 right-0 flex h-[100dvh] w-full max-w-[440px] flex-col justify-between overflow-y-auto stage-scroll-clean border-l border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--ink)] shadow-[-24px_0_72px_-16px_rgba(0,0,0,0.55)]"
        >
          <div>
            {/* Sticky Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[var(--border)] bg-[var(--bg-elevated)] px-5 sm:px-6 py-3">
              <h2
                id="contact-drawer-heading"
                className="flex items-center gap-2.5 font-mono text-xs font-bold tracking-[0.12em] uppercase text-[var(--ink)]"
              >
                <span
                  className="h-2.5 w-2.5 bg-[var(--crimson)]"
                  aria-hidden="true"
                />
                <span>Resume &amp; Contact</span>
              </h2>

              <button
                type="button"
                autoFocus
                onClick={() => void animatedClose()}
                aria-label="Close Resume and Contact dialog"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] px-3 text-xs font-semibold text-[var(--ink)] hover:border-[var(--crimson)] hover:text-[var(--crimson-bright)] cursor-pointer transition-colors"
              >
                <span>Close</span>
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Identity & Background */}
            <div className="border-b border-[var(--border)] px-5 sm:px-6 py-5 space-y-4">
              <div>
                <p className="font-mono text-xs font-bold tracking-[0.1em] uppercase text-[var(--crimson-bright)]">
                  {SITE_PROFILE.fullName}
                </p>
                <p className="mt-1 font-display text-2xl font-bold tracking-[-0.025em] text-[var(--ink)]">
                  {SITE_PROFILE.roleTitle}
                </p>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  {SITE_PROFILE.location}
                </p>
              </div>

              <p className="text-sm leading-[1.65] text-[var(--ink-body)]">
                {SITE_PROFILE.contactNote}
              </p>

              <div className="flex flex-wrap gap-2">
                {SITE_PROFILE.credentials.map((cred) => (
                  <span
                    key={cred}
                    className="rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--ink)]"
                  >
                    {cred}
                  </span>
                ))}
              </div>

              <div className="pt-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
                {EXPERIENCE_HIGHLIGHTS.map((item) => (
                  <div
                    key={item.org}
                    className="rounded-[2px] border border-[var(--border)] bg-[var(--card)] px-3 py-2.5"
                  >
                    <div className="text-xs font-bold text-[var(--ink)]">
                      {item.org}
                    </div>
                    <div className="mt-0.5 text-xs text-[var(--muted)]">
                      {item.sector}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Direct Email Copy */}
            <div className="border-b border-[var(--border)] px-5 sm:px-6 py-5 space-y-2.5">
              <div className="font-mono text-xs font-semibold tracking-[0.08em] uppercase text-[var(--muted)]">
                Direct Email
              </div>
              <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] p-2">
                <a
                  href={`mailto:${SITE_PROFILE.email}`}
                  className="flex min-h-[44px] items-center gap-2.5 min-w-0 px-2 hover:text-[var(--crimson-bright)]"
                >
                  <Mail
                    className="h-4 w-4 shrink-0 text-[var(--crimson-bright)]"
                    aria-hidden="true"
                  />
                  <span className="truncate font-mono text-xs font-medium text-[var(--ink)]">
                    {SITE_PROFILE.email}
                  </span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-[2px] px-3.5 text-xs font-semibold uppercase cursor-pointer transition-colors ${
                    copied
                      ? "bg-[var(--contained)] text-white"
                      : "bg-[var(--crimson)] text-white hover:bg-[var(--crimson-hover)]"
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <div role="status" aria-live="polite" className="sr-only">
                {copied ? `Email ${SITE_PROFILE.email} copied to clipboard.` : ""}
              </div>
            </div>

            {/* Resume Download */}
            <div className="border-b border-[var(--border)] px-5 sm:px-6 py-5 space-y-2.5">
              <div className="font-mono text-xs font-semibold tracking-[0.08em] uppercase text-[var(--muted)]">
                Resume
              </div>
              <a
                href={SITE_PROFILE.resumePath}
                download="Bruce-Eric-Davis-Resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="primary-cta flex min-h-[48px] w-full items-center justify-between gap-3 px-4 py-3 text-xs font-semibold tracking-[0.08em] uppercase"
              >
                <span className="inline-flex items-center gap-2.5">
                  <FileDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Download 1-Page Resume</span>
                </span>
                <span className="font-mono text-xs text-white/90">PDF</span>
              </a>
            </div>

            {/* External Channels */}
            <div className="px-5 sm:px-6 py-5 space-y-2.5">
              <div className="font-mono text-xs font-semibold tracking-[0.08em] uppercase text-[var(--muted)]">
                Profiles &amp; Live App
              </div>
              <div className="space-y-2">
                <a
                  href={SITE_PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[52px] items-center justify-between rounded-[2px] border border-[var(--border)] bg-[var(--card)] px-4 py-2.5 hover:border-[var(--crimson-border)] transition-colors"
                >
                  <div>
                    <div className="text-sm font-semibold text-[var(--ink)]">
                      LinkedIn
                    </div>
                    <div className="font-mono text-xs text-[var(--muted)]">
                      linkedin.com/in/iambrucedavis
                    </div>
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 text-[var(--muted)]"
                    aria-hidden="true"
                  />
                </a>

                <a
                  href={SITE_PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[52px] items-center justify-between rounded-[2px] border border-[var(--border)] bg-[var(--card)] px-4 py-2.5 hover:border-[var(--crimson-border)] transition-colors"
                >
                  <div>
                    <div className="text-sm font-semibold text-[var(--ink)]">
                      GitHub
                    </div>
                    <div className="font-mono text-xs text-[var(--muted)]">
                      github.com/iambrucedavis
                    </div>
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 text-[var(--muted)]"
                    aria-hidden="true"
                  />
                </a>

                <a
                  href={SITE_PROFILE.glassboxLiveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[52px] items-center justify-between rounded-[2px] border border-[var(--gold-border)] bg-[var(--card)] px-4 py-2.5 hover:border-[var(--gold)] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Shield
                      className="h-4 w-4 text-[var(--gold-ink)] shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      <div className="text-sm font-semibold text-[var(--ink)]">
                        GLASSBOX Live App
                      </div>
                      <div className="font-mono text-xs text-[var(--muted)]">
                        glassbox.iambrucedavis.com
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 text-[var(--gold-ink)] shrink-0"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--bg-recessed)] px-5 sm:px-6 py-3.5 font-mono text-xs tracking-[0.06em] uppercase text-[var(--muted)]">
            <span>iambrucedavis.com</span>
            <span className="font-semibold text-[var(--ink)]">Charlotte, NC</span>
          </div>
        </div>
      </div>
    </dialog>
  );
}
