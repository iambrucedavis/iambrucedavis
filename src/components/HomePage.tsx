"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  Box,
  Check,
  ChevronDown,
  Copy,
  FileDown,
  Layers,
  Mail,
  Pause,
  Play,
} from "lucide-react";
import {
  EXPERIENCE_HIGHLIGHTS,
  SITE_PROFILE,
  THREAT_BRIEFS,
} from "@/data/site";
import { usePortfolio } from "./PortfolioContext";
import { RecruiterTourDialog } from "./RecruiterTourDialog";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import type { ExhibitVariant } from "./ExhibitMesh3D";

const EvidenceWallCanvas3D = dynamic(
  () =>
    import("./EvidenceWallCanvas3D").then((m) => ({
      default: m.EvidenceWallCanvas3D,
    })),
  { ssr: false }
);

const ExhibitMesh3D = dynamic(
  () =>
    import("./ExhibitMesh3D").then((m) => ({
      default: m.ExhibitMesh3D,
    })),
  { ssr: false }
);

interface ExhibitConfig {
  id: ExhibitVariant;
  index: string;
  name: string;
  href: string;
  accentHex: string;
  accentDarkBg: string;
  accentLightBg: string;
  tagPlain: string;
  tagTech: string;
  subPlain: string;
  subTech: string;
  titlePlain: string;
  titleTech: string;
  captionPlain: string;
  captionTech: string;
  stencilSrc: string;
  elevated: boolean;
  baseRotateY: number;
  baseTranslateZ: number;
  printTilt: number;
  ghostTilt: number;
}

const EXHIBITS: ExhibitConfig[] = [
  {
    id: "glassbox",
    index: "01",
    name: "GLASSBOX",
    href: "/projects/glassbox",
    accentHex: "#F5B82E",
    accentDarkBg: "#2A1F06",
    accentLightBg: "#FEF3C7",
    tagPlain: "91 → 16",
    tagTech: "91 → 16 DIFF",
    subPlain: "EXPOSURE DROP",
    subTech: "NHI & MCP AUDIT",
    titlePlain: "Bot & AI Key Audit",
    titleTech: "Non-Human Identity Audit",
    captionPlain:
      "Trace what a hijacked AI bot can reach, then cut wildcard access down to size.",
    captionTech:
      "Inspect Entra ID service principals & MCP manifests with copy-ready RFC 8693 diffs.",
    stencilSrc: "/stencils/glassbox-key.png",
    elevated: false,
    baseRotateY: 13,
    baseTranslateZ: 0,
    printTilt: -1.4,
    ghostTilt: 2.3,
  },
  {
    id: "shadowvet",
    index: "02",
    name: "SHADOWVET",
    href: "/projects/shadowvet",
    accentHex: "#FF4D6A",
    accentDarkBg: "#330B14",
    accentLightBg: "#FDECEE",
    tagPlain: "84 · BLOCK",
    tagTech: "RISK 84 · BLOCK",
    subPlain: "FEATURED EXHIBIT",
    subTech: "NIST AI RMF 1.0",
    titlePlain: "Shadow AI Scorer",
    titleTech: "Shadow AI Vendor TPRM",
    captionPlain:
      "Vet unapproved AI note-takers before private meetings train outside models.",
    captionTech:
      "Weighted 5-axis OSINT, OAuth blast-radius, and Zero-Data-Retention scoring engine.",
    stencilSrc: "/stencils/shadowvet-mug.png",
    elevated: true,
    baseRotateY: 0,
    baseTranslateZ: 44,
    printTilt: 0.9,
    ghostTilt: -2.4,
  },
  {
    id: "nightwatch",
    index: "03",
    name: "NIGHTWATCH",
    href: "/projects/nightwatch",
    accentHex: "#56B4FF",
    accentDarkBg: "#0A1E33",
    accentLightBg: "#DBEAFE",
    tagPlain: "04:12 STOP",
    tagTech: "3 REPLAYS · KQL",
    subPlain: "3 LIVE REPLAYS",
    subTech: "ATT&CK / ATLAS",
    titlePlain: "Breach Timeline",
    titleTech: "Attack-Chain Replay",
    captionPlain:
      "Follow real cloud intrusions minute by minute, then flip the control that breaks the chain.",
    captionTech:
      "Multi-stage Entra ID breach telemetry paired with CAE revocation and hunt queries.",
    stencilSrc: "/stencils/nightwatch-lamp.png",
    elevated: false,
    baseRotateY: -13,
    baseTranslateZ: 0,
    printTilt: 1.4,
    ghostTilt: -2.1,
  },
];

