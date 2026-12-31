"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import { SITE_PROFILE } from "@/data/site";
import { usePortfolio } from "./PortfolioContext";

const NAV_LINKS = [
  { label: "Projects", href: "/#projects", matchPrefix: "/projects" },
  { label: "About", href: "/#about", matchPrefix: "/about" },
  { label: "Threat Briefs", href: "/#briefs", matchPrefix: "/briefs" },
  { label: "Experience", href: "/#experience", matchPrefix: "/experience" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const { openContact, theme, toggleTheme, lens, setLens } = usePortfolio();
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg-translucent)] backdrop-blur-xl">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-8">
        <div className="flex min-h-[68px] items-center justify-between gap-2 sm:gap-4 min-w-0">
          {/* Brand Anchor */}
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="group inline-flex min-h-[44px] items-center gap-2.5 min-w-0 py-1"
          >
            <span
              className="relative flex h-2.5 w-2.5 shrink-0"
              aria-hidden="true"
            >
              <span className="relative inline-flex h-2.5 w-2.5 bg-[var(--crimson)] transition-transform duration-200 group-hover:rotate-45" />
            </span>
            <span className="flex flex-col min-w-0">
              <span className="font-display text-sm font-bold tracking-[0.06em] sm:tracking-[0.08em] uppercase text-[var(--ink)] group-hover:text-[var(--crimson-bright)] transition-colors whitespace-nowrap">
                <span className="sm:hidden">{SITE_PROFILE.shortName}</span>
                <span className="hidden sm:inline">{SITE_PROFILE.fullName}</span>
              </span>
              <span className="hidden xl:block font-mono text-[11px] font-medium tracking-[0.06em] text-[var(--muted)] truncate">
                Cyber Threat Intelligence
              </span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-1 shrink-0"
          >
            {NAV_LINKS.map((link) => {
              const active = pathname.startsWith(link.matchPrefix);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative inline-flex min-h-[44px] items-center px-3 text-xs font-semibold tracking-[0.06em] uppercase transition-colors ${
                    active
                      ? "text-[var(--crimson-bright)]"
                      : "text-[var(--muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {link.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3 bottom-1.5 h-[2px] bg-[var(--crimson)]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls: Reading Mode (Desktop) + Theme Toggle + Contact CTA + Mobile Menu */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Compact Desktop Reading Mode Switch */}
            <div
              role="radiogroup"
              aria-label="Reading mode"
              className="hidden md:inline-flex items-center rounded-[2px] border border-[var(--border-strong)] bg-[var(--surface)] p-0.5"
            >
              <button
                type="button"
                role="radio"
                aria-checked={lens === "plain"}
                onClick={() => setLens("plain")}
                className={`min-h-[44px] rounded-[2px] px-2.5 text-xs font-semibold tracking-[0.03em] cursor-pointer transition-colors ${
                  lens === "plain"
                    ? "bg-[var(--crimson)] text-white"
                    : "text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                Plain English
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={lens === "technical"}
                onClick={() => setLens("technical")}
                className={`min-h-[44px] rounded-[2px] px-2.5 text-xs font-semibold tracking-[0.03em] cursor-pointer transition-colors ${
                  lens === "technical"
                    ? "bg-[var(--crimson)] text-white"
                    : "text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                Technical
              </button>
            </div>

            {/* Theme Toggle (44x44px touch target) */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              title={
                theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              className="inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] text-[var(--ink)] hover:border-[var(--crimson)] cursor-pointer transition-colors shrink-0"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            {/* Primary Resume & Contact Button (min 44px height) */}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openContact();
              }}
              className="primary-cta inline-flex min-h-[44px] items-center gap-1.5 px-3.5 sm:px-4 text-xs font-semibold tracking-[0.06em] uppercase cursor-pointer whitespace-nowrap"
            >
              <span className="sm:hidden">Resume</span>
              <span className="hidden sm:inline">Resume &amp; Contact</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </button>

            {/* Mobile Menu Button (44x44px touch target) */}
            <button
              ref={menuBtnRef}
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-site-nav"
              aria-label={
                mobileOpen ? "Close menu" : "Open menu"
              }
              className="inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] text-[var(--ink)] hover:border-[var(--crimson)] cursor-pointer shrink-0"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Accessible Mobile Navigation Panel */}
        {mobileOpen && (
          <nav
            id="mobile-site-nav"
            aria-label="Mobile"
            className="lg:hidden border-t border-[var(--border)] py-4 space-y-4"
          >
            <ul className="space-y-1">
              {NAV_LINKS.map((link) => {
                const active = pathname.startsWith(link.matchPrefix);
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMobileOpen(false)}
                      className={`flex min-h-[48px] items-center justify-between rounded-[2px] px-3 text-sm font-semibold tracking-[0.04em] transition-colors ${
                        active
                          ? "bg-[var(--crimson-soft)] text-[var(--crimson-bright)] border-l-2 border-[var(--crimson)]"
                          : "text-[var(--ink)] hover:bg-[var(--surface)]"
                      }`}
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight className="h-4 w-4 text-[var(--muted)]" aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Mobile Reading Mode Control */}
            <div className="border-t border-[var(--border)] pt-3 space-y-2 px-1">
              <div className="text-xs font-semibold text-[var(--muted)]">
                Reading Mode
              </div>
              <div
                role="radiogroup"
                aria-label="Reading mode"
                className="grid grid-cols-2 gap-2"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={lens === "plain"}
                  onClick={() => setLens("plain")}
                  className={`min-h-[44px] rounded-[2px] border px-3 text-xs font-semibold cursor-pointer transition-colors ${
                    lens === "plain"
                      ? "border-[var(--crimson)] bg-[var(--crimson)] text-white"
                      : "border-[var(--border-strong)] bg-[var(--card)] text-[var(--ink)]"
                  }`}
                >
                  Plain English
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={lens === "technical"}
                  onClick={() => setLens("technical")}
                  className={`min-h-[44px] rounded-[2px] border px-3 text-xs font-semibold cursor-pointer transition-colors ${
                    lens === "technical"
                      ? "border-[var(--crimson)] bg-[var(--crimson)] text-white"
                      : "border-[var(--border-strong)] bg-[var(--card)] text-[var(--ink)]"
                  }`}
                >
                  Technical
                </button>
              </div>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
