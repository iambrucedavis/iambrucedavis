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
      setTimeout(() => setCopied(false), 2200);
    } catch {
      const input = document.createElement("input");
      input.value = SITE_PROFILE.email;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      id="contact-resume-drawer"
      aria-labelledby="contact-drawer-title"
      onClick={handleBackdropClick}
      onCancel={handleCancel}
      className="stage-dossier-dialog"
    >
      <div className="relative h-full w-full">
        <aside
          ref={sheetRef}
          className="stage-dossier-sheet fixed inset-y-0 right-0 flex h-[100svh] w-full max-w-[440px] flex-col justify-between overflow-y-auto stage-scroll-clean border-l border-[var(--crimson)]/35 bg-[#0D1017] text-[var(--ink)] shadow-[-28px_0_84px_-16px_rgba(0,0,0,0.85)]"
        >
          <div>
            {/* Sticky Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[var(--border)] bg-[#0D1017] px-6 py-4">
              <div className="flex items-center gap-2.5 font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--ink)]">
                <span
                  className="h-2 w-2 bg-[var(--crimson)] shadow-[0_0_10px_rgba(239,35,60,0.9)]"
                  aria-hidden="true"
                />
                <span id="contact-drawer-title">RESUME &amp; CONTACT</span>
              </div>

              <button
                type="button"
                autoFocus
                onClick={() => void animatedClose()}
                aria-label="Close Resume and Contact Drawer"
                className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] px-2.5 py-1 font-mono text-[10.5px] font-medium tracking-[0.1em] uppercase text-[var(--ink)] hover:border-[var(--crimson)] hover:text-[var(--crimson-bright)] cursor-pointer transition-colors"
              >
                <span>ESC</span>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Identity & Background */}
            <div className="border-b border-[var(--border)] px-6 py-6 space-y-4">
              <div>
                <p className="font-mono text-[10.5px] font-semibold tracking-[0.15em] uppercase text-[var(--crimson-bright)]">
                  {SITE_PROFILE.fullName.toUpperCase()}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold tracking-[-0.03em] text-[var(--ink)]">
                  {SITE_PROFILE.roleTitle}
                </h2>
                <p className="mt-1 font-mono text-[11px] text-[var(--muted)]">
                  {SITE_PROFILE.location}
                </p>
              </div>

              <p className="text-[13.5px] leading-[1.65] text-[var(--ink-body)]">
                {SITE_PROFILE.contactNote}
              </p>

              <div className="flex flex-wrap gap-1.5">
                {SITE_PROFILE.credentials.map((cred) => (
                  <span
                    key={cred}
                    className="rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] px-2.5 py-1 font-mono text-[10.5px] font-semibold tracking-[0.08em] uppercase text-[var(--ink)]"
                  >
                    {cred}
                  </span>
                ))}
              </div>

              <div className="pt-1 grid grid-cols-3 gap-2">
                {EXPERIENCE_HIGHLIGHTS.map((item) => (
                  <div
                    key={item.org}
                    className="rounded-[2px] border border-[var(--border)] bg-[var(--card)] px-2.5 py-2"
                  >
                    <div className="font-mono text-[10px] font-bold tracking-[0.05em] uppercase text-[var(--ink)]">
                      {item.org}
                    </div>
                    <div className="mt-0.5 text-[10.5px] leading-snug text-[var(--muted)]">
                      {item.domain.split("&")[0].trim()}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Direct Email Copy */}
            <div className="border-b border-[var(--border)] px-6 py-5 space-y-2.5">
              <div className="font-mono text-[10.5px] font-semibold tracking-[0.13em] uppercase text-[var(--muted)]">
                DIRECT EMAIL
              </div>
              <div className="flex items-center justify-between gap-3 rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] px-3.5 py-2.5">
                <a
                  href={`mailto:${SITE_PROFILE.email}`}
                  className="flex items-center gap-2.5 min-w-0 hover:text-[var(--crimson-bright)]"
                >
                  <Mail
                    className="h-4 w-4 shrink-0 text-[var(--crimson)]"
                    aria-hidden="true"
                  />
                  <span className="truncate font-mono text-xs font-medium text-[var(--ink)]">
                    {SITE_PROFILE.email}
                  </span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-[2px] border px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.1em] uppercase cursor-pointer transition-colors ${
                    copied
                      ? "border-[var(--contained)] bg-[var(--contained)] text-white"
                      : "border-[var(--crimson)] bg-[var(--crimson)] text-white hover:bg-[var(--crimson-bright)]"
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3" aria-hidden="true" />
                      <span>COPIED</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      <span>COPY</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Resume Download */}
            <div className="border-b border-[var(--border)] px-6 py-5 space-y-2.5">
              <div className="font-mono text-[10.5px] font-semibold tracking-[0.13em] uppercase text-[var(--muted)]">
                RESUME
              </div>
              <a
                href={SITE_PROFILE.resumePath}
                download="Bruce-Eric-Davis-Resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="primary-cta flex w-full items-center justify-between gap-3 px-4 py-3 font-mono text-[11px] font-semibold tracking-[0.11em] uppercase"
              >
                <span className="inline-flex items-center gap-2.5">
                  <FileDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Download 1-Page Resume</span>
                </span>
                <span className="text-[10.5px] text-white/80">PDF</span>
              </a>
            </div>

            {/* External Channels */}
            <div className="px-6 py-5 space-y-2.5">
              <div className="font-mono text-[10.5px] font-semibold tracking-[0.13em] uppercase text-[var(--muted)]">
                PROFILES &amp; LIVE WORK
              </div>
              <div className="space-y-2">
                <a
                  href={SITE_PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-[2px] border border-[var(--border)] bg-[var(--card)] px-3.5 py-2.5 hover:border-[var(--crimson)]/60 transition-colors"
                >
                  <div>
                    <div className="font-mono text-xs font-semibold text-[var(--ink)]">
                      LinkedIn
                    </div>
                    <div className="font-mono text-[10.5px] text-[var(--muted)]">
                      linkedin.com/in/iambrucedavis
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-[var(--muted)]" aria-hidden="true" />
                </a>

                <a
                  href={SITE_PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-[2px] border border-[var(--border)] bg-[var(--card)] px-3.5 py-2.5 hover:border-[var(--crimson)]/60 transition-colors"
                >
                  <div>
                    <div className="font-mono text-xs font-semibold text-[var(--ink)]">
                      GitHub
                    </div>
                    <div className="font-mono text-[10.5px] text-[var(--muted)]">
                      github.com/iambrucedavis
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-[var(--muted)]" aria-hidden="true" />
                </a>

                <a
                  href={SITE_PROFILE.glassboxLiveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-[2px] border border-[var(--gold)]/40 bg-[var(--card)] px-3.5 py-2.5 hover:border-[var(--gold)] transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <Shield className="h-4 w-4 text-[var(--gold-ink)]" aria-hidden="true" />
                    <div>
                      <div className="font-mono text-xs font-semibold text-[var(--ink)]">
                        GLASSBOX Live App
                      </div>
                      <div className="font-mono text-[10.5px] text-[var(--muted)]">
                        glassbox.iambrucedavis.com
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-[var(--gold-ink)]" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[var(--border)] bg-[#08090D] px-6 py-3.5 font-mono text-[10px] tracking-[0.13em] uppercase text-[var(--muted)]">
            <span>IAMBRUCEDAVIS.COM</span>
            <span className="font-semibold text-[var(--ink)]">CHARLOTTE, NC</span>
          </div>
        </aside>
      </div>
    </dialog>
  );
}
