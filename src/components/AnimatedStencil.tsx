"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";

export type StencilVariant = "glassbox" | "shadowvet" | "nightwatch";

interface AnimatedStencilProps {
  variant: StencilVariant;
  src: string;
  alt: string;
  priority?: boolean;
  compact?: boolean;
  className?: string;
}

const VARIANT_META: Record<
  StencilVariant,
  {
    origin: string;
    hint: string;
    accent: string;
  }
> = {
  glassbox: {
    origin: "50% 13%",
    hint: "HOVER / CLICK · KEY GESTURE",
    accent: "#F59E0B",
  },
  shadowvet: {
    origin: "34% 68%",
    hint: "HOVER / CLICK · SHADOW REACH",
    accent: "#EF233C",
  },
  nightwatch: {
    origin: "28% 82%",
    hint: "HOVER / CLICK · LAMP INSPECT",
    accent: "#60A5FA",
  },
};

export function AnimatedStencil({
  variant,
  src,
  alt,
  priority = false,
  compact = false,
  className = "",
}: AnimatedStencilProps) {
  const pointerLayerRef = useRef<HTMLDivElement>(null);
  const hoverLayerRef = useRef<HTMLDivElement>(null);
  const idleLayerRef = useRef<HTMLDivElement>(null);
  const flareRef = useRef<HTMLDivElement>(null);

  const idleTlRef = useRef<gsap.core.Timeline | null>(null);
  const hoverTlRef = useRef<gsap.core.Timeline | null>(null);
  const quickXRef = useRef<gsap.QuickToFunc | null>(null);
  const quickYRef = useRef<gsap.QuickToFunc | null>(null);
  const quickRotRef = useRef<gsap.QuickToFunc | null>(null);

  const meta = VARIANT_META[variant];

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const idleEl = idleLayerRef.current;
    const pointerEl = pointerLayerRef.current;
    const hoverEl = hoverLayerRef.current;
    if (!idleEl || !pointerEl || !hoverEl) return;

    gsap.set([idleEl, hoverEl], {
      transformOrigin: meta.origin,
      force3D: true,
    });

    // Silky GPU-composited pointer trackers (zero React re-renders)
    quickXRef.current = gsap.quickTo(pointerEl, "x", {
      duration: 0.6,
      ease: "power3.out",
    });
    quickYRef.current = gsap.quickTo(pointerEl, "y", {
      duration: 0.6,
      ease: "power3.out",
    });
    quickRotRef.current = gsap.quickTo(pointerEl, "rotation", {
      duration: 0.65,
      ease: "power3.out",
    });

    // Multi-beat autonomous smooth story cycle per character
    const tl = gsap.timeline({
      repeat: -1,
      defaults: { ease: "sine.inOut", force3D: true },
    });

    const scaleAmp = compact ? 0.65 : 1;

    if (variant === "glassbox") {
      // Smooth hanging skeleton key: wide gentle pendulum -> subtle micro-jingle -> float settle
      tl.to(idleEl, { rotation: -4.2 * scaleAmp, y: -2 * scaleAmp, duration: 1.8 })
        .to(idleEl, { rotation: 4.6 * scaleAmp, y: 1.5 * scaleAmp, duration: 2.1 })
        .to(idleEl, { rotation: -2.2 * scaleAmp, y: -1 * scaleAmp, duration: 1.4 })
        .to(idleEl, { rotation: 1.6 * scaleAmp, y: 0.5 * scaleAmp, duration: 1.1 })
        .to(idleEl, { rotation: 0, y: 0, duration: 1.3 });
    } else if (variant === "shadowvet") {
      // Smooth creeping coffee mug & octopus shadow: calm breath -> subtle reach toward cloud -> quiet recoil
      tl.to(idleEl, {
        y: -3 * scaleAmp,
        x: 3.5 * scaleAmp,
        skewX: -3.2 * scaleAmp,
        scaleX: 1 + 0.032 * scaleAmp,
        scaleY: 1 - 0.012 * scaleAmp,
        duration: 2.0,
      })
        .to(idleEl, {
          y: -1 * scaleAmp,
          x: 5 * scaleAmp,
          skewX: -4 * scaleAmp,
          scaleX: 1 + 0.042 * scaleAmp,
          scaleY: 1 - 0.018 * scaleAmp,
          duration: 1.2,
        })
        .to(idleEl, {
          y: 1.5 * scaleAmp,
          x: -1.5 * scaleAmp,
          skewX: 1.2 * scaleAmp,
          scaleX: 1 - 0.01 * scaleAmp,
          scaleY: 1 + 0.012 * scaleAmp,
          duration: 1.9,
        })
        .to(idleEl, {
          y: 0,
          x: 0,
          skewX: 0,
          scaleX: 1,
          scaleY: 1,
          duration: 1.6,
        });
    } else {
      // Smooth Pixar-inspired detective lamp cycle: gentle crouch -> lean & scan footprints -> perk up -> curious nod
      tl.to(idleEl, {
        scaleY: 1 - 0.03 * scaleAmp,
        scaleX: 1 + 0.02 * scaleAmp,
        rotation: -2.2 * scaleAmp,
        duration: 1.4,
      })
        .to(idleEl, {
          scaleY: 1 + 0.025 * scaleAmp,
          scaleX: 1 - 0.015 * scaleAmp,
          rotation: 4.8 * scaleAmp,
          y: -2 * scaleAmp,
          duration: 1.9,
        })
        .to(idleEl, {
          rotation: 2.2 * scaleAmp,
          scaleY: 1,
          scaleX: 1,
          y: 0,
          duration: 1.1,
        })
        .to(idleEl, {
          rotation: 4.2 * scaleAmp,
          y: -1.5 * scaleAmp,
          duration: 1.2,
        })
        .to(idleEl, {
          rotation: 0,
          y: 0,
          scaleX: 1,
          scaleY: 1,
          duration: 1.8,
        });
    }

    idleTlRef.current = tl;

    return () => {
      tl.kill();
      hoverTlRef.current?.kill();
    };
  }, [variant, compact, meta.origin]);

  const handleMouseEnter = () => {
    const hoverEl = hoverLayerRef.current;
    const flare = flareRef.current;
    if (!hoverEl) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    // Smoothly slow down idle slightly while layering a vivid hover animation
    if (idleTlRef.current) {
      gsap.to(idleTlRef.current, { timeScale: 0.35, duration: 0.45, ease: "power2.out" });
    }

    hoverTlRef.current?.kill();
    gsap.killTweensOf(hoverEl);

    if (flare) {
      gsap.to(flare, { opacity: 0.55, scale: 1.18, duration: 0.45, ease: "power2.out" });
    }

    const htl = gsap.timeline({ repeat: -1, defaults: { force3D: true } });

    if (variant === "glassbox") {
      // Smooth lifted key-jingle oscillation while hovered
      gsap.to(hoverEl, {
        scale: compact ? 1.08 : 1.07,
        y: compact ? -2 : -5,
        duration: 0.45,
        ease: "power3.out",
      });
      htl
        .to(hoverEl, { rotation: -7.5, duration: 0.55, ease: "sine.inOut" })
        .to(hoverEl, { rotation: 7.5, duration: 0.9, ease: "sine.inOut" })
        .to(hoverEl, { rotation: -4.5, duration: 0.85, ease: "sine.inOut" })
        .to(hoverEl, { rotation: 4.5, duration: 0.85, ease: "sine.inOut" });
    } else if (variant === "shadowvet") {
      // Smooth predatory shadow lunge & breathing pulse while hovered
      gsap.to(hoverEl, {
        scale: compact ? 1.08 : 1.06,
        duration: 0.45,
        ease: "power3.out",
      });
      htl
        .to(hoverEl, {
          x: compact ? 3 : 7,
          skewX: -5.5,
          scaleX: 1.09,
          scaleY: 1.02,
          duration: 0.75,
          ease: "sine.inOut",
        })
        .to(hoverEl, {
          x: compact ? 1 : 3,
          skewX: -2.5,
          scaleX: 1.04,
          scaleY: 1.06,
          duration: 0.85,
          ease: "sine.inOut",
        });
    } else {
      // Smooth inquisitive lamp perk-up & curious searching bob while hovered
      gsap.to(hoverEl, {
        scale: compact ? 1.08 : 1.07,
        y: compact ? -2 : -5,
        duration: 0.45,
        ease: "power3.out",
      });
      htl
        .to(hoverEl, {
          rotation: 6.5,
          scaleY: 1.09,
          scaleX: 1.03,
          duration: 0.7,
          ease: "sine.inOut",
        })
        .to(hoverEl, {
          rotation: -3.5,
          scaleY: 1.03,
          scaleX: 1.08,
          duration: 0.95,
          ease: "sine.inOut",
        })
        .to(hoverEl, {
          rotation: 3.5,
          scaleY: 1.08,
          scaleX: 1.04,
          duration: 0.8,
          ease: "sine.inOut",
        });
    }

    hoverTlRef.current = htl;
  };

  const handleMouseLeave = () => {
    const hoverEl = hoverLayerRef.current;
    const flare = flareRef.current;

    hoverTlRef.current?.kill();
    hoverTlRef.current = null;

    if (idleTlRef.current) {
      gsap.to(idleTlRef.current, { timeScale: 1, duration: 0.55, ease: "power2.out" });
    }

    if (hoverEl) {
      gsap.to(hoverEl, {
        x: 0,
        y: 0,
        rotation: 0,
        skewX: 0,
        scale: 1,
        scaleX: 1,
        scaleY: 1,
        duration: 0.65,
        ease: "power3.out",
      });
    }

    if (flare) {
      gsap.to(flare, { opacity: 0, scale: 0.9, duration: 0.5, ease: "power2.out" });
    }

    quickXRef.current?.(0);
    quickYRef.current?.(0);
    quickRotRef.current?.(0);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (compact || e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    quickXRef.current?.(nx * 14);
    quickYRef.current?.(ny * 10);
    quickRotRef.current?.(nx * 6);
  };

  const triggerClickAccent = (e?: React.MouseEvent | React.KeyboardEvent) => {
    if (e) e.stopPropagation();
    const hoverEl = hoverLayerRef.current;
    const flare = flareRef.current;
    if (!hoverEl) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    if (flare) {
      gsap.fromTo(
        flare,
        { opacity: 0.85, scale: 0.9 },
        { opacity: 0.4, scale: 1.45, duration: 0.65, ease: "power2.out" }
      );
    }

    gsap.fromTo(
      hoverEl,
      { scale: 0.95 },
      { scale: 1.09, duration: 0.55, ease: "elastic.out(1, 0.45)" }
    );
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`${alt}. Hover or activate to animate stencil gesture.`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onPointerMove={handlePointerMove}
      onClick={triggerClickAccent}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          triggerClickAccent(e);
        }
      }}
      className={`group/stencil relative select-none cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--crimson)] rounded-[2px] ${className}`}
    >
      {/* Dynamic Hover / Click Aura Flare */}
      <div
        ref={flareRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 rounded-full opacity-0 blur-[26px]"
        style={{ backgroundColor: meta.accent }}
      />

      {/* Ambient Atmospheric Overlay Effects Unique to Each Character */}
      {!compact && variant === "shadowvet" && (
        <svg
          viewBox="0 0 220 220"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible"
        >
          <path
            d="M 52 72 Q 46 60 54 48"
            fill="none"
            stroke="#CBD5E1"
            strokeWidth="1.6"
            strokeLinecap="round"
            className="stencil-steam-1"
          />
          <path
            d="M 65 68 Q 72 55 63 42"
            fill="none"
            stroke="#F8FAFC"
            strokeWidth="1.4"
            strokeLinecap="round"
            className="stencil-steam-2"
          />
          <path
            d="M 78 72 Q 72 60 79 49"
            fill="none"
            stroke="#FF6B7D"
            strokeWidth="1.3"
            strokeLinecap="round"
            className="stencil-steam-3"
          />
          <circle cx="176" cy="96" r="2.1" fill="#EF233C" className="stencil-dust-1" />
          <circle cx="192" cy="112" r="1.8" fill="#FF6B7D" className="stencil-dust-2" />
          <circle cx="164" cy="126" r="1.6" fill="#EF233C" className="stencil-dust-3" />
        </svg>
      )}

      {!compact && variant === "nightwatch" && (
        <svg
          viewBox="0 0 220 220"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible"
        >
          <polygon
            points="116,76 196,178 106,184"
            fill="#60A5FA"
            className="stencil-beam-shimmer"
            style={{ filter: "blur(10px)" }}
          />
          <circle cx="132" cy="128" r="1.9" fill="#93C5FD" className="stencil-dust-1" />
          <circle cx="154" cy="146" r="1.6" fill="#F8FAFC" className="stencil-dust-2" />
          <circle cx="142" cy="166" r="1.7" fill="#60A5FA" className="stencil-dust-3" />
        </svg>
      )}

      {!compact && variant === "glassbox" && (
        <svg
          viewBox="0 0 220 220"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible"
        >
          <circle cx="146" cy="122" r="2.1" fill="#FBBF24" className="stencil-dust-1" />
          <circle cx="160" cy="142" r="1.6" fill="#FDE68A" className="stencil-dust-2" />
          <circle cx="132" cy="154" r="1.5" fill="#F59E0B" className="stencil-dust-3" />
        </svg>
      )}

      {/* 3 Composable GPU Layers: Pointer Follow -> Hover Dance -> Autonomous Story Cycle */}
      <div ref={pointerLayerRef} className="relative z-10 h-full w-full will-change-transform">
        <div ref={hoverLayerRef} className="h-full w-full will-change-transform">
          <div ref={idleLayerRef} className="h-full w-full will-change-transform">
            <Image
              src={src}
              alt={alt}
              width={compact ? 128 : 512}
              height={compact ? 128 : 512}
              priority={priority}
              sizes={compact ? "64px" : "(max-width: 768px) 210px, 240px"}
              className="h-full w-full object-contain stencil-on-dark"
            />
          </div>
        </div>
      </div>

      {/* Subtle Hover Hint Pill */}
      {!compact && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 left-1/2 -translate-x-1/2 z-30 opacity-0 group-hover/stencil:opacity-100 transition-opacity duration-250 whitespace-nowrap rounded-[2px] border border-[var(--border-strong)] bg-[#090B10]/95 px-2.5 py-0.5 font-mono text-[9.5px] font-semibold tracking-[0.09em] uppercase text-[var(--muted)]"
        >
          {meta.hint}
        </div>
      )}
    </div>
  );
}
