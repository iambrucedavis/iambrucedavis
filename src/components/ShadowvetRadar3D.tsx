"use client";

import React, { useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import type { SurfaceTheme } from "@/data/portfolio";
import type { ShadowvetVendor } from "@/lib/shadowvet";
import { usePortfolio } from "./PortfolioContext";
import { GALLERY_COLORS } from "./GalleryStage3D";
import { ShadowvetStageScene } from "./ShadowvetStage3D";
import { supportsWebGL, useCanvasInView } from "./StudioLightingRig";

interface ShadowvetRadar3DProps {
  vendor: ShadowvetVendor;
  simulatedScore: number;
  mitigationRatio: number;
  theme: SurfaceTheme;
}

export function ShadowvetRadar3D({
  vendor,
  simulatedScore,
  mitigationRatio,
  theme,
}: ShadowvetRadar3DProps) {
  const { lens } = usePortfolio();
  const containerRef = useRef<HTMLDivElement>(null);
  const inView = useCanvasInView(containerRef);
  const [webglReady, setWebglReady] = useState<boolean>(true);
  const [hovered, setHovered] = useState<boolean>(false);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    if (!supportsWebGL()) {
      const raf = requestAnimationFrame(() => setWebglReady(false));
      return () => cancelAnimationFrame(raf);
    }
  }, []);

  const isHighRisk = simulatedScore >= 60;
  const isLowRisk = simulatedScore < 35;

  return (
    <div
      ref={containerRef}
      onPointerEnter={() => setHovered(true)}
      onPointerMove={(e) => {
        if (e.pointerType === "touch") return;
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
          y: ((e.clientY - rect.top) / rect.height) * 2 - 1,
        };
      }}
      onPointerLeave={() => {
        setHovered(false);
        pointerRef.current = { x: 0, y: 0 };
      }}
      className="relative h-[280px] sm:h-[310px] w-full rounded-[2px] overflow-hidden select-none border border-[var(--border)]"
      style={{
        touchAction: "pan-y",
        backgroundColor:
          theme === "dark" ? GALLERY_COLORS.wallDark : GALLERY_COLORS.wallLight,
      }}
    >
      {/* Top Minimal Floating Telemetry Readout */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-2.5 top-2 z-20 flex items-center justify-between font-mono text-[9.5px] font-semibold tracking-[0.11em] uppercase"
      >
        <span
          className={`inline-flex items-center gap-1.5 rounded-[2px] px-2 py-0.5 backdrop-blur-md ${
            theme === "dark"
              ? "bg-[#18181B]/80 text-[#F5F5F7]"
              : "bg-white/85 text-[#111111]"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isHighRisk
                ? "bg-[var(--alert)] pulse-beacon"
                : isLowRisk
                  ? "bg-[#D4AF37]"
                  : "bg-[var(--warning)]"
            }`}
          />
          <span>OPTICAL RECON // {vendor.codename}</span>
        </span>
        <span
          className={`rounded-[2px] px-2 py-0.5 backdrop-blur-md ${
            theme === "dark"
              ? "bg-[#18181B]/80 text-[#D4AF37]"
              : "bg-white/85 text-[#52525B]"
          }`}
        >
          {isHighRisk
            ? "RISK VECTORS EXPOSED"
            : isLowRisk
              ? "GUARDRAILS VERIFIED"
              : "ACTIVE VETTING"}
        </span>
      </div>

      {/* 3D Procedural SHADOWVET Surveillance & Glass Dossier Stage */}
      {webglReady ? (
        <Canvas
          shadows
          frameloop={inView ? "always" : "demand"}
          dpr={[1, 2]}
          camera={{ position: [0, 0.04, 4.75], fov: 36 }}
          gl={{
            alpha: false,
            antialias: true,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.04,
          }}
          style={{ width: "100%", height: "100%", touchAction: "pan-y" }}
          role="img"
          aria-label={`3D SHADOWVET optical reconnaissance stage inspecting ${vendor.vendorName} with risk exposure ${simulatedScore} out of 100`}
        >
          <color
            attach="background"
            args={[
              theme === "dark"
                ? GALLERY_COLORS.wallDark
                : GALLERY_COLORS.wallLight,
            ]}
          />
          <ShadowvetStageScene
            theme={theme}
            lens={lens}
            pointerRef={pointerRef}
            hovered={hovered}
            compact={false}
            simulatedScore={simulatedScore}
            mitigationRatio={mitigationRatio}
            vendorCodename={vendor.codename}
          />
        </Canvas>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center font-mono text-xs uppercase text-[var(--muted)]">
          SHADOWVET // {vendor.vendorName}
        </div>
      )}
    </div>
  );
}