const ATTACK_WIRE_STAGES = [
  {
    step: "01 · ENTRY",
    plainTitle: "One Click or Shadow App",
    techTitle: "Consent Phish / Shadow AI",
    subPlain: "Fake Helper App · Unvetted AI",
    subTech: "T1528 OAuth · Unvetted SaaS",
    color: "#FF4D6A",
    href: "/projects/nightwatch?campaign=pulse-01-oauth-trap",
    offset: "24px",
    zStep: "4px",
  },
  {
    step: "02 · ESCALATION",
    plainTitle: "Over-Trusted Bot Key",
    techTitle: "Wildcard Token Sprawl",
    subPlain: "Quiet Token · Full Inbox",
    subTech: "Mail.ReadWrite · MCP fs:*",
    color: "#F5B82E",
    href: "/projects/glassbox",
    offset: "36px",
    zStep: "14px",
  },
  {
    step: "03 · BLAST RADIUS",
    plainTitle: "Silent Data Leak",
    techTitle: "Graph API / Model Egress",
    subPlain: "Emails · Calls · AI Training",
    subTech: "External ASN · Offshore LLM",
    color: "#56B4FF",
    href: "/projects/shadowvet?vendor=v-01-notepulse",
    offset: "48px",
    zStep: "24px",
  },
  {
    step: "04 · CONTAINMENT",
    plainTitle: "Exact Fix & Stop Rule",
    techTitle: "Least-Privilege Diff & KQL",
    subPlain: "Revoke Token · Scope Bot",
    subTech: "RFC 8693 · CAE · KQL Hunt",
    color: "#34D399",
    href: "/projects/glassbox",
    offset: "60px",
    zStep: "34px",
  },
] as const;

