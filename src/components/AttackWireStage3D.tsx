"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Line } from "@react-three/drei";
import * as THREE from "three";
import { ArrowUpRight, ShieldAlert, ShieldCheck } from "lucide-react";
import type { AudienceLens, SurfaceTheme } from "@/data/portfolio";
import {
  PBR_PRESETS,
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
  xPos: number;
}

const WIRE_STAGES: WireStageItem[] = [
  {
    index: 0,
    step: "01 · ENTRY",
    plainTitle: "One Click or Shadow App",
    techTitle: "Consent Phish / Shadow AI",
    subPlain: "Fake App · Unvetted AI",
    subTech: "T1528 OAuth · Shadow SaaS",
    plainNote: "An employee clicks Accept on a rogue helper app—bypassing passwords and 2FA.",
    techNote: "Multi-tenant OAuth consent issues delegated Mail.ReadWrite + offline_access tokens.",
    color: "#FF4D6A",
    href: "/projects/nightwatch?campaign=pulse-01-oauth-trap",
    toolName: "NIGHTWATCH",
    xPos: -3.75,
  },
  {
    index: 1,
    step: "02 · ESCALATION",
    plainTitle: "Over-Trusted Bot Key",
    techTitle: "Wildcard Token Sprawl",
    subPlain: "Quiet Token · Full Access",
    subTech: "Service Principal · MCP fs:*",
    plainNote: "Inherited bot or AI permissions turn one foothold into broad tenant reach.",
    techNote: "Unscoped non-human identities and wildcard MCP manifests pivot silently across clouds.",
    color: "#F5B82E",
    href: "/projects/glassbox",
    toolName: "GLASSBOX",
    xPos: -1.25,
  },
  {
    index: 2,
    step: "03 · BLAST RADIUS",
    plainTitle: "Silent Data Leak",
    techTitle: "Graph API / Model Egress",
    subPlain: "Inbox · Calls · AI Training",
    subTech: "External ASN · Offshore LLM",
    plainNote: "Private mail, records, and recordings flow outside with zero normal login alerts.",
    techNote: "Replayed refresh tokens poll Microsoft Graph or feed unvetted third-party training pipelines.",
    color: "#56B4FF",
    href: "/projects/shadowvet?vendor=v-01-notepulse",
    toolName: "SHADOWVET",
    xPos: 1.25,
  },
  {
    index: 3,
    step: "04 · CONTAINMENT",
    plainTitle: "Cut the Wire",
    techTitle: "CAE Revoke & Scoped Diff",
    subPlain: "Revoke · Scope · Block",
    subTech: "RFC 8693 · CAE · KQL Hunt",
    plainNote: "Flip the containment gate to sever the token chain and lock permissions down.",
    techNote: "Enforce admin consent, downscope via RFC 8693 diff, revoke via CAE, and hunt in KQL.",
    color: "#34D399",
    href: "/projects/glassbox",
    toolName: "GLASSBOX",
    xPos: 3.75,
  },
];

/* Animated luminous packets physically streaming along the 3D attack spline */
function AttackPackets({
  contained,
  reducedMotion,
}: {
  contained: boolean;
  reducedMotion: boolean;
}) {
  const curve = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.75, 0.05, 0.25),
      new THREE.Vector3(-2.5, 0.42, -0.35),
      new THREE.Vector3(-1.25, 0.05, 0.3),
      new THREE.Vector3(0.0, 0.45, -0.35),
      new THREE.Vector3(1.25, 0.05, 0.3),
      new THREE.Vector3(2.5, 0.38, -0.3),
      new THREE.Vector3(3.75, 0.05, 0.2),
    ]);
  }, []);

  const linePoints = useMemo(
    () => curve.getPoints(64).map((p) => [p.x, p.y, p.z] as [number, number, number]),
    [curve]
  );

  const packetRefs = useRef<(THREE.Mesh | null)[]>([]);
  const packetOffsets = useMemo(() => [0, 0.16, 0.32, 0.48, 0.64, 0.8], []);

  useFrame((state) => {
    if (reducedMotion) return;
    const tBase = state.clock.elapsedTime * 0.28;
    packetOffsets.forEach((offset, idx) => {
      const mesh = packetRefs.current[idx];
      if (!mesh) return;
      const rawT = (tBase + offset) % 1;
      // When contained, red attack packets get intercepted & stopped at the emerald barrier (t = 0.50)!
      const clampedT = contained ? Math.min(rawT, 0.49) : rawT;
      const pos = curve.getPointAt(clampedT);
      mesh.position.copy(pos);

      const fade = contained && rawT > 0.47 ? Math.max(0, 1 - (rawT - 0.47) * 14) : 1;
      const s = 0.85 + Math.sin(state.clock.elapsedTime * 6 + idx) * 0.2;
      mesh.scale.setScalar(s * fade);
    });
  });

  return (
    <group>
      {/* Glowing 3D Attack Path Spline */}
      <Line
        points={linePoints}
        color={contained ? "#34D399" : "#FF4D6A"}
        lineWidth={2.4}
        transparent
        opacity={0.75}
      />

      {/* Secondary Parallel Data Trace */}
      <Line
        points={linePoints.map(([x, y, z]) => [x, y - 0.14, z - 0.15] as [number, number, number])}
        color={contained ? "#059669" : "#56B4FF"}
        lineWidth={1.1}
        transparent
        opacity={0.35}
      />

      {/* Traveling Glowing Packet Orbs */}
      {packetOffsets.map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            packetRefs.current[i] = el;
          }}
        >
          <sphereGeometry args={[0.085, 16, 16]} />
          <meshStandardMaterial
            color={contained ? "#F5B82E" : "#FF4D6A"}
            emissive={contained ? "#F5B82E" : "#FF4D6A"}
            emissiveIntensity={2.0}
          />
        </mesh>
      ))}
    </group>
  );
}

