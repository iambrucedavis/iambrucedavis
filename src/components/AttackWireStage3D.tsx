"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { ArrowUpRight, ShieldAlert, ShieldCheck } from "lucide-react";
import type { AudienceLens, SurfaceTheme } from "@/data/portfolio";
import { BanksySlab3D } from "./BanksySlab3D";
import {
  StudioLightingRig,
  supportsWebGL,
  useCanvasInView,
} from "./StudioLightingRig";

export interface WireStageItem {
  index: number;
  step: string;
  plainTitle: string;
  techTitle: string;
  subPlain: string;
  subTech: string;
  plainNote: string;
  techNote: string;
  color: string;
  href: string;
  toolName: string;
  stencilUrl: string;
  xPos: number;
  baseRotY: number;
  tapeTilt: number;
}

const WIRE_STAGES: WireStageItem[] = [
  {
    index: 0,
    step: "01 · ENTRY",
    plainTitle: "The Fake App Trap",
    techTitle: "OAuth Consent Trap",
    subPlain: "Mousetrap · Fake Approve",
    subTech: "T1528 · Delegated Grant",
    plainNote:
      "A lookalike helper app baits one employee click—skipping passwords and 2FA altogether.",
    techNote:
      "Multi-tenant OAuth consent issues delegated Mail.ReadWrite + offline_access tokens.",
    color: "#FF4D6A",
    href: "/projects/nightwatch?campaign=pulse-01-oauth-trap",
    toolName: "NIGHTWATCH",
    stencilUrl: "/stencils/wire-01-trap.png",
    xPos: -3.65,
    baseRotY: 0.24,
    tapeTilt: -0.08,
  },
  {
    index: 1,
    step: "02 · ESCALATION",
    plainTitle: "Over-Trusted Bot Key",
    techTitle: "Wildcard Token Sprawl",
    subPlain: "Small Bot · Master Key",
    subTech: "NHI · Wildcard MCP",
    plainNote:
      "A routine bot or AI assistant carries a master key far bigger than its job requires.",
    techNote:
      "Over-privileged Entra ID service principals & wildcard MCP manifests pivot across tenants.",
    color: "#F5B82E",
    href: "/projects/glassbox",
    toolName: "GLASSBOX",
    stencilUrl: "/stencils/wire-02-masterkey.png",
    xPos: -1.22,
    baseRotY: 0.08,
    tapeTilt: 0.06,
  },
  {
    index: 2,
    step: "03 · BLAST RADIUS",
    plainTitle: "Silent Data Leak",
    techTitle: "Graph API / Model Egress",
    subPlain: "Open Drawer · Quiet Exit",
    subTech: "External ASN · AI Training",
    plainNote:
      "Private emails, files, and call transcripts quietly drift outside with zero login alarms.",
    techNote:
      "Replayed refresh tokens poll Microsoft Graph or feed unvetted third-party training pipelines.",
    color: "#56B4FF",
    href: "/projects/shadowvet?vendor=v-01-notepulse",
    toolName: "SHADOWVET",
    stencilUrl: "/stencils/wire-03-leak.png",
    xPos: 1.22,
    baseRotY: -0.08,
    tapeTilt: -0.05,
  },
  {
    index: 3,
    step: "04 · CONTAINMENT",
    plainTitle: "Cut the Wire",
    techTitle: "CAE Revoke & Scoped Diff",
    subPlain: "Snip Cable · Lock Access",
    subTech: "RFC 8693 · CAE · KQL",
    plainNote:
      "Sever the token chain, revoke rogue grants, and hand teams exact least-privilege rules.",
    techNote:
      "Enforce admin consent, downscope via RFC 8693 diff, revoke via CAE, and hunt in KQL.",
    color: "#34D399",
    href: "/projects/glassbox",
    toolName: "GLASSBOX",
    stencilUrl: "/stencils/wire-04-shears.png",
    xPos: 3.65,
    baseRotY: -0.24,
    tapeTilt: 0.09,
  },
];

// Preload all 4 Banksy textures so the 3D scene appears immediately
WIRE_STAGES.forEach((s) => useTexture.preload(s.stencilUrl));

