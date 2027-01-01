"use client";

import React, { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";
import type { AudienceLens, SurfaceTheme } from "@/data/portfolio";
import { EXPERIENCE_HIGHLIGHTS } from "@/data/site";
import {
  PBR_PRESETS,
  StudioLightingRig,
  supportsWebGL,
  useCanvasInView,
} from "./StudioLightingRig";

interface OrgVisualSpec {
  shortRole: string;
  accent: string;
  xPos: number;
  metrics: { label: string; value: number }[];
}

const ORG_VISUALS: OrgVisualSpec[] = [
  {
    shortRole: "Vault & IAM Governance",
    accent: "#FF4D6A",
    xPos: -2.25,
    metrics: [
      { label: "VAULT & SECRET HYGIENE", value: 96 },
      { label: "NON-HUMAN IDENTITY", value: 94 },
      { label: "REGULATED COMPLIANCE", value: 98 },
    ],
  },
  {
    shortRole: "Security Testing & Rollouts",
    accent: "#F5B82E",
    xPos: 0,
    metrics: [
      { label: "IAM UAT VALIDATION", value: 95 },
      { label: "PMP DELIVERY RIGOR", value: 97 },
      { label: "CONTROLLED CUTOVERS", value: 92 },
    ],
  },
  {
    shortRole: "Global Login Operations",
    accent: "#34D399",
    xPos: 2.25,
    metrics: [
      { label: "MFA RECOVERY DEFENSE", value: 94 },
      { label: "GLOBAL ACCESS SCALE", value: 96 },
      { label: "SOCIAL-ENG INSIGHT", value: 91 },
    ],
  },
];

function EnterprisePillar({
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
  const artifactRef = useRef<THREE.Group>(null);
  const plinthRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (artifactRef.current) {
      const targetY = active ? 0.42 : 0.14;
      const targetS = active ? 1.18 : 0.88;
      artifactRef.current.position.y = THREE.MathUtils.lerp(
        artifactRef.current.position.y,
        targetY,
        1 - Math.exp(-6.5 * dt)
      );
      const s = THREE.MathUtils.lerp(
        artifactRef.current.scale.x,
        targetS,
        1 - Math.exp(-6.5 * dt)
      );
      artifactRef.current.scale.setScalar(s);
      if (!reducedMotion) {
        artifactRef.current.rotation.y += dt * (active ? 1.1 : 0.35);
      }
    }
    if (plinthRef.current) {
      const targetPy = active ? -0.62 : -0.78;
      plinthRef.current.position.y = THREE.MathUtils.lerp(
        plinthRef.current.position.y,
        targetPy,
        1 - Math.exp(-6.5 * dt)
      );
    }
  });

  return (
    <group
      position={[spec.xPos, 0, active ? 0.45 : -0.25]}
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
      {/* Sculpted Anodized Pedestal Column */}
      <mesh ref={plinthRef} position={[0, -0.78, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.68, 0.78, 0.95, 6]} />
        <meshPhysicalMaterial
          color={active ? "#1E2436" : "#111520"}
          {...PBR_PRESETS.anodizedBlack}
        />
      </mesh>

      {/* Luminous Accent Collar on Pedestal */}
      <mesh position={[0, active ? -0.15 : -0.31, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.58, 0.68, 6]} />
        <meshStandardMaterial
          color={spec.accent}
          emissive={spec.accent}
          emissiveIntensity={active ? 1.9 : 0.45}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Floating Bespoke 3D Emblem Above Each Enterprise Pillar */}
      <Float
        speed={reducedMotion ? 0 : 1.8}
        rotationIntensity={0.18}
        floatIntensity={0.22}
      >
        <group ref={artifactRef} position={[0, 0.25, 0]}>
          {idx === 0 && (
            /* Bank of America: Layered Vault Cube + Crimson Security Core */
            <group>
              <mesh castShadow>
                <boxGeometry args={[0.62, 0.62, 0.62]} />
                <meshPhysicalMaterial
                  color="#1E293B"
                  {...PBR_PRESETS.brushedTitanium}
                />
              </mesh>
              <mesh>
                <boxGeometry args={[0.78, 0.78, 0.78]} />
                <meshBasicMaterial
                  color={spec.accent}
                  wireframe
                  transparent
                  opacity={active ? 0.85 : 0.35}
                />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.25, 0]} />
                <meshStandardMaterial
                  color={spec.accent}
                  emissive={spec.accent}
                  emissiveIntensity={1.6}
                />
              </mesh>
            </group>
          )}
          {idx === 1 && (
            /* Wells Fargo: Interlocking Precision Gyroscope Rings */
            <group>
              <mesh castShadow>
                <torusGeometry args={[0.48, 0.08, 16, 40]} />
                <meshPhysicalMaterial
                  color={spec.accent}
                  {...PBR_PRESETS.brushedMetal}
                />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0.5, 0]} castShadow>
                <torusGeometry args={[0.36, 0.065, 16, 36]} />
                <meshPhysicalMaterial
                  color="#CBD5E1"
                  {...PBR_PRESETS.brushedTitanium}
                />
              </mesh>
              <mesh>
                <sphereGeometry args={[0.16, 18, 18]} />
                <meshStandardMaterial
                  color={spec.accent}
                  emissive={spec.accent}
                  emissiveIntensity={1.4}
                />
              </mesh>
            </group>
          )}
          {idx === 2 && (
            /* Starbucks: Global Identity Orbital Lattice */
            <group>
              <mesh castShadow>
                <dodecahedronGeometry args={[0.42, 0]} />
                <meshPhysicalMaterial
                  color={spec.accent}
                  emissive="#047857"
                  emissiveIntensity={active ? 1.15 : 0.4}
                  {...PBR_PRESETS.glossyClearcoat}
                />
              </mesh>
              <mesh rotation={[0.6, 0, 0.4]}>
                <torusGeometry args={[0.62, 0.025, 12, 48]} />
                <meshStandardMaterial
                  color="#A7F3D0"
                  emissive="#34D399"
                  emissiveIntensity={1.2}
                />
              </mesh>
            </group>
          )}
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
    const tx = activeSpec.xPos * 0.42 + (reducedMotion ? 0 : ptr.x * 0.45);
    const ty = 0.72 - (reducedMotion ? 0 : ptr.y * 0.22);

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
    state.camera.lookAt(activeSpec.xPos * 0.28, -0.05, 0);
  });

  return (
    <>
      <color attach="background" args={[isDark ? "#080A10" : "#EFECE5"]} />
      <StudioLightingRig
        theme={theme}
        enableWallShadows={false}
        showFloorContactShadows
        shadowPosition={[0, -1.26, 0]}
        shadowScale={9}
        accentLightColor={activeSpec.accent}
        accentLightIntensity={1.8}
      />

      <gridHelper
        args={[14, 18, activeSpec.accent, isDark ? "#1E293B" : "#CBD5E1"]}
        position={[0, -1.27, 0]}
      />

      {ORG_VISUALS.map((spec, idx) => (
        <EnterprisePillar
          key={spec.shortRole}
          idx={idx}
          spec={spec}
          active={activeIdx === idx}
          onSelect={onSelect}
          reducedMotion={reducedMotion}
        />
      ))}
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
          ? "border-white/15 bg-[#0A0D15] shadow-[0_24px_48px_-14px_rgba(0,0,0,0.8)]"
          : "border-slate-300 bg-white shadow-[0_18px_36px_-14px_rgba(15,23,42,0.14)]"
      }`}
    >
      {/* Left 7 Columns: Live Interactive 3D Enterprise Pillars Canvas */}
      <div className="lg:col-span-7 relative min-h-[260px] sm:min-h-[300px] border-b lg:border-b-0 lg:border-r border-[var(--border)]">
        {webglReady ? (
          <Canvas
            shadows
            frameloop={inView && !reducedMotion ? "always" : "demand"}
            dpr={[1, 2]}
            camera={{ position: [0, 0.72, 4.95], fov: 38 }}
            gl={{
              alpha: false,
              antialias: true,
              powerPreference: "high-performance",
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.08,
            }}
            style={{ width: "100%", height: "100%", touchAction: "pan-y" }}
            role="img"
            aria-label="Interactive 3D enterprise track record monuments for Bank of America, Wells Fargo, and Starbucks"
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
            3D Enterprise Monuments
          </div>
        )}

        {/* Floating Corner Credential Telemetry */}
        <div className="pointer-events-none absolute left-3.5 top-3 flex items-center gap-2 rounded-[2px] border border-white/15 bg-black/65 px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.08em] uppercase text-white backdrop-blur-md">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: activeVisual.accent }}
          />
          <span>{activeOrg.org} · CLICK ANY 3D PILLAR</span>
        </div>

        {/* Bottom Pillar Labels inside Canvas */}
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
          <div key={`${activeOrg.org}-${lens}`} className="lens-animate space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-xl text-[var(--ink)]">
                {activeOrg.org}
              </h3>
              <span
                className="font-mono text-[10px] font-bold tracking-[0.07em] uppercase"
                style={{ color: isDark ? activeVisual.accent : "var(--crimson-bright)" }}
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

          {/* 3 Visual Capability Meter Bars (Show, Don't Tell!) */}
          <div className="space-y-2.5 pt-1">
            {activeVisual.metrics.map((m) => (
              <div key={m.label} className="space-y-1">
                <div className="flex items-center justify-between font-mono text-[10px] font-bold tracking-[0.07em] uppercase">
                  <span className="text-[var(--muted)]">{m.label}</span>
                  <span style={{ color: isDark ? activeVisual.accent : "var(--ink)" }}>
                    {m.value}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-[2px] bg-[var(--surface)]">
                  <div
                    className="h-full rounded-[2px] transition-all duration-500"
                    style={{
                      width: `${m.value}%`,
                      backgroundColor: activeVisual.accent,
                      boxShadow: isDark ? `0 0 12px ${activeVisual.accent}88` : undefined,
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
