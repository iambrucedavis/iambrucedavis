"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, useTexture } from "@react-three/drei";
import * as THREE from "three";
import type { AudienceLens, SurfaceTheme } from "@/data/portfolio";
import { EXPERIENCE_HIGHLIGHTS } from "@/data/site";
import { BanksySlab3D } from "./BanksySlab3D";
import {
  PBR_PRESETS,
  StudioLightingRig,
  supportsWebGL,
  useCanvasInView,
} from "./StudioLightingRig";

interface OrgVisualSpec {
  shortRole: string;
  accent: string;
  stencilUrl: string;
  xPos: number;
  baseRotY: number;
  tapeTilt: number;
  metrics: { label: string; value: number }[];
}

const ORG_VISUALS: OrgVisualSpec[] = [
  {
    shortRole: "Vault & IAM Governance",
    accent: "#FF4D6A",
    stencilUrl: "/stencils/org-01-vault.png",
    xPos: -2.25,
    baseRotY: 0.24,
    tapeTilt: -0.07,
    metrics: [
      { label: "VAULT & SECRET HYGIENE", value: 96 },
      { label: "NON-HUMAN IDENTITY", value: 94 },
      { label: "REGULATED COMPLIANCE", value: 98 },
    ],
  },
  {
    shortRole: "Security Testing & Rollouts",
    accent: "#F5B82E",
    stencilUrl: "/stencils/org-02-blueprint.png",
    xPos: 0,
    baseRotY: 0,
    tapeTilt: 0.06,
    metrics: [
      { label: "IAM UAT VALIDATION", value: 95 },
      { label: "PMP DELIVERY RIGOR", value: 97 },
      { label: "CONTROLLED CUTOVERS", value: 92 },
    ],
  },
  {
    shortRole: "Global Login Operations",
    accent: "#34D399",
    stencilUrl: "/stencils/org-03-global-login.png",
    xPos: 2.25,
    baseRotY: -0.24,
    tapeTilt: -0.05,
    metrics: [
      { label: "MFA RECOVERY DEFENSE", value: 94 },
      { label: "GLOBAL ACCESS SCALE", value: 96 },
      { label: "SOCIAL-ENG INSIGHT", value: 91 },
    ],
  },
];

ORG_VISUALS.forEach((o) => useTexture.preload(o.stencilUrl));

function EnterpriseGalleryPlinth({
  idx,
  spec,
  active,
  onSelect,
  reducedMotion,
}: {
  idx: number;
  spec: OrgVisualSpec;
  active: boolean;
  onSelect: (idx: number) => void;
  reducedMotion: boolean;
}) {
  const slabRef = useRef<THREE.Group>(null);
  const plinthRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (slabRef.current) {
      const targetY = active ? 0.34 : 0.14;
      const targetZ = active ? 0.52 : -0.15;
      const targetRotY = active ? 0 : spec.baseRotY;
      const targetS = active ? 1.1 : 0.92;

      slabRef.current.position.y = THREE.MathUtils.lerp(
        slabRef.current.position.y,
        targetY,
        1 - Math.exp(-6.5 * dt)
      );
      slabRef.current.position.z = THREE.MathUtils.lerp(
        slabRef.current.position.z,
        targetZ,
        1 - Math.exp(-6.5 * dt)
      );
      slabRef.current.rotation.y = THREE.MathUtils.lerp(
        slabRef.current.rotation.y,
        targetRotY,
        1 - Math.exp(-6.5 * dt)
      );
      const s = THREE.MathUtils.lerp(
        slabRef.current.scale.x,
        targetS,
        1 - Math.exp(-6.5 * dt)
      );
      slabRef.current.scale.setScalar(s);
    }
    if (plinthRef.current) {
      const targetZ = active ? 0.45 : -0.2;
      plinthRef.current.position.z = THREE.MathUtils.lerp(
        plinthRef.current.position.z,
        targetZ,
        1 - Math.exp(-6.5 * dt)
      );
    }
  });

  return (
    <group
      position={[spec.xPos, 0, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(idx);
      }}
      onPointerOver={() => {
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      {/* Low Architectural Museum Exhibition Base Plinth */}
      <group ref={plinthRef} position={[0, -1.04, -0.2]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.66, 0.34, 0.72]} />
          <meshPhysicalMaterial
            color={active ? "#1E2436" : "#111520"}
            {...PBR_PRESETS.anodizedBlack}
          />
        </mesh>
        {/* Glowing Accent Plinth Edge Strip */}
        <mesh position={[0, 0.175, 0.35]}>
          <boxGeometry args={[1.56, 0.025, 0.03]} />
          <meshStandardMaterial
            color={spec.accent}
            emissive={spec.accent}
            emissiveIntensity={active ? 2.1 : 0.45}
          />
        </mesh>
      </group>

      {/* Framed 3D Banksy Exhibition Plate + Cantilevered Gallery Picture-Light */}
      <Float
        speed={reducedMotion ? 0 : 1.35}
        rotationIntensity={0.04}
        floatIntensity={0.1}
      >
        <group ref={slabRef} position={[0, 0.18, 0]} rotation={[0, spec.baseRotY, 0]}>
          <BanksySlab3D
            textureUrl={spec.stencilUrl}
            accentColor={spec.accent}
            size={1.68}
            selected={active}
            dimmed={false}
            tapeTilt={spec.tapeTilt}
            showPictureLight
          />
        </group>
      </Float>
    </group>
  );
}