/* Physical 3D Braided Attack Cable + Streaming Glowing Packets */
function PhysicalAttackCable({
  contained,
  reducedMotion,
}: {
  contained: boolean;
  reducedMotion: boolean;
}) {
  // Upstream segment: Slab 01 -> Slab 02 -> Center barrier (routed cleanly behind paper planes)
  const upstreamCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.85, 0.06, -0.12),
        new THREE.Vector3(-2.44, -0.16, -0.24),
        new THREE.Vector3(-2.02, 0.06, -0.12),
        new THREE.Vector3(-0.42, 0.06, -0.12),
        new THREE.Vector3(-0.08, -0.06, -0.14),
      ]),
    []
  );

  // Downstream segment: Center barrier -> Slab 03 -> Slab 04
  const downstreamCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.08, -0.06, -0.14),
        new THREE.Vector3(0.42, 0.06, -0.12),
        new THREE.Vector3(2.02, 0.06, -0.12),
        new THREE.Vector3(2.44, -0.16, -0.24),
        new THREE.Vector3(2.85, 0.06, -0.12),
      ]),
    []
  );

  // Continuous path for streaming packets (sits cleanly along the cable)
  const fullCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-3.65, 0.06, -0.12),
        new THREE.Vector3(-2.44, -0.16, -0.24),
        new THREE.Vector3(-1.22, 0.06, -0.12),
        new THREE.Vector3(0.0, -0.06, -0.14),
        new THREE.Vector3(1.22, 0.06, -0.12),
        new THREE.Vector3(2.44, -0.16, -0.24),
        new THREE.Vector3(3.65, 0.06, -0.12),
      ]),
    []
  );

  const upGeo = useMemo(
    () => new THREE.TubeGeometry(upstreamCurve, 44, 0.032, 10, false),
    [upstreamCurve]
  );
  const downGeo = useMemo(
    () => new THREE.TubeGeometry(downstreamCurve, 44, 0.032, 10, false),
    [downstreamCurve]
  );

  useEffect(() => {
    return () => {
      upGeo.dispose();
      downGeo.dispose();
    };
  }, [upGeo, downGeo]);

  const packetRefs = useRef<(THREE.Mesh | null)[]>([]);
  const offsets = useMemo(() => [0, 0.17, 0.34, 0.51, 0.68, 0.85], []);

  useFrame((state) => {
    if (reducedMotion) return;
    const tBase = state.clock.elapsedTime * 0.27;
    offsets.forEach((off, idx) => {
      const m = packetRefs.current[idx];
      if (!m) return;
      const rawT = (tBase + off) % 1;
      const clampedT = contained ? Math.min(rawT, 0.49) : rawT;
      const pos = fullCurve.getPointAt(clampedT);
      m.position.copy(pos);

      const fade =
        contained && rawT > 0.46 ? Math.max(0, 1 - (rawT - 0.46) * 16) : 1;
      const pulse = 0.88 + Math.sin(state.clock.elapsedTime * 6 + idx) * 0.22;
      m.scale.setScalar(pulse * fade);
    });
  });

  return (
    <group>
      {/* Live Upstream 3D Cable */}
      <mesh geometry={upGeo}>
        <meshStandardMaterial
          color="#FF4D6A"
          emissive="#FF4D6A"
          emissiveIntensity={contained ? 0.55 : 1.35}
          roughness={0.35}
        />
      </mesh>

      {/* Downstream 3D Cable — Physically Dims & Drops When Snipped! */}
      <mesh
        geometry={downGeo}
        position={[0, contained ? -0.22 : 0, 0]}
        rotation={[0, 0, contained ? -0.05 : 0]}
      >
        <meshStandardMaterial
          color={contained ? "#334155" : "#56B4FF"}
          emissive={contained ? "#000000" : "#56B4FF"}
          emissiveIntensity={contained ? 0 : 1.15}
          roughness={0.5}
          transparent
          opacity={contained ? 0.42 : 0.95}
        />
      </mesh>

      {/* Luminous Data Packet Spheres Traveling Along the Cable */}
      {offsets.map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            packetRefs.current[i] = el;
          }}
        >
          <sphereGeometry args={[0.075, 14, 14]} />
          <meshStandardMaterial
            color={contained ? "#F5B82E" : "#FF4D6A"}
            emissive={contained ? "#F5B82E" : "#FF4D6A"}
            emissiveIntensity={2.2}
          />
        </mesh>
      ))}
    </group>
  );
}

