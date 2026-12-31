"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  FileDown,
  Mail,
  Shield,
  X,
} from "lucide-react";
import { CONTACT_INFO, HERO_CONTENT } from "@/data/portfolio";
import { usePortfolio } from "./PortfolioContext";

export function BriefingDossier() {
  const { dossierOpen, closeDossier, triggerClick } = usePortfolio();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (dossierOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [dossierOpen]);

  const handleCopyEmail = async () => {
    triggerClick("tick");
    try {
      await navigator.clipboard.writeText(CONTACT_INFO.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      const input = document.createElement("input");
      input.value = CONTACT_INFO.email;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (sheetRef.current && !sheetRef.current.contains(e.target as Node)) {
      triggerClick("drawer");
      closeDossier();
    }
  };

  const handleCancel = (e: React.SyntheticEvent<HTMLDialogElement>) => {
    e.preventDefault();
    triggerClick("drawer");
    closeDossier();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="dossier-title"
      onClick={handleBackdropClick}
      onCancel={handleCancel}
      onClose={closeDossier}
      className="dossier-dialog"
    >
      <div className="relative h-full w-full">
        <div
          ref={sheetRef}
          className="dossier-sheet fixed inset-y-0 right-0 h-full w-full max-w-[460px] border-l border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] flex flex-col justify-between overflow-y-auto"
        >
          <div>
            {/* Top Bar */}
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[var(--border)] bg-[var(--surface)] px-6 py-4">
              <div className="flex items-center gap-2 font-mono text-xs font-bold tracking-[0.12em] uppercase">
                <span
                  className="h-2 w-2 bg-[var(--accent)]"
                  aria-hidden="true"
                />
                <span id="dossier-title">BRIEFING DOSSIER</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  triggerClick("drawer");
                  closeDossier();
                }}
                aria-label="Close Briefing Dossier"
                className="dossier-btn inline-flex items-center gap-1.5 border border-[var(--border-strong)] bg-[var(--card)] px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.1em] uppercase text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
              >
                <span>ESC</span>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Identity Profile Block */}
            <div className="p-6 border-b border-[var(--border)] bg-[var(--card)] space-y-4">
              <div>
                <p className="font-mono text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--accent)] mb-1.5">
                  {HERO_CONTENT.fileRef}
                </p>
                <h2 className="font-display font-bold text-3xl tracking-[-0.03em] text-[var(--ink)] leading-tight">
                  {CONTACT_INFO.name}
                </h2>
                <p className="font-mono text-xs text-[var(--muted)] mt-1">
                  {CONTACT_INFO.location}
                </p>
              </div>

              <p className="text-xs sm:text-[13px] leading-[1.65] text-[var(--muted)]">
                {CONTACT_INFO.welcomeNote}
              </p>

              <div className="flex flex-wrap gap-1.5">
                {CONTACT_INFO.credentials.map((cred) => (
                  <span
                    key={cred}
                    className="rounded-[2px] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.09em] uppercase text-[var(--ink)]"
                  >
                    {cred}
                  </span>
                ))}
              </div>
            </div>

            {/* One-Click Email Copy */}
            <div className="p-6 border-b border-[var(--border)] space-y-3">
              <div className="font-mono text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--muted)]">
                DIRECT DISPATCH {"//"} ONE-CLICK COPY
              </div>

              <div className="rounded-[2px] border border-[var(--border)] bg-[var(--card)] p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Mail
                    className="h-4 w-4 text-[var(--accent)] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-mono text-xs sm:text-[13px] font-medium text-[var(--ink)] truncate">
                    {CONTACT_INFO.email}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className={`dossier-btn inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[10px] font-bold tracking-[0.09em] uppercase border shrink-0 cursor-pointer ${
                    copied
                      ? "border-[var(--amber)] bg-[var(--amber)] text-[var(--amber-ink)]"
                      : "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)] hover:bg-[var(--accent)] hover:border-[var(--accent)] hover:text-[var(--accent-ink)]"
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

            {/* 1-Page Resume Download */}
            <div className="p-6 border-b border-[var(--border)] space-y-3">
              <div className="font-mono text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--muted)]">
                QUICK OVERVIEW &amp; BACKGROUND
              </div>

              <a
                href={CONTACT_INFO.resumePath}
                download="Bruce-Davis-1-Page-Resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => triggerClick("tick")}
                className="dossier-btn w-full inline-flex items-center justify-between gap-3 border border-[var(--accent)] bg-[var(--accent)] px-4 py-3.5 font-mono text-xs font-semibold tracking-[0.09em] uppercase text-[var(--accent-ink)] hover:opacity-90"
              >
                <span className="inline-flex items-center gap-2.5">
                  <FileDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Download 1-Page Resume (PDF)</span>
                </span>
                <span className="text-[10px] opacity-80">PDF</span>
              </a>
            </div>

            {/* Verified External Channels */}
            <div className="p-6 space-y-3">
              <div className="font-mono text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--muted)]">
                VERIFIED CHANNELS
              </div>

              <div className="space-y-2.5">
                <a
                  href={CONTACT_INFO.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => triggerClick("tick")}
                  className="dossier-btn flex items-center justify-between gap-3 border border-[var(--border)] bg-[var(--card)] px-4 py-3 hover:border-[var(--ink)]"
                >
                  <span className="inline-flex items-center gap-3">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4 text-[var(--ink)]"
                      aria-hidden="true"
                    >
                      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                      <path d="M9 18c-4.51 2-5-2-7-2" />
                    </svg>
                    <span className="flex flex-col">
                      <span className="font-mono text-xs font-bold text-[var(--ink)]">
                        GitHub
                      </span>
                      <span className="font-mono text-[10px] text-[var(--muted)]">
                        github.com/iambrucedavis
                      </span>
                    </span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[var(--muted)]" aria-hidden="true" />
                </a>

                <a
                  href={CONTACT_INFO.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => triggerClick("tick")}
                  className="dossier-btn flex items-center justify-between gap-3 border border-[var(--border)] bg-[var(--card)] px-4 py-3 hover:border-[var(--ink)]"
                >
                  <span className="inline-flex items-center gap-3">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4 text-[var(--ink)]"
                      aria-hidden="true"
                    >
                      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                      <rect width="4" height="12" x="2" y="9" />
                      <circle cx="4" cy="4" r="2" />
                    </svg>
                    <span className="flex flex-col">
                      <span className="font-mono text-xs font-bold text-[var(--ink)]">
                        LinkedIn
                      </span>
                      <span className="font-mono text-[10px] text-[var(--muted)]">
                        linkedin.com/in/iambrucedavis
                      </span>
                    </span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[var(--muted)]" aria-hidden="true" />
                </a>

                <a
                  href={CONTACT_INFO.glassbox}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => triggerClick("tick")}
                  className="dossier-btn flex items-center justify-between gap-3 border border-[var(--border)] bg-[var(--card)] px-4 py-3 hover:border-[var(--accent)]"
                >
                  <span className="inline-flex items-center gap-3">
                    <Shield className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                    <span className="flex flex-col">
                      <span className="font-mono text-xs font-bold text-[var(--ink)]">
                        GLASSBOX Live Demo
                      </span>
                      <span className="font-mono text-[10px] text-[var(--muted)]">
                        glassbox.iambrucedavis.com
                      </span>
                    </span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* Drawer Footer */}
          <div className="border-t border-[var(--border)] bg-[var(--surface)] px-6 py-4 flex items-center justify-between font-mono text-[10px] tracking-[0.1em] uppercase text-[var(--muted)]">
            <span>WWW.IAMBRUCEDAVIS.COM</span>
            <span className="text-[var(--amber)] font-semibold">
              STATUS: AVAILABLE
            </span>
          </div>
        </div>
      </div>
    </dialog>
  );
}