function TrackRecordScene({
  theme,
  activeIdx,
  onSelect,
  pointerRef,
  reducedMotion,
}: {
  theme: SurfaceTheme;
  activeIdx: number;
  onSelect: (idx: number) => void;
  pointerRef: React.RefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
}) {
  const isDark = theme === "dark";
  const activeSpec = ORG_VISUALS[activeIdx] ?? ORG_VISUALS[0];

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const ptr = pointerRef.current ?? { x: 0, y: 0 };
    const tx = activeSpec.xPos * 0.4 + (reducedMotion ? 0 : ptr.x * 0.45);
    const ty = 0.44 - (reducedMotion ? 0 : ptr.y * 0.2);

    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      tx,
      1 - Math.exp(-4.5 * dt)
    );
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      ty,
      1 - Math.exp(-4.5 * dt)
    );
    state.camera.lookAt(activeSpec.xPos * 0.26, 0.08, 0);
  });

  return (
    <>
      <color attach="background" args={[isDark ? "#080A10" : "#ECE8DF"]} />
      <StudioLightingRig
        theme={theme}
        enableWallShadows={false}
        showFloorContactShadows
        shadowPosition={[0, -1.22, 0]}
        shadowScale={10}
        accentLightColor={activeSpec.accent}
        accentLightIntensity={1.65}
      />

      <gridHelper
        args={[16, 20, activeSpec.accent, isDark ? "#1E293B" : "#CBD5E1"]}
        position={[0, -1.23, 0]}
      />

      <Suspense fallback={null}>
        {ORG_VISUALS.map((spec, idx) => (
          <EnterpriseGalleryPlinth
            key={spec.shortRole}
            idx={idx}
            spec={spec}
            active={activeIdx === idx}
            onSelect={onSelect}
            reducedMotion={reducedMotion}
          />
        ))}
      </Suspense>
    </>
  );
}