/* Emerald Holographic 3D Containment Firewall Shield that physically rises at x = 0 when engaged */
function ContainmentBarrier({
  contained,
  reducedMotion,
}: {
  contained: boolean;
  reducedMotion: boolean;
}) {
  const shieldRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (shieldRef.current) {
      const targetY = contained ? 0.15 : -2.6;
      const targetScale = contained ? 1 : 0.25;
      shieldRef.current.position.y = THREE.MathUtils.lerp(
        shieldRef.current.position.y,
        targetY,
        1 - Math.exp(-7 * dt)
      );
      const nextS = THREE.MathUtils.lerp(
        shieldRef.current.scale.x,
        targetScale,
        1 - Math.exp(-7 * dt)
      );
      shieldRef.current.scale.setScalar(nextS);
    }
    if (ringRef.current && !reducedMotion) {
      ringRef.current.rotation.z = state.clock.elapsedTime * 1.4;
    }
  });

  return (
    <group ref={shieldRef} position={[0, -2.6, 0]}>
      {/* Hexagonal Holographic Energy Shield */}
      <mesh rotation={[0, Math.PI / 2, 0]}>
        <circleGeometry args={[1.15, 6]} />
        <meshPhysicalMaterial
          color="#34D399"
          emissive="#047857"
          emissiveIntensity={1.2}
          transparent
          opacity={0.34}
          side={THREE.DoubleSide}
          roughness={0.1}
          metalness={0.2}
        />
      </mesh>
      {/* Spinning Containment Rim */}
      <mesh ref={ringRef} rotation={[0, Math.PI / 2, 0]}>
        <ringGeometry args={[1.08, 1.2, 6]} />
        <meshStandardMaterial
          color="#34D399"
          emissive="#34D399"
          emissiveIntensity={2.2}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

/* Individual Clickable 3D Node Sculpture */
function StageNode3D({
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
  const meshRef = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const isBlocked = contained && stage.index === 2;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (meshRef.current) {
      const targetScale = selected ? 1.24 : isBlocked ? 0.85 : 1.0;
      const cur = THREE.MathUtils.lerp(
        meshRef.current.scale.x,
        targetScale,
        1 - Math.exp(-7 * dt)
      );
      meshRef.current.scale.setScalar(cur);
      if (!reducedMotion) {
        meshRef.current.rotation.y += dt * (selected ? 1.25 : 0.45);
        meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.9 + stage.index) * 0.18;
      }
    }
    if (haloRef.current && !reducedMotion) {
      haloRef.current.rotation.z -= dt * (selected ? 1.4 : 0.5);
    }
  });

  const activeColor = isBlocked ? "#475569" : stage.color;

  return (
    <group
      position={[stage.xPos, 0.08, stage.index % 2 === 0 ? 0.25 : 0.3]}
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
        speed={reducedMotion ? 0 : 1.7}
        rotationIntensity={0.12}
        floatIntensity={0.22}
      >
        <group ref={meshRef}>
          {stage.index === 0 && (
            /* 01 ENTRY: Sharp Crimson Octahedron Lure */
            <mesh castShadow>
              <octahedronGeometry args={[0.52, 0]} />
              <meshPhysicalMaterial
                color={activeColor}
                emissive={activeColor}
                emissiveIntensity={selected ? 1.15 : 0.45}
                {...PBR_PRESETS.glossyClearcoat}
              />
            </mesh>
          )}
          {stage.index === 1 && (
            /* 02 ESCALATION: Interlocking Gold Torus Key Core */
            <group>
              <mesh castShadow>
                <torusKnotGeometry args={[0.34, 0.1, 64, 12]} />
                <meshPhysicalMaterial
                  color={activeColor}
                  emissive="#92400E"
                  emissiveIntensity={selected ? 1.1 : 0.4}
                  {...PBR_PRESETS.brushedMetal}
                />
              </mesh>
            </group>
          )}
          {stage.index === 2 && (
            /* 03 BLAST RADIUS: Data Sphere inside Wireframe Shell */
            <group>
              <mesh castShadow>
                <icosahedronGeometry args={[0.42, 1]} />
                <meshPhysicalMaterial
                  color={activeColor}
                  emissive={activeColor}
                  emissiveIntensity={isBlocked ? 0.08 : selected ? 1.1 : 0.45}
                  {...PBR_PRESETS.glossyClearcoat}
                />
              </mesh>
              <mesh>
                <icosahedronGeometry args={[0.62, 0]} />
                <meshBasicMaterial
                  color={activeColor}
                  wireframe
                  transparent
                  opacity={isBlocked ? 0.18 : 0.5}
                />
              </mesh>
            </group>
          )}
          {stage.index === 3 && (
            /* 04 CONTAINMENT: Emerald Shield Ring + Core */
            <group>
              <mesh castShadow>
                <torusGeometry args={[0.46, 0.11, 18, 36]} />
                <meshPhysicalMaterial
                  color={activeColor}
                  emissive="#047857"
                  emissiveIntensity={contained || selected ? 1.35 : 0.45}
                  {...PBR_PRESETS.brushedMetal}
                />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.22, 0]} />
                <meshStandardMaterial
                  color="#A7F3D0"
                  emissive="#34D399"
                  emissiveIntensity={contained ? 2.0 : 0.8}
                />
              </mesh>
            </group>
          )}

          {/* Selection Orbit Ring */}
          <mesh ref={haloRef} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.68, 0.75, 36]} />
            <meshBasicMaterial
              color={activeColor}
              transparent
              opacity={selected ? 0.92 : 0.28}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      </Float>

      {/* Pedestal Ground Ring directly below node */}
      <mesh position={[0, -0.92, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.38, 0.46, 32]} />
        <meshBasicMaterial
          color={activeColor}
          transparent
          opacity={selected ? 0.8 : 0.24}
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
    const focusX = activeStage.xPos * 0.26 + (reducedMotion ? 0 : ptr.x * 0.55);
    const focusY = 0.82 - (reducedMotion ? 0 : ptr.y * 0.28);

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
    state.camera.lookAt(activeStage.xPos * 0.14, -0.05, 0);
  });

  return (
    <>
      <color attach="background" args={[isDark ? "#080A10" : "#EFECE5"]} />
      <StudioLightingRig
        theme={theme}
        enableWallShadows={false}
        showFloorContactShadows
        shadowPosition={[0, -0.96, 0]}
        shadowScale={11}
        accentLightColor={contained ? "#34D399" : WIRE_STAGES[activeIdx].color}
        accentLightIntensity={1.6}
      />

      {/* Subtle architectural floor grid */}
      <gridHelper
        args={[
          18,
          24,
          contained ? "#34D399" : "#FF4D6A",
          isDark ? "#1E293B" : "#CBD5E1",
        ]}
        position={[0, -0.98, 0]}
      />

      <AttackPackets contained={contained} reducedMotion={reducedMotion} />
      <ContainmentBarrier contained={contained} reducedMotion={reducedMotion} />

      {WIRE_STAGES.map((stage) => (
        <StageNode3D
          key={stage.step}
          stage={stage}
          selected={activeIdx === stage.index}
          contained={contained}
          onSelect={onSelect}
          reducedMotion={reducedMotion}
        />
      ))}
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
          ? "border-white/15 bg-[#080A10] shadow-[0_24px_48px_-14px_rgba(0,0,0,0.8)]"
          : "border-slate-300 bg-[#EFECE5] shadow-[0_18px_36px_-14px_rgba(15,23,42,0.14)]"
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
            <span>{contained ? "WIRE CUT · CONTAINED 12/100" : "BREACH FLOW · EXPOSED 94/100"}</span>
          </span>
          <span className="hidden md:inline font-mono text-[10.5px] font-medium tracking-[0.06em] uppercase text-[var(--muted)]">
            Click any 3D node to inspect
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
          <span>{contained ? "Reset Attack Flow" : "Cut the Wire (Engage Shield)"}</span>
        </button>
      </div>

      {/* Live 3D WebGL Node-Graph Stage */}
      <div className="relative h-[240px] sm:h-[290px] w-full">
        {webglReady ? (
          <Canvas
            shadows
            frameloop={inView && !reducedMotion ? "always" : "demand"}
            dpr={[1, 2]}
            camera={{ position: [0, 0.82, 5.45], fov: 40 }}
            gl={{
              alpha: false,
              antialias: true,
              powerPreference: "high-performance",
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.08,
            }}
            style={{ width: "100%", height: "100%", touchAction: "pan-y" }}
            role="img"
            aria-label="Interactive 3D cyberattack chain showing animated data packets moving across four stages with an engageable containment barrier"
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
            3D Attack Wire Simulation
          </div>
        )}

        {/* Crisp Floating Readout Overlay for Selected 3D Node */}
        <div
          key={`${activeStage.step}-${lens}`}
          className={`lens-animate pointer-events-auto absolute inset-x-3 bottom-3 sm:inset-x-5 sm:bottom-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-[3px] border px-4 py-2.5 backdrop-blur-md ${
            isDark
              ? "border-white/15 bg-[#0C1018]/88"
              : "border-slate-300 bg-white/92"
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
                {lens === "plain" ? activeStage.plainTitle : activeStage.techTitle}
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
                    style={{ backgroundColor: isBlocked ? "#64748B" : stage.color }}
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
