"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { SITE_PROFILE } from "@/data/site";
import { usePortfolio } from "./PortfolioContext";

const NAV_LINKS = [
  { label: "Projects", href: "/#projects", matchPrefix: "/projects" },
  { label: "Intel Briefs", href: "/#briefs", matchPrefix: "/briefs" },
  { label: "Experience", href: "/#experience", matchPrefix: "/experience" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const { openContact } = usePortfolio();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg-translucent)] backdrop-blur-xl">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-8">
        <div className="flex h-16 items-center justify-between gap-2 sm:gap-4 min-w-0">
          {/* Brand Anchor with Glowing Signal Red Beacon */}
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="group inline-flex items-center gap-2.5 min-w-0"
          >
            <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full rounded-[1px] bg-[var(--crimson)] opacity-75 blur-[3px] group-hover:opacity-100 transition-opacity" />
              <span className="relative inline-flex h-2.5 w-2.5 bg-[var(--crimson)] transition-transform duration-200 group-hover:rotate-45" />
            </span>
            <span className="flex flex-col sm:flex-row sm:items-baseline sm:gap-2.5 min-w-0">
              <span className="font-display text-[13px] sm:text-sm font-bold tracking-[0.09em] sm:tracking-[0.12em] uppercase text-[var(--ink)] group-hover:text-[var(--crimson-bright)] transition-colors truncate">
                {SITE_PROFILE.fullName}
              </span>
              <span className="hidden lg:inline font-mono text-[11px] font-medium tracking-[0.1em] uppercase text-[var(--muted)] shrink-0">
                {"//"} CYBER THREAT INTELLIGENCE
              </span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 shrink-0">
            {NAV_LINKS.map((link) => {
              const active = pathname.startsWith(link.matchPrefix);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative py-1 text-xs font-semibold tracking-[0.09em] uppercase transition-colors ${
                    active
                      ? "text-[var(--crimson-bright)]"
                      : "text-[var(--muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {link.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-[var(--crimson)] shadow-[0_0_10px_rgba(239,35,60,0.8)]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openContact();
              }}
              className="primary-cta inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 text-[11px] font-semibold tracking-[0.09em] uppercase cursor-pointer whitespace-nowrap"
            >
              <span className="sm:hidden">Resume</span>
              <span className="hidden sm:inline">Resume &amp; Contact</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-site-nav"
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex md:hidden items-center justify-center rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] p-2 text-[var(--ink)] hover:border-[var(--crimson)] cursor-pointer shrink-0"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Compact Mobile Nav Panel */}
        {mobileOpen && (
          <nav
            id="mobile-site-nav"
            aria-label="Mobile navigation"
            className="md:hidden border-t border-[var(--border)] py-3 flex flex-wrap items-center gap-x-6 gap-y-2"
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-1 font-mono text-xs font-semibold tracking-[0.11em] uppercase text-[var(--ink)] hover:text-[var(--crimson-bright)]"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
