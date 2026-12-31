"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SITE_PROFILE } from "@/data/site";
import { usePortfolio } from "./PortfolioContext";

export function SiteFooter() {
  const { openContact } = usePortfolio();

  return (
    <footer className="mt-auto border-t border-[var(--border)] bg-[#06070A]">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-8 py-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <span
                className="h-2 w-2 bg-[var(--crimson)] shadow-[0_0_10px_rgba(239,35,60,0.8)] shrink-0"
                aria-hidden="true"
              />
              <span className="font-display text-xs font-bold tracking-[0.13em] uppercase text-[var(--ink)]">
                {SITE_PROFILE.fullName}
              </span>
            </div>
            <p className="font-mono text-[11px] text-[var(--muted)]">
              {SITE_PROFILE.roleTitle} · {SITE_PROFILE.location}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] font-semibold tracking-[0.09em] uppercase text-[var(--muted)]">
            <Link
              href="/projects/glassbox"
              className="hover:text-[var(--gold-ink)] transition-colors"
            >
              GLASSBOX
            </Link>
            <Link
              href="/projects/shadowvet"
              className="hover:text-[var(--crimson-bright)] transition-colors"
            >
              SHADOWVET
            </Link>
            <Link
              href="/projects/nightwatch"
              className="hover:text-[var(--slate)] transition-colors"
            >
              NIGHTWATCH
            </Link>
            <button
              type="button"
              onClick={openContact}
              className="inline-flex items-center gap-1 uppercase text-[var(--ink)] hover:text-[var(--crimson-bright)] cursor-pointer transition-colors"
            >
              <span>Resume &amp; Contact</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[var(--border)] pt-5 font-mono text-[11px] tracking-[0.08em] uppercase text-[var(--muted)]">
          <span>© 2026 {SITE_PROFILE.fullName.toUpperCase()}</span>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href={`mailto:${SITE_PROFILE.email}`}
              className="hover:text-[var(--ink)] transition-colors"
            >
              {SITE_PROFILE.email}
            </a>
            <a
              href={SITE_PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--ink)] transition-colors"
            >
              GitHub ↗
            </a>
            <a
              href={SITE_PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--ink)] transition-colors"
            >
              LinkedIn ↗
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