export function TrackRecordStage3D({
  theme,
  lens,
  reducedMotion,
}: {
  theme: SurfaceTheme;
  lens: AudienceLens;
  reducedMotion: boolean;
}) {
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [webglReady, setWebglReady] = useState<boolean>(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const inView = useCanvasInView(containerRef, "160px");

  useEffect(() => {
    if (!supportsWebGL()) {
      const raf = window.requestAnimationFrame(() => setWebglReady(false));
      return () => window.cancelAnimationFrame(raf);
    }
  }, []);

  const isDark = theme === "dark";
  const activeOrg =
    EXPERIENCE_HIGHLIGHTS[activeIdx] ?? EXPERIENCE_HIGHLIGHTS[0];
  const activeVisual = ORG_VISUALS[activeIdx] ?? ORG_VISUALS[0];

  return (
    <div
      ref={containerRef}
      onPointerMove={(e) => {
        if (e.pointerType === "touch") return;
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
          y: ((e.clientY - rect.top) / rect.height) * 2 - 1,
        };
      }}
      onPointerLeave={() => {
        pointerRef.current = { x: 0, y: 0 };
      }}
      className={`grid grid-cols-1 lg:grid-cols-12 rounded-[4px] border overflow-hidden ${
        isDark
          ? "border-white/15 bg-[#0A0D15] shadow-[0_24px_48px_-14px_rgba(0,0,0,0.82)]"
          : "border-slate-300 bg-white shadow-[0_18px_36px_-14px_rgba(15,23,42,0.14)]"
      }`}
    >
      {/* Left 7 Columns: Live 3D Banksy Museum Exhibition Plinths */}
      <div className="lg:col-span-7 relative min-h-[290px] sm:min-h-[340px] border-b lg:border-b-0 lg:border-r border-[var(--border)]">
        {webglReady ? (
          <Canvas
            shadows
            frameloop={inView && !reducedMotion ? "always" : "demand"}
            dpr={[1, 2]}
            camera={{ position: [0, 0.44, 5.45], fov: 38 }}
            gl={{
              alpha: false,
              antialias: true,
              powerPreference: "high-performance",
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.06,
            }}
            style={{ width: "100%", height: "100%", touchAction: "pan-y" }}
            role="img"
            aria-label="Interactive 3D Banksy spray-stencil gallery plinths for Bank of America vault door, Wells Fargo fortress blueprint stamp, and Starbucks global login cup"
          >
            <TrackRecordScene
              theme={theme}
              activeIdx={activeIdx}
              onSelect={setActiveIdx}
              pointerRef={pointerRef}
              reducedMotion={reducedMotion}
            />
          </Canvas>
        ) : (
          <div className="flex h-full items-center justify-center font-mono text-xs text-[var(--muted)]">
            3D Enterprise Stencil Gallery
          </div>
        )}

        {/* Floating Corner Telemetry Pill */}
        <div className="pointer-events-none absolute left-3.5 top-3 flex items-center gap-2 rounded-[2px] border border-white/15 bg-black/65 px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.08em] uppercase text-white backdrop-blur-md">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: activeVisual.accent }}
          />
          <span>{activeOrg.org} · CLICK ANY 3D EXHIBIT</span>
        </div>

        {/* Bottom Plinth Labels inside Canvas */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 grid grid-cols-3 gap-2">
          {EXPERIENCE_HIGHLIGHTS.map((org, idx) => (
            <div
              key={org.org}
              className={`rounded-[2px] border px-2 py-1 text-center font-mono text-[9.5px] font-bold tracking-[0.06em] uppercase backdrop-blur-md transition-all ${
                activeIdx === idx
                  ? "border-white/35 bg-black/80 text-white"
                  : "border-white/10 bg-black/45 text-slate-400"
              }`}
            >
              {org.org}
            </div>
          ))}
        </div>
      </div>

      {/* Right 5 Columns: Interactive Selector + Visual Capability Bars */}
      <div className="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between gap-5">
        <div className="space-y-4">
          {/* 3 Compact Pill Tabs */}
          <div
            role="tablist"
            aria-label="Enterprise organizations"
            className="grid grid-cols-3 gap-1.5"
          >
            {EXPERIENCE_HIGHLIGHTS.map((org, idx) => {
              const active = idx === activeIdx;
              const vis = ORG_VISUALS[idx];
              return (
                <button
                  key={org.org}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveIdx(idx)}
                  className={`min-h-[42px] rounded-[2px] border px-2 py-1.5 font-mono text-[10.5px] font-bold tracking-[0.04em] uppercase cursor-pointer transition-all ${
                    active
                      ? isDark
                        ? "bg-[#1A2030] text-white"
                        : "bg-slate-900 text-white"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--ink)]"
                  }`}
                  style={
                    active
                      ? {
                          borderColor: vis.accent,
                          boxShadow: `0 0 14px ${vis.accent}33`,
                        }
                      : undefined
                  }
                >
                  {org.org === "Bank of America" ? "BofA" : org.org}
                </button>
              );
            })}
          </div>

          {/* Active Org Title + 1-Line Impact */}
          <div
            key={`${activeOrg.org}-${lens}`}
            className="lens-animate space-y-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-xl text-[var(--ink)]">
                {activeOrg.org}
              </h3>
              <span
                className="font-mono text-[10px] font-bold tracking-[0.07em] uppercase"
                style={{
                  color: isDark ? activeVisual.accent : "var(--crimson-bright)",
                }}
              >
                {activeVisual.shortRole}
              </span>
            </div>
            <p className="text-sm leading-[1.55] text-[var(--ink-body)]">
              {lens === "plain"
                ? activeOrg.plainCtiRelevance
                : activeOrg.technicalCtiRelevance}
            </p>
          </div>

          {/* 3 Visual Capability Meter Bars */}
          <div className="space-y-2.5 pt-1">
            {activeVisual.metrics.map((m) => (
              <div key={m.label} className="space-y-1">
                <div className="flex items-center justify-between font-mono text-[10px] font-bold tracking-[0.07em] uppercase">
                  <span className="text-[var(--muted)]">{m.label}</span>
                  <span
                    style={{
                      color: isDark ? activeVisual.accent : "var(--ink)",
                    }}
                  >
                    {m.value}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-[2px] bg-[var(--surface)]">
                  <div
                    className="h-full rounded-[2px] transition-all duration-500"
                    style={{
                      width: `${m.value}%`,
                      backgroundColor: activeVisual.accent,
                      boxShadow: isDark
                        ? `0 0 12px ${activeVisual.accent}88`
                        : undefined,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Credentials Stamp Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3.5 font-mono text-[10.5px] font-bold tracking-[0.07em] uppercase text-[var(--muted)]">
          <span>15+ YRS ENTERPRISE IAM</span>
          <span className="text-[var(--gold-ink)]">PMP · ISC2 CC</span>
        </div>
      </div>
    </div>
  );
}