/* 3D Emerald Containment Glass Wall that Rises at x = 0 to Sever the Attack Cable */
function ContainmentGlassGate({ contained }: { contained: boolean }) {
  const gateRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!gateRef.current) return;
    const targetY = contained ? 0.08 : -2.65;
    gateRef.current.position.y = THREE.MathUtils.lerp(
      gateRef.current.position.y,
      targetY,
      1 - Math.exp(-7 * dt)
    );
  });

  return (
    <group ref={gateRef} position={[0, -2.65, 0.12]}>
      {/* Frosted Emerald Barrier Blade */}
      <mesh>
        <boxGeometry args={[0.06, 1.95, 1.25]} />
        <meshPhysicalMaterial
          color="#34D399"
          emissive="#047857"
          emissiveIntensity={1.15}
          transparent
          opacity={0.42}
          roughness={0.12}
          metalness={0.15}
        />
      </mesh>
      {/* Glowing Top & Front Edge Strips */}
      <mesh position={[0, 0.98, 0]}>
        <boxGeometry args={[0.09, 0.04, 1.3]} />
        <meshStandardMaterial
          color="#A7F3D0"
          emissive="#34D399"
          emissiveIntensity={2.4}
        />
      </mesh>
      <mesh position={[0, 0, 0.63]}>
        <boxGeometry args={[0.09, 1.96, 0.04]} />
        <meshStandardMaterial
          color="#A7F3D0"
          emissive="#34D399"
          emissiveIntensity={2.0}
        />
      </mesh>
    </group>
  );
}

/* Interactive Floating 3D Banksy Slab Node */
function BanksyWireNode({
  stage,
  selected,
  contained,
  onSelect,
  reducedMotion,
}: {
  stage: WireStageItem;
  selected: boolean;
  contained: boolean;
  onSelect: (idx: number) => void;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const isBlocked = contained && stage.index === 2;
  const isHeroShears = contained && stage.index === 3;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!groupRef.current) return;

    const targetZ = selected || isHeroShears ? 0.52 : isBlocked ? -0.35 : 0.08;
    const targetY = selected || isHeroShears ? 0.24 : isBlocked ? -0.08 : 0.08;
    const targetRotY = selected || isHeroShears ? 0 : stage.baseRotY;
    const targetRotX = isBlocked ? 0.22 : selected ? -0.04 : 0;
    const targetScale = selected || isHeroShears ? 1.12 : isBlocked ? 0.9 : 1.0;

    groupRef.current.position.z = THREE.MathUtils.lerp(
      groupRef.current.position.z,
      targetZ,
      1 - Math.exp(-6.5 * dt)
    );
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetY,
      1 - Math.exp(-6.5 * dt)
    );
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRotY,
      1 - Math.exp(-6.5 * dt)
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetRotX,
      1 - Math.exp(-6.5 * dt)
    );
    const s = THREE.MathUtils.lerp(
      groupRef.current.scale.x,
      targetScale,
      1 - Math.exp(-6.5 * dt)
    );
    groupRef.current.scale.setScalar(s);
  });

  return (
    <group
      position={[stage.xPos, 0, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(stage.index);
      }}
      onPointerOver={() => {
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      <Float
        speed={reducedMotion ? 0 : 1.35}
        rotationIntensity={0.04}
        floatIntensity={0.12}
      >
        <group ref={groupRef} rotation={[0, stage.baseRotY, 0]}>
          <BanksySlab3D
            textureUrl={stage.stencilUrl}
            accentColor={stage.color}
            size={1.58}
            selected={selected || isHeroShears}
            dimmed={isBlocked}
            tapeTilt={stage.tapeTilt}
            showSidePins
          />
        </group>
      </Float>

      {/* Subtle Ground Spotlight Ring Beneath Slab */}
      <mesh position={[0, -1.06, 0.08]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.56, 0.64, 32]} />
        <meshBasicMaterial
          color={isBlocked ? "#334155" : stage.color}
          transparent
          opacity={selected || isHeroShears ? 0.72 : 0.22}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

function AttackWireScene({
  theme,
  activeIdx,
  contained,
  onSelect,
  pointerRef,
  reducedMotion,
}: {
  theme: SurfaceTheme;
  activeIdx: number;
  contained: boolean;
  onSelect: (idx: number) => void;
  pointerRef: React.RefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
}) {
  const isDark = theme === "dark";

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const activeStage = WIRE_STAGES[activeIdx] ?? WIRE_STAGES[0];
    const ptr = pointerRef.current ?? { x: 0, y: 0 };
    const focusX =
      activeStage.xPos * 0.24 + (reducedMotion ? 0 : ptr.x * 0.55);
    const focusY = 0.42 - (reducedMotion ? 0 : ptr.y * 0.24);

    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      focusX,
      1 - Math.exp(-4.5 * dt)
    );
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      focusY,
      1 - Math.exp(-4.5 * dt)
    );
    state.camera.lookAt(activeStage.xPos * 0.14, 0.02, 0);
  });

  return (
    <>
      <color attach="background" args={[isDark ? "#080A10" : "#ECE8DF"]} />
      <StudioLightingRig
        theme={theme}
        enableWallShadows={false}
        showFloorContactShadows
        shadowPosition={[0, -1.08, 0]}
        shadowScale={12}
        accentLightColor={contained ? "#34D399" : WIRE_STAGES[activeIdx].color}
        accentLightIntensity={1.55}
      />

      {/* Receding Perspective OpenGL Floor Grid */}
      <gridHelper
        args={[
          20,
          26,
          contained ? "#34D399" : "#FF4D6A",
          isDark ? "#1E293B" : "#CBD5E1",
        ]}
        position={[0, -1.1, 0]}
      />

      <PhysicalAttackCable
        contained={contained}
        reducedMotion={reducedMotion}
      />
      <ContainmentGlassGate contained={contained} />

      <Suspense fallback={null}>
        {WIRE_STAGES.map((stage) => (
          <BanksyWireNode
            key={stage.step}
            stage={stage}
            selected={activeIdx === stage.index}
            contained={contained}
            onSelect={onSelect}
            reducedMotion={reducedMotion}
          />
        ))}
      </Suspense>
    </>
  );
}

