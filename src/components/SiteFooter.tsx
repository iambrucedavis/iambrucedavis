"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SITE_PROFILE } from "@/data/site";
import { usePortfolio } from "./PortfolioContext";

export function SiteFooter() {
  const { openContact } = usePortfolio();

  return (
    <footer className="mt-auto border-t border-[var(--border)] bg-[var(--bg-recessed)]">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-8 py-10 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <span
                className="h-2.5 w-2.5 bg-[var(--crimson)] shrink-0"
                aria-hidden="true"
              />
              <span className="font-display text-sm font-bold tracking-[0.1em] uppercase text-[var(--ink)]">
                {SITE_PROFILE.fullName}
              </span>
            </div>
            <p className="text-sm text-[var(--muted)]">
              {SITE_PROFILE.roleTitle} · {SITE_PROFILE.location}
            </p>
          </div>

          <nav
            aria-label="Footer projects and contact"
            className="flex flex-wrap items-center gap-2"
          >
            <Link
              href="/projects/glassbox"
              className="inline-flex min-h-[44px] items-center rounded-[2px] px-3 text-xs font-semibold tracking-[0.06em] uppercase text-[var(--ink-body)] hover:bg-[var(--surface)] hover:text-[var(--gold-ink)] transition-colors"
            >
              GLASSBOX
            </Link>
            <Link
              href="/projects/shadowvet"
              className="inline-flex min-h-[44px] items-center rounded-[2px] px-3 text-xs font-semibold tracking-[0.06em] uppercase text-[var(--ink-body)] hover:bg-[var(--surface)] hover:text-[var(--crimson-bright)] transition-colors"
            >
              SHADOWVET
            </Link>
            <Link
              href="/projects/nightwatch"
              className="inline-flex min-h-[44px] items-center rounded-[2px] px-3 text-xs font-semibold tracking-[0.06em] uppercase text-[var(--ink-body)] hover:bg-[var(--surface)] hover:text-[var(--slate-ink)] transition-colors"
            >
              NIGHTWATCH
            </Link>
            <button
              type="button"
              onClick={openContact}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] px-3.5 text-xs font-semibold tracking-[0.06em] uppercase text-[var(--ink)] hover:border-[var(--crimson)] hover:text-[var(--crimson-bright)] cursor-pointer transition-colors"
            >
              <span>Resume &amp; Contact</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </nav>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[var(--border)] pt-5 text-xs text-[var(--muted)]">
          <span>© 2026 {SITE_PROFILE.fullName}</span>
          <div className="flex flex-wrap items-center gap-1">
            <a
              href={`mailto:${SITE_PROFILE.email}`}
              className="inline-flex min-h-[44px] items-center px-2.5 hover:text-[var(--ink)] transition-colors"
            >
              {SITE_PROFILE.email}
            </a>
            <a
              href={SITE_PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center px-2.5 hover:text-[var(--ink)] transition-colors"
            >
              GitHub ↗
            </a>
            <a
              href={SITE_PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center px-2.5 hover:text-[var(--ink)] transition-colors"
            >
              LinkedIn ↗
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