export function HomePage() {
  const { lens, setLens, theme } = usePortfolio();
  const isDark = theme === "dark";

  const [displayMode, setDisplayMode] = useState<"stencils" | "meshes">(
    "stencils"
  );
  const [parallaxEnabled, setParallaxEnabled] = useState<boolean>(true);
  const [prefersReducedMotion, setPrefersReducedMotion] =
    useState<boolean>(false);
  const [activeWing, setActiveWing] = useState<number | null>(null);
  const [pointerUi, setPointerUi] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [isDesktop, setIsDesktop] = useState<boolean>(false);
  const [briefsOpen, setBriefsOpen] = useState<boolean>(false);
  const [activeOrgIdx, setActiveOrgIdx] = useState<number>(0);
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);
  const [tourOpen, setTourOpen] = useState<boolean>(false);

  const stageSectionRef = useRef<HTMLElement>(null);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const scrollProgressRef = useRef<number>(0);

  useEffect(() => {
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqDesk = window.matchMedia("(min-width: 1024px)");

    const sync = () => {
      setPrefersReducedMotion(mqMotion.matches);
      setIsDesktop(mqDesk.matches);
    };
    sync();

    mqMotion.addEventListener("change", sync);
    mqDesk.addEventListener("change", sync);

    const onScroll = () => {
      const el = stageSectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const raw = Math.max(0, Math.min(1, -rect.top / Math.max(1, rect.height)));
      scrollProgressRef.current = raw;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      mqMotion.removeEventListener("change", sync);
      mqDesk.removeEventListener("change", sync);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const effectiveReducedMotion = prefersReducedMotion || !parallaxEnabled;

  const handleStagePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch" || effectiveReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
    pointerRef.current = { x: nx, y: ny };
    setPointerUi({ x: nx, y: ny });
  };

  const handleStagePointerLeave = () => {
    pointerRef.current = { x: 0, y: 0 };
    setPointerUi({ x: 0, y: 0 });
    setActiveWing(null);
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
      input.remove();
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2400);
  };

  const activeOrg =
    EXPERIENCE_HIGHLIGHTS[activeOrgIdx] ?? EXPERIENCE_HIGHLIGHTS[0];

  return (
    <div
      id="top"
      className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]"
    >
      <SiteHeader />

      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {/* ================================================================
            BAND 01: 3D PARALLAX EVIDENCE STAGE (LIVE WEBGL + CURVED ALCOVE)
            ================================================================ */}
        <section
          id="projects"
          ref={stageSectionRef}
          aria-labelledby="hero-heading"
          onPointerMove={handleStagePointerMove}
          onPointerLeave={handleStagePointerLeave}
          className="relative overflow-hidden border-b border-[var(--border)]"
        >
          {/* Full-Bleed Live WebGL GLSL Volumetric Spotlights + OpenGL Floor + 3D Parallax Particles */}
          <EvidenceWallCanvas3D
            theme={theme}
            activeWing={activeWing}
            pointerRef={pointerRef}
            scrollProgressRef={scrollProgressRef}
            reducedMotion={effectiveReducedMotion}
          />

          {/* Subtle Giant Architectural Watermark Numerals Behind the Triptych */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden lg:flex absolute inset-x-0 top-[148px] justify-center select-none overflow-hidden"
            style={{
              transform: effectiveReducedMotion
                ? undefined
                : `translate3d(${pointerUi.x * -24}px, ${pointerUi.y * -14}px, 0)`,
              transition: "transform 240ms ease-out",
            }}
          >
            <span
              className={`font-display font-bold text-[14.5rem] leading-none tracking-[-0.04em] whitespace-nowrap ${
                isDark ? "text-white/[0.032]" : "text-slate-900/[0.045]"
              }`}
            >
              01 &nbsp; 02 &nbsp; 03
            </span>
          </div>

          <div className="relative z-10 mx-auto max-w-[1320px] px-4 sm:px-8 pt-6 pb-8 sm:pt-9 sm:pb-12 space-y-6 lg:space-y-8">
            {/* Compact Top Thesis Band + Pinned Identity Specimen (Zero Intro Paragraph!) */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="space-y-2.5 max-w-[760px]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-mono text-[11px] font-bold tracking-[0.12em] uppercase text-[var(--crimson-bright)]">
                    <span
                      className="h-2 w-2 rounded-full bg-[var(--crimson)] shadow-[0_0_10px_rgba(255,77,106,0.8)]"
                      aria-hidden="true"
                    />
                    <span>
                      {lens === "plain"
                        ? "3D Interactive Threat Gallery"
                        : "WebGL CTI & Adversarial AI Stage"}
                    </span>
                  </span>

                  {/* Mobile Lens Switcher */}
                  <div
                    role="radiogroup"
                    aria-label="Portfolio reading mode"
                    className="md:hidden inline-flex items-center rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)]/90 p-0.5 backdrop-blur-md"
                  >
                    <button
                      type="button"
                      role="radio"
                      aria-checked={lens === "plain"}
                      onClick={() => setLens("plain")}
                      className={`min-h-[36px] rounded-[2px] px-2.5 text-[11px] font-semibold cursor-pointer transition-colors ${
                        lens === "plain"
                          ? "bg-[var(--crimson)] text-white"
                          : "text-[var(--muted)]"
                      }`}
                    >
                      Plain
                    </button>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={lens === "technical"}
                      onClick={() => setLens("technical")}
                      className={`min-h-[36px] rounded-[2px] px-2.5 text-[11px] font-semibold cursor-pointer transition-colors ${
                        lens === "technical"
                          ? "bg-[var(--crimson)] text-white"
                          : "text-[var(--muted)]"
                      }`}
                    >
                      Tech
                    </button>
                  </div>
                </div>

                <h1
                  id="hero-heading"
                  className="font-display font-bold text-[1.95rem] sm:text-4xl lg:text-[2.85rem] leading-[1.06] tracking-[-0.03em] text-[var(--ink)] text-balance"
                >
                  {lens === "plain" ? (
                    <>
                      Quiet cloud &amp; AI attacks,{" "}
                      <span className="text-[var(--crimson-bright)]">
                        staged in 3D space.
                      </span>
                    </>
                  ) : (
                    <>
                      Delegated identity abuse &amp; adversarial AI,{" "}
                      <span className="text-[var(--crimson-bright)]">
                        staged in 3D.
                      </span>
                    </>
                  )}
                </h1>
              </div>

              {/* Pinned Tactile Identity Specimen Plaque (Unlocks hero-badge.png!) */}
              <div
                className={`relative flex items-center gap-4 rounded-[4px] border px-3.5 py-3 backdrop-blur-md shrink-0 transition-transform duration-300 ${
                  isDark
                    ? "border-white/20 bg-gradient-to-b from-[#1B202E]/95 to-[#10131C]/95 shadow-[0_18px_36px_-8px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.18)]"
                    : "border-slate-300/90 bg-white/95 shadow-[0_16px_32px_-12px_rgba(15,23,42,0.18)]"
                }`}
                style={{
                  transform:
                    isDesktop && !effectiveReducedMotion
                      ? `translate3d(${pointerUi.x * 10}px, ${pointerUi.y * 6}px, 0)`
                      : undefined,
                }}
              >
                <div className="relative h-[68px] w-[68px] sm:h-[76px] sm:w-[76px] shrink-0 -rotate-3 rounded-[2px] bg-[#F5F1E8] p-1 shadow-[4px_8px_16px_rgba(0,0,0,0.45)] border border-white/80">
                  <Image
                    src="/stencils/hero-badge.png"
                    alt="Identity lens stencil emblem"
                    width={76}
                    height={76}
                    priority
                    className="h-full w-full object-contain mix-blend-multiply"
                  />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <div className="font-mono text-[10.5px] font-bold tracking-[0.08em] uppercase text-[var(--ink)]">
                    15+ Years Enterprise IAM
                  </div>
                  <div className="text-xs sm:text-sm font-semibold text-[var(--ink-body)]">
                    BofA · Wells Fargo · Starbucks
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <span className="font-mono text-[10px] font-bold tracking-[0.05em] uppercase text-[var(--gold-ink)]">
                      PMP · ISC2 CC
                    </span>
                    <button
                      type="button"
                      onClick={() => setTourOpen(true)}
                      className="inline-flex items-center gap-1 font-mono text-[10px] font-bold tracking-[0.06em] uppercase text-[var(--crimson-bright)] hover:underline cursor-pointer"
                    >
                      <BookOpen className="h-3 w-3" aria-hidden="true" />
                      <span>Index</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* ============================================================
                CURVED 3D PERSPECTIVE ALCOVE TRIPTYCH (All 3 Exhibits Above Fold!)
                ============================================================ */}
            <div className="evidence-alcove-scene pt-1 lg:pt-5 pb-2">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-7 items-stretch">
                {EXHIBITS.map((ex, idx) => {
                  const isHovered = activeWing === idx;

                  // 6-DOF Curved Alcove Transform (Desktop only, respects reduced motion)
                  let monolithTransform: string | undefined;
                  if (isDesktop && !effectiveReducedMotion) {
                    const rotY = isHovered
                      ? pointerUi.x * -7
                      : ex.baseRotateY + pointerUi.x * -5.5;
                    const rotX = (isHovered ? 2 : 3) + pointerUi.y * 5;
                    const tz = ex.baseTranslateZ + (isHovered ? 42 : 0);
                    const ty = (ex.elevated ? -18 : 0) + (isHovered ? -8 : 0);
                    monolithTransform = `translate3d(0px, ${ty}px, ${tz}px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
                  } else if (isDesktop && ex.elevated) {
                    monolithTransform = "translateY(-12px)";
                  }

                  const cardGradient = isDark
                    ? ex.elevated
                      ? "linear-gradient(180deg, rgba(32,37,54,0.96) 0%, rgba(14,17,26,0.98) 100%)"
                      : "linear-gradient(180deg, rgba(23,28,40,0.94) 0%, rgba(12,15,23,0.97) 100%)"
                    : ex.elevated
                      ? "linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(244,241,234,0.98) 100%)"
                      : "linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(241,239,233,0.96) 100%)";

                  return (
                    <article
                      key={ex.id}
                      onMouseEnter={() => setActiveWing(idx)}
                      onMouseLeave={() =>
                        setActiveWing((cur) => (cur === idx ? null : cur))
                      }
                      onFocus={() => setActiveWing(idx)}
                      onBlur={() =>
                        setActiveWing((cur) => (cur === idx ? null : cur))
                      }
                      className="evidence-monolith group relative flex flex-col justify-between rounded-[4px] p-5 sm:p-6"
                      style={{
                        background: cardGradient,
                        border: `1.5px solid ${
                          isHovered || ex.elevated
                            ? `${ex.accentHex}${isDark ? "99" : "B3"}`
                            : isDark
                              ? "rgba(255,255,255,0.16)"
                              : "rgba(15,23,42,0.16)"
                        }`,
                        boxShadow: isDark
                          ? `0 ${ex.elevated || isHovered ? 34 : 24}px ${
                              ex.elevated || isHovered ? 64 : 46
                            }px -8px rgba(0,0,0,0.85), 0 10px 36px -8px ${
                              ex.accentHex
                            }${ex.elevated || isHovered ? "44" : "1F"}, inset 0 1px 0 rgba(255,255,255,${
                              ex.elevated || isHovered ? 0.28 : 0.16
                            })`
                          : `0 ${ex.elevated || isHovered ? 28 : 18}px ${
                              ex.elevated || isHovered ? 50 : 34
                            }px -14px rgba(15,23,42,0.22), 0 8px 24px -10px ${
                              ex.accentHex
                            }33, inset 0 1px 0 rgba(255,255,255,0.9)`,
                        transform: monolithTransform,
                        zIndex: isHovered ? 30 : ex.elevated ? 20 : 10,
                      }}
                    >
                      {/* Top Colored Rim Catchlight */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-[3px] rounded-t-[3px]"
                        style={{
                          backgroundColor: ex.accentHex,
                          opacity: ex.elevated || isHovered ? 1 : 0.72,
                        }}
                      />

                      <div className="space-y-4">
                        {/* Exhibit Header Row */}
                        <div className="flex items-center justify-between gap-2 font-mono text-[11px] font-bold tracking-[0.1em] uppercase">
                          <span
                            style={{
                              color: isDark
                                ? ex.accentHex
                                : ex.id === "glassbox"
                                  ? "#92400E"
                                  : ex.id === "shadowvet"
                                    ? "#B40E28"
                                    : "#1E40AF",
                            }}
                          >
                            {ex.index} · {ex.name}
                          </span>
                          <span className="text-[10px] font-semibold tracking-[0.08em] text-[var(--muted)]">
                            {lens === "plain" ? ex.subPlain : ex.subTech}
                          </span>
                        </div>

                        {/* RECESSED SHADOW BOX (Holds either Physical Layered Stencil Print OR Live Interactive 3D Mesh!) */}
                        <div
                          className={`evidence-z-well relative h-[265px] sm:h-[290px] w-full rounded-[3px] border ${
                            isDark
                              ? "border-white/10 bg-gradient-to-b from-[#07090E] to-[#0D111A] shadow-[inset_0_12px_26px_rgba(0,0,0,0.9)]"
                              : "border-slate-300/80 bg-gradient-to-b from-[#E5E2DA] to-[#EFECE5] shadow-[inset_0_8px_18px_rgba(15,23,42,0.12)]"
                          }`}
                        >
                          {/* Subtle colored gallery glow inside well */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-4 rounded-full blur-3xl transition-opacity duration-300"
                            style={{
                              backgroundColor: ex.accentHex,
                              opacity: isHovered
                                ? isDark
                                  ? 0.24
                                  : 0.16
                                : isDark
                                  ? 0.13
                                  : 0.08,
                            }}
                          />

                          {displayMode === "stencils" ? (
                            <div className="relative flex h-full w-full items-center justify-center p-4">
                              {/* Backing Contact-Sheet Proof Card */}
                              <div
                                aria-hidden="true"
                                className="absolute h-[218px] w-[218px] sm:h-[234px] sm:w-[234px] rounded-[2px] bg-[#D8D2C5] shadow-[0_14px_24px_rgba(0,0,0,0.55)]"
                                style={{
                                  transform: `translate(4px, 5px) rotate(${ex.ghostTilt}deg)`,
                                }}
                              />

                              {/* Main Thick Cotton-Rag Archival Print Floating at Z = +34px */}
                              <div
                                className="evidence-z-print relative flex h-[218px] w-[218px] sm:h-[234px] sm:w-[234px] items-center justify-center rounded-[2px] border border-white/85 bg-gradient-to-b from-[#FAF7F0] to-[#EEE9DD] p-3.5 shadow-[0_20px_34px_-6px_rgba(0,0,0,0.7)] transition-transform duration-300 group-hover:scale-[1.03]"
                                style={{
                                  transform: isDesktop
                                    ? `translateZ(34px) rotate(${ex.printTilt}deg)`
                                    : `rotate(${ex.printTilt}deg)`,
                                }}
                              >
                                <Image
                                  src={ex.stencilSrc}
                                  alt={`${ex.name} printmaking illustration`}
                                  width={234}
                                  height={234}
                                  priority={idx === 1}
                                  className="h-full w-full object-contain mix-blend-multiply select-none"
                                />
                              </div>

                              {/* Matte Darkroom Gaffer Tape Pinning Top Edge */}
                              <div
                                aria-hidden="true"
                                className="evidence-z-tape pointer-events-none absolute top-[12px] h-[20px] w-[68px] border border-white/15 bg-gradient-to-b from-[#2C3140]/95 to-[#181B24]/90 shadow-[0_4px_10px_rgba(0,0,0,0.55)]"
                                style={{
                                  transform: isDesktop
                                    ? `translateZ(42px) rotate(${ex.printTilt * -2}deg)`
                                    : `rotate(${ex.printTilt * -2}deg)`,
                                }}
                              />
                            </div>
                          ) : (
                            /* LIVE INTERACTIVE THREE.JS PBR 3D SCULPTURE */
                            <div className="relative h-full w-full overflow-hidden rounded-[2px]">
                              <ExhibitMesh3D
                                variant={ex.id}
                                theme={theme}
                                hovered={isHovered}
                                reducedMotion={effectiveReducedMotion}
                              />
                              <span className="pointer-events-none absolute left-2.5 top-2 rounded-[2px] border border-white/15 bg-black/55 px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-[0.08em] uppercase text-sky-300 backdrop-blur-sm">
                                LIVE PBR · WEBGL
                              </span>
                            </div>
                          )}

                          {/* Break-the-Frame Floating Evidence Metric Stamp at Z = +58px */}
                          <div
                            className="evidence-z-stamp absolute -bottom-3 -right-1.5 sm:-right-2.5 z-20 rounded-[3px] px-3 py-1.5 font-mono text-xs font-bold tracking-[0.07em] uppercase"
                            style={{
                              backgroundColor: isDark
                                ? ex.accentDarkBg
                                : ex.accentLightBg,
                              color: isDark
                                ? ex.accentHex
                                : ex.id === "glassbox"
                                  ? "#92400E"
                                  : ex.id === "shadowvet"
                                    ? "#B40E28"
                                    : "#1E40AF",
                              border: `1.5px solid ${ex.accentHex}`,
                              boxShadow: isDark
                                ? `0 12px 24px rgba(0,0,0,0.82), 0 0 16px ${ex.accentHex}55`
                                : `0 10px 20px rgba(15,23,42,0.18)`,
                            }}
                          >
                            {lens === "plain" ? ex.tagPlain : ex.tagTech}
                          </div>
                        </div>

                        {/* Recessed Visual Telemetry Readout (Replaces 3 Paragraphs!) */}
                        <div
                          className={`evidence-z-telemetry rounded-[3px] border px-3.5 py-2.5 ${
                            isDark
                              ? "border-white/10 bg-[#080A10] shadow-[inset_0_3px_8px_rgba(0,0,0,0.75)]"
                              : "border-slate-300/80 bg-white shadow-[inset_0_2px_6px_rgba(15,23,42,0.06)]"
                          }`}
                        >
                          {ex.id === "glassbox" && (
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between font-mono text-[10px] font-bold tracking-[0.06em] uppercase">
                                <span className="text-[var(--muted)]">
                                  BEFORE 91
                                </span>
                                <span className="text-[var(--contained-ink)]">
                                  SCOPED 16
                                </span>
                              </div>
                              <div className="relative h-2.5 w-full overflow-hidden rounded-[2px] bg-[var(--surface)]">
                                <div className="absolute inset-y-0 left-0 w-[91%] rounded-[2px] bg-[#FF4D6A]/40" />
                                <div className="absolute inset-y-0 left-0 w-[16%] rounded-[2px] bg-[#34D399] shadow-[0_0_10px_rgba(52,211,153,0.75)]" />
                              </div>
                            </div>
                          )}

                          {ex.id === "shadowvet" && (
                            <div className="flex items-center justify-between gap-3">
                              <span className="font-mono text-[10px] font-bold tracking-[0.06em] uppercase text-[var(--muted)]">
                                5-AXIS RISK
                              </span>
                              <div
                                aria-label="5-axis risk profile: 95, 88, 92, 74, 70"
                                className="flex items-end gap-1.5 h-[28px]"
                              >
                                {[95, 88, 92, 74, 70].map((val, bi) => (
                                  <div
                                    key={bi}
                                    className="relative flex h-full w-4 items-end rounded-[2px] bg-[var(--surface)] overflow-hidden"
                                  >
                                    <div
                                      className="w-full rounded-[1px]"
                                      style={{
                                        height: `${val}%`,
                                        backgroundColor:
                                          val > 80 ? "#FF4D6A" : "#F5B82E",
                                      }}
                                    />
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {ex.id === "nightwatch" && (
                            <div className="space-y-1">
                              <div className="relative flex items-center justify-between px-2 pt-1">
                                <span
                                  aria-hidden="true"
                                  className="absolute inset-x-3 top-[9px] h-[2px] border-t-2 border-dashed border-[#56B4FF]/45"
                                />
                                {[
                                  { t: "00:00", c: "#FF4D6A" },
                                  { t: "01:14", c: "#FF4D6A" },
                                  { t: "02:40", c: "#F5B82E" },
                                  { t: "04:12", c: "#34D399", stop: true },
                                ].map((dot) => (
                                  <span
                                    key={dot.t}
                                    className="relative z-10 flex flex-col items-center gap-1"
                                  >
                                    <span
                                      className={`h-2.5 w-2.5 rounded-full ${
                                        dot.stop
                                          ? "ring-4 ring-emerald-400/25"
                                          : ""
                                      }`}
                                      style={{ backgroundColor: dot.c }}
                                    />
                                    <span
                                      className="font-mono text-[9px] font-bold"
                                      style={{
                                        color: dot.stop
                                          ? "var(--contained-ink)"
                                          : "var(--muted)",
                                      }}
                                    >
                                      {dot.t}
                                    </span>
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Crisp 3-Word Title + 1-Sentence Caption */}
                        <div className="space-y-1.5 pt-0.5">
                          <h2 className="font-display font-bold text-2xl tracking-[-0.02em] text-[var(--ink)]">
                            {lens === "plain" ? ex.titlePlain : ex.titleTech}
                          </h2>
                          <p className="text-sm leading-[1.55] text-[var(--ink-body)]">
                            {lens === "plain"
                              ? ex.captionPlain
                              : ex.captionTech}
                          </p>
                        </div>
                      </div>

                      {/* Primary Sculpted CTA */}
                      <div className="pt-5">
                        <Link
                          href={ex.href}
                          className={`inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[2px] px-4 font-mono text-xs font-bold tracking-[0.08em] uppercase transition-all ${
                            ex.elevated
                              ? "primary-cta shadow-[0_10px_26px_-4px_rgba(200,16,46,0.5)]"
                              : isDark
                                ? "border bg-[#171C2A] text-white hover:bg-[#1F2638]"
                                : "border bg-slate-900 text-white hover:bg-slate-800"
                          }`}
                          style={
                            ex.elevated
                              ? undefined
                              : {
                                  borderColor: `${ex.accentHex}99`,
                                  boxShadow: isHovered
                                    ? `0 8px 24px -6px ${ex.accentHex}66`
                                    : undefined,
                                }
                          }
                        >
                          <span>Inspect {ex.name}</span>
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* Interactive 3D Stage HUD Control Strip */}
            <div className="flex flex-wrap items-center justify-center sm:justify-between gap-3 pt-1">
              {/* Toggle Between Physical Stencil Prints & Live 3D WebGL Sculptures */}
              <div
                role="radiogroup"
                aria-label="Exhibit visual mode"
                className={`inline-flex items-center rounded-[3px] border p-0.5 backdrop-blur-md ${
                  isDark
                    ? "border-white/15 bg-[#0B0E16]/85"
                    : "border-slate-300 bg-white/90"
                }`}
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={displayMode === "stencils"}
                  onClick={() => setDisplayMode("stencils")}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-[2px] px-3 font-mono text-[11px] font-bold tracking-[0.06em] uppercase cursor-pointer transition-colors ${
                    displayMode === "stencils"
                      ? "bg-[var(--crimson)] text-white"
                      : "text-[var(--muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Stencil Prints</span>
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={displayMode === "meshes"}
                  onClick={() => setDisplayMode("meshes")}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-[2px] px-3 font-mono text-[11px] font-bold tracking-[0.06em] uppercase cursor-pointer transition-colors ${
                    displayMode === "meshes"
                      ? "bg-[var(--crimson)] text-white"
                      : "text-[var(--muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  <Box className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Live 3D Meshes</span>
                </button>
              </div>

              {/* Live OpenGL Camera Rig Coordinates Readout */}
              <div
                aria-hidden="true"
                className={`hidden md:inline-flex items-center gap-2.5 rounded-full border px-4 py-2 font-mono text-[10.5px] font-bold tracking-[0.08em] uppercase backdrop-blur-md ${
                  isDark
                    ? "border-sky-400/30 bg-[#0B0E16]/80 text-sky-300"
                    : "border-slate-300 bg-white/85 text-slate-700"
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span>
                  GLSL STAGE · CAM [{pointerUi.x.toFixed(2)},{" "}
                  {pointerUi.y.toFixed(2)}]
                </span>
              </div>

              {/* Parallax Motion Toggle (WCAG Motion Control) */}
              <button
                type="button"
                aria-pressed={parallaxEnabled}
                onClick={() => setParallaxEnabled((prev) => !prev)}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-[3px] border px-3.5 font-mono text-[11px] font-bold tracking-[0.06em] uppercase cursor-pointer backdrop-blur-md transition-colors ${
                  isDark
                    ? "border-white/15 bg-[#0B0E16]/85 text-[var(--ink)] hover:border-[var(--crimson)]"
                    : "border-slate-300 bg-white/90 text-[var(--ink)] hover:border-[var(--crimson)]"
                }`}
              >
                {parallaxEnabled ? (
                  <>
                    <Pause className="h-3.5 w-3.5 text-[var(--crimson-bright)]" aria-hidden="true" />
                    <span>3D Parallax: On</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 text-[var(--muted)]" aria-hidden="true" />
                    <span>3D Parallax: Locked</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* ================================================================
            BAND 02: SCROLL-DRIVEN 3D ATTACK WIRE CONSOLE
            (Replaces the About Essay, Workflow Prose Cards & Brief Walls!)
            ================================================================ */}
        <section
          id="briefs"
          aria-labelledby="wire-heading"
          className="relative border-b border-[var(--border)] bg-[var(--bg-recessed)] py-11 sm:py-14 overflow-x-clip"
        >
          <div className="mx-auto max-w-[1320px] px-4 sm:px-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="space-y-1">
                <p className="font-mono text-[11px] font-bold tracking-[0.12em] uppercase text-[var(--crimson-bright)]">
                  02 · Visual Attack Wire
                </p>
                <h2
                  id="wire-heading"
                  className="font-display font-bold text-xl sm:text-2xl tracking-[-0.02em] text-[var(--ink)]"
                >
                  {lens === "plain"
                    ? "How modern breaches move — click any node to test it"
                    : "Intrusion lifecycle — click any node to inspect telemetry"}
                </h2>
              </div>

              <button
                type="button"
                aria-expanded={briefsOpen}
                aria-controls="optional-brief-drawer"
                onClick={() => setBriefsOpen((prev) => !prev)}
                className="inline-flex min-h-[42px] items-center gap-1.5 self-start sm:self-auto rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] px-3.5 font-mono text-[11px] font-bold tracking-[0.06em] uppercase text-[var(--ink)] hover:border-[var(--crimson)] cursor-pointer transition-colors"
              >
                <span>
                  {briefsOpen ? "Hide Field Notes" : "3 Field Notes (Optional)"}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    briefsOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>
            </div>

            {/* 4 Tilted Console Modules Connected by Continuous Luminous Signal Trace */}
            <div className="wire-console-scene relative">
              {/* Continuous Desktop Glowing Signal Wire Behind Modules */}
              <svg
                aria-hidden="true"
                viewBox="0 0 1200 12"
                preserveAspectRatio="none"
                className="pointer-events-none hidden lg:block absolute left-6 right-6 top-1/2 -translate-y-1/2 h-3 w-[calc(100%-3rem)]"
              >
                <defs>
                  <linearGradient id="attackWireGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#FF4D6A" />
                    <stop offset="35%" stopColor="#F5B82E" />
                    <stop offset="68%" stopColor="#56B4FF" />
                    <stop offset="100%" stopColor="#34D399" />
                  </linearGradient>
                </defs>
                <line
                  x1="0"
                  y1="6"
                  x2="1200"
                  y2="6"
                  stroke="url(#attackWireGrad)"
                  strokeWidth="2.5"
                  strokeDasharray="7 5"
                />
              </svg>

              <ol className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {ATTACK_WIRE_STAGES.map((node) => (
                  <li key={node.step}>
                    <Link
                      href={node.href}
                      className={`wire-console-card group flex h-full flex-col justify-between rounded-[4px] border p-4 sm:p-5 transition-all hover:-translate-y-1 ${
                        isDark
                          ? "bg-gradient-to-b from-[#1A1F2D] to-[#10131C] shadow-[0_14px_28px_-6px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.16)]"
                          : "bg-white shadow-[0_10px_24px_-12px_rgba(15,23,42,0.14)]"
                      }`}
                      style={
                        {
                          borderColor: `${node.color}88`,
                          "--wire-offset": node.offset,
                          "--wire-z": node.zStep,
                        } as React.CSSProperties
                      }
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-2 font-mono text-[10.5px] font-bold tracking-[0.09em] uppercase">
                            <span
                              className="h-2 w-2 rounded-full shrink-0"
                              style={{
                                backgroundColor: node.color,
                                boxShadow: `0 0 8px ${node.color}`,
                              }}
                              aria-hidden="true"
                            />
                            <span style={{ color: isDark ? node.color : "var(--ink)" }}>
                              {node.step}
                            </span>
                          </span>
                          <ArrowUpRight
                            className="h-3.5 w-3.5 text-[var(--muted)] group-hover:text-[var(--ink)] transition-colors"
                            aria-hidden="true"
                          />
                        </div>

                        <h3 className="font-display font-bold text-base sm:text-lg text-[var(--ink)]">
                          {lens === "plain" ? node.plainTitle : node.techTitle}
                        </h3>
                      </div>

                      <p className="mt-2 font-mono text-[11px] text-[var(--muted)]">
                        {lens === "plain" ? node.subPlain : node.subTech}
                      </p>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>

            {/* On-Demand Compact Field Notes (Hidden by Default to Keep Page Visual-First!) */}
            {briefsOpen && (
              <div
                id="optional-brief-drawer"
                className="lens-animate grid grid-cols-1 md:grid-cols-3 gap-4 pt-2"
              >
                {THREAT_BRIEFS.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-[3px] border border-[var(--border)] bg-[var(--card)] p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] font-bold uppercase">
                        <span className="text-[var(--crimson-bright)]">
                          {b.code} · {b.severity}
                        </span>
                        <span className="text-[var(--muted)]">
                          {b.frameworks[0]}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-base text-[var(--ink)]">
                        {lens === "plain" ? b.plainTitle : b.title}
                      </h3>
                      <p className="text-xs leading-[1.6] text-[var(--ink-body)]">
                        {lens === "plain" ? b.plainBluf : b.technicalBluf}
                      </p>
                    </div>
                    <Link
                      href={b.relatedProject.href}
                      className="inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase text-[var(--crimson-bright)] hover:underline"
                    >
                      <span>Open in {b.relatedProject.name}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ================================================================
            BAND 03: SCULPTED PROVENANCE PLAQUES & DIRECT CONTACT
            ================================================================ */}
        <section
          id="experience"
          aria-labelledby="experience-heading"
          className="py-11 sm:py-14 bg-[var(--bg)]"
        >
          <div className="mx-auto max-w-[1320px] px-4 sm:px-8 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              {/* 3 Interactive Metallic Provenance Plaques */}
              <div className="space-y-3 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2
                    id="experience-heading"
                    className="font-mono text-[11px] font-bold tracking-[0.12em] uppercase text-[var(--crimson-bright)]"
                  >
                    03 · 15+ Years Enterprise Track Record
                  </h2>
                  <span className="font-mono text-[11px] font-semibold text-[var(--muted)]">
                    PMP · ISC2 CC · Charlotte, NC &amp; Remote
                  </span>
                </div>

                <div
                  role="tablist"
                  aria-label="Enterprise experience plaques"
                  className="grid grid-cols-1 sm:grid-cols-3 gap-3"
                >
                  {EXPERIENCE_HIGHLIGHTS.map((org, idx) => {
                    const active = idx === activeOrgIdx;
                    const dotCol =
                      idx === 0
                        ? "#FF4D6A"
                        : idx === 1
                          ? "#F5B82E"
                          : "#34D399";
                    const shortRole =
                      idx === 0
                        ? "Vault & IAM Governance"
                        : idx === 1
                          ? "Security Testing & Rollouts"
                          : "Global Login Operations";
                    return (
                      <button
                        key={org.org}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveOrgIdx(idx)}
                        className={`text-left rounded-[3px] border px-4 py-3.5 transition-all cursor-pointer ${
                          isDark
                            ? active
                              ? "border-[var(--crimson)] bg-gradient-to-b from-[#1E2333] to-[#121621] shadow-[0_12px_24px_-6px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.2)]"
                              : "border-white/14 bg-gradient-to-b from-[#161A26] to-[#0E1119] hover:border-white/30"
                            : active
                              ? "border-[var(--crimson)] bg-white shadow-md"
                              : "border-slate-300 bg-[var(--card)] hover:border-slate-400"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2 w-2 rounded-full shrink-0"
                            style={{ backgroundColor: dotCol }}
                            aria-hidden="true"
                          />
                          <span className="font-display font-bold text-sm tracking-[0.04em] uppercase text-[var(--ink)]">
                            {org.org}
                          </span>
                        </div>
                        <div className="mt-1 font-mono text-[11px] text-[var(--muted)]">
                          {shortRole}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Single Crisp Impact Line for Active Plaque */}
                <p
                  key={`${activeOrg.org}-${lens}`}
                  className="lens-animate text-sm leading-[1.6] text-[var(--ink-body)] max-w-[78ch]"
                >
                  <strong className="font-semibold text-[var(--ink)]">
                    {activeOrg.org}:{" "}
                  </strong>
                  {lens === "plain"
                    ? activeOrg.plainCtiRelevance
                    : activeOrg.technicalCtiRelevance}
                </p>
              </div>

              {/* Direct Resume & Email Actions */}
              <div
                id="contact"
                className="flex flex-col gap-2.5 lg:w-[340px] shrink-0"
              >
                <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5">
                  <a
                    href={SITE_PROFILE.resumePath}
                    download="Bruce-Eric-Davis-Resume.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="primary-cta inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 px-5 font-mono text-xs font-bold tracking-[0.08em] uppercase shadow-[0_10px_24px_-4px_rgba(200,16,46,0.45)]"
                  >
                    <FileDown className="h-4 w-4" aria-hidden="true" />
                    <span>Download Resume (PDF)</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-[2px] border border-[var(--border-strong)] bg-[var(--card)] px-4 font-mono text-xs font-bold tracking-[0.07em] uppercase text-[var(--ink)] hover:border-[var(--crimson)] cursor-pointer transition-colors"
                  >
                    {copiedEmail ? (
                      <>
                        <Check
                          className="h-4 w-4 text-[var(--contained-ink)]"
                          aria-hidden="true"
                        />
                        <span>Email Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        <span>Copy Email</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-xs font-semibold">
                  <a
                    href={`mailto:${SITE_PROFILE.email}`}
                    className="inline-flex min-h-[40px] items-center gap-1.5 font-mono text-[11px] text-[var(--ink-body)] hover:text-[var(--crimson-bright)] transition-colors"
                  >
                    <Mail className="h-3.5 w-3.5 text-[var(--crimson-bright)]" aria-hidden="true" />
                    <span>{SITE_PROFILE.email}</span>
                  </a>
                  <div className="flex items-center gap-3 font-mono text-[11px] uppercase">
                    <a
                      href={SITE_PROFILE.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--muted)] hover:text-[var(--ink)] transition-colors"
                    >
                      LinkedIn ↗
                    </a>
                    <a
                      href={SITE_PROFILE.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--muted)] hover:text-[var(--ink)] transition-colors"
                    >
                      GitHub ↗
                    </a>
                  </div>
                </div>
                <div role="status" aria-live="polite" className="sr-only">
                  {copiedEmail
                    ? `Copied ${SITE_PROFILE.email} to clipboard.`
                    : ""}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <RecruiterTourDialog
        open={tourOpen}
        onClose={() => setTourOpen(false)}
      />
    </div>
  );
}