export function AttackWireStage3D({
  theme,
  lens,
  reducedMotion,
}: {
  theme: SurfaceTheme;
  lens: AudienceLens;
  reducedMotion: boolean;
}) {
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [contained, setContained] = useState<boolean>(false);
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
  const activeStage = WIRE_STAGES[activeIdx] ?? WIRE_STAGES[0];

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
      className={`rounded-[4px] border overflow-hidden ${
        isDark
          ? "border-white/15 bg-[#080A10] shadow-[0_24px_48px_-14px_rgba(0,0,0,0.82)]"
          : "border-slate-300 bg-[#ECE8DF] shadow-[0_18px_36px_-14px_rgba(15,23,42,0.14)]"
      }`}
    >
      {/* Top Interactive Simulation Control Bar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 border-b px-4 sm:px-5 py-3 ${
          isDark
            ? "border-white/10 bg-[#0E121B]"
            : "border-slate-300/80 bg-white/90"
        }`}
      >
        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center gap-2 rounded-[2px] border px-2.5 py-1 font-mono text-[10.5px] font-bold tracking-[0.08em] uppercase ${
              contained
                ? "border-emerald-400/50 bg-emerald-500/15 text-[var(--contained-ink)]"
                : "border-[var(--crimson-border)] bg-[var(--crimson-soft)] text-[var(--crimson-bright)]"
            }`}
          >
            {contained ? (
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>
              {contained
                ? "WIRE CUT · CONTAINED 12/100"
                : "BREACH FLOW · EXPOSED 94/100"}
            </span>
          </span>
          <span className="hidden md:inline font-mono text-[10.5px] font-medium tracking-[0.06em] uppercase text-[var(--muted)]">
            Click any 3D stencil plate to inspect
          </span>
        </div>

        {/* Interactive Breach vs Containment Gate Switch */}
        <button
          type="button"
          aria-pressed={contained}
          onClick={() => {
            setContained((prev) => {
              const next = !prev;
              if (next) setActiveIdx(3);
              return next;
            });
          }}
          className={`inline-flex min-h-[40px] items-center gap-2 rounded-[2px] border px-4 font-mono text-[11px] font-bold tracking-[0.08em] uppercase cursor-pointer transition-all ${
            contained
              ? "border-emerald-400 bg-emerald-600 text-white shadow-[0_0_20px_rgba(16,185,129,0.45)]"
              : "primary-cta shadow-[0_0_20px_rgba(200,16,46,0.45)]"
          }`}
        >
          <span>
            {contained ? "Reset Attack Flow" : "Cut the Wire (Engage Shield)"}
          </span>
        </button>
      </div>

      {/* Live 3D Banksy Stencil Gallery Stage */}
      <div className="relative h-[290px] sm:h-[340px] w-full">
        {webglReady ? (
          <Canvas
            shadows
            frameloop={inView && !reducedMotion ? "always" : "demand"}
            dpr={[1, 2]}
            camera={{ position: [0, 0.42, 6.25], fov: 37 }}
            gl={{
              alpha: false,
              antialias: true,
              powerPreference: "high-performance",
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.06,
            }}
            style={{ width: "100%", height: "100%", touchAction: "pan-y" }}
            role="img"
            aria-label="Interactive 3D Banksy spray-stencil attack wire showing mousetrap bait, toy robot carrying a gold master key, filing cabinet leaking paper airplanes, and emerald wire cutters"
          >
            <AttackWireScene
              theme={theme}
              activeIdx={activeIdx}
              contained={contained}
              onSelect={setActiveIdx}
              pointerRef={pointerRef}
              reducedMotion={reducedMotion}
            />
          </Canvas>
        ) : (
          <div className="flex h-full w-full items-center justify-center font-mono text-xs text-[var(--muted)]">
            3D Attack Wire Stencil Gallery
          </div>
        )}

        {/* Crisp Floating Readout Overlay for Selected 3D Stencil */}
        <div
          key={`${activeStage.step}-${lens}`}
          className={`lens-animate pointer-events-auto absolute inset-x-3 bottom-3 sm:inset-x-5 sm:bottom-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-[3px] border px-4 py-2.5 backdrop-blur-md ${
            isDark
              ? "border-white/15 bg-[#0C1018]/90"
              : "border-slate-300 bg-white/94"
          }`}
        >
          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-2 font-mono text-[10.5px] font-bold tracking-[0.08em] uppercase">
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: activeStage.color }}
                aria-hidden="true"
              />
              <span style={{ color: isDark ? activeStage.color : "var(--ink)" }}>
                {activeStage.step} ·{" "}
                {lens === "plain"
                  ? activeStage.plainTitle
                  : activeStage.techTitle}
              </span>
            </div>
            <p className="text-xs sm:text-[13px] text-[var(--ink-body)]">
              {lens === "plain" ? activeStage.plainNote : activeStage.techNote}
            </p>
          </div>

          <Link
            href={activeStage.href}
            className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-[2px] border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 font-mono text-[10.5px] font-bold tracking-[0.07em] uppercase text-[var(--ink)] hover:border-[var(--crimson)] hover:text-[var(--crimson-bright)] transition-colors"
          >
            <span>Open {activeStage.toolName}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* 4-Stage Docked Interactive Selector Strip */}
      <div
        role="tablist"
        aria-label="Attack chain stages"
        className={`grid grid-cols-2 lg:grid-cols-4 border-t ${
          isDark
            ? "divide-x divide-y lg:divide-y-0 divide-white/10 border-white/10 bg-[#0B0E16]"
            : "divide-x divide-y lg:divide-y-0 divide-slate-300/80 border-slate-300/80 bg-white"
        }`}
      >
        {WIRE_STAGES.map((stage) => {
          const active = activeIdx === stage.index;
          const isBlocked = contained && stage.index === 2;
          return (
            <button
              key={stage.step}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveIdx(stage.index)}
              className={`relative text-left px-4 py-3 transition-colors cursor-pointer ${
                active
                  ? isDark
                    ? "bg-[#151A27]"
                    : "bg-slate-100"
                  : isDark
                    ? "hover:bg-[#111520]"
                    : "hover:bg-slate-50"
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[2.5px]"
                  style={{ backgroundColor: stage.color }}
                />
              )}
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.08em] uppercase">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{
                      backgroundColor: isBlocked ? "#64748B" : stage.color,
                    }}
                    aria-hidden="true"
                  />
                  <span style={{ color: isDark ? stage.color : "var(--ink)" }}>
                    {stage.step}
                  </span>
                </span>
                {isBlocked && (
                  <span className="font-mono text-[9px] font-bold uppercase text-emerald-400">
                    BLOCKED
                  </span>
                )}
              </div>
              <div className="mt-1 font-display font-bold text-sm text-[var(--ink)]">
                {lens === "plain" ? stage.plainTitle : stage.techTitle}
              </div>
              <div className="font-mono text-[10.5px] text-[var(--muted)]">
                {lens === "plain" ? stage.subPlain : stage.subTech}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
