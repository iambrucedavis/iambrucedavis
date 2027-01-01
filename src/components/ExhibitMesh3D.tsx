"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Line } from "@react-three/drei";
import * as THREE from "three";
import type { SurfaceTheme } from "@/data/portfolio";
import {
  PBR_PRESETS,
  StudioLightingRig,
  supportsWebGL,
  useCanvasInView,
} from "./StudioLightingRig";

export type ExhibitVariant = "glassbox" | "shadowvet" | "nightwatch";

interface ExhibitMesh3DProps {
  variant: ExhibitVariant;
  theme: SurfaceTheme;
  hovered: boolean;
  reducedMotion: boolean;
}

/* ============================================================================
   01 · GLASSBOX: Sculpted Metallic Gold Vault Key + Orbiting Permission Rings
   ============================================================================ */
function GlassboxSculpture({
  hovered,
  reducedMotion,
}: {
  hovered: boolean;
  reducedMotion: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const speed = hovered ? 1.55 : 0.65;
    if (rootRef.current) {
      rootRef.current.rotation.y += dt * speed;
      rootRef.current.rotation.z =
        Math.sin(state.clock.elapsedTime * 1.1) * 0.14;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.x += dt * 0.9;
      ring1Ref.current.rotation.y -= dt * 0.5;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= dt * 0.8;
      ring2Ref.current.rotation.x += dt * 0.4;
    }
  });

  return (
    <Float speed={reducedMotion ? 0 : 1.8} rotationIntensity={0.25} floatIntensity={0.35}>
      <group ref={rootRef} scale={0.95}>
        {/* Ornate Key Bow (Ring Handle) */}
        <mesh position={[0, 0.92, 0]} castShadow>
          <torusGeometry args={[0.42, 0.1, 20, 48]} />
          <meshPhysicalMaterial color="#F5B82E" {...PBR_PRESETS.brushedMetal} />
        </mesh>
        {/* Inner Crown Core */}
        <mesh position={[0, 0.92, 0]} castShadow>
          <octahedronGeometry args={[0.17, 0]} />
          <meshPhysicalMaterial
            color="#34D399"
            emissive="#047857"
            emissiveIntensity={hovered ? 1.1 : 0.45}
            {...PBR_PRESETS.glossyClearcoat}
          />
        </mesh>
        {/* Key Shaft */}
        <mesh position={[0, -0.18, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, 1.55, 24]} />
          <meshPhysicalMaterial color="#E5A924" {...PBR_PRESETS.brushedMetal} />
        </mesh>
        {/* Key Collar Rings */}
        <mesh position={[0, 0.4, 0]}>
          <torusGeometry args={[0.13, 0.035, 12, 24]} />
          <meshPhysicalMaterial color="#181C26" {...PBR_PRESETS.anodizedBlack} />
        </mesh>
        {/* Key Bit / Teeth */}
        <mesh position={[0.22, -0.76, 0]} castShadow>
          <boxGeometry args={[0.36, 0.14, 0.1]} />
          <meshPhysicalMaterial color="#F5B82E" {...PBR_PRESETS.brushedMetal} />
        </mesh>
        <mesh position={[0.18, -0.54, 0]} castShadow>
          <boxGeometry args={[0.26, 0.12, 0.1]} />
          <meshPhysicalMaterial color="#F5B82E" {...PBR_PRESETS.brushedMetal} />
        </mesh>
        {/* Orbiting Least-Privilege Containment Rings */}
        <mesh ref={ring1Ref} rotation={[Math.PI / 3, 0.4, 0]}>
          <torusGeometry args={[1.28, 0.018, 12, 64]} />
          <meshStandardMaterial
            color="#34D399"
            emissive="#34D399"
            emissiveIntensity={hovered ? 1.2 : 0.5}
          />
        </mesh>
        <mesh ref={ring2Ref} rotation={[-Math.PI / 3, -0.5, 0.3]}>
          <torusGeometry args={[1.52, 0.014, 12, 64]} />
          <meshStandardMaterial
            color="#F5B82E"
            emissive="#F5B82E"
            emissiveIntensity={0.45}
            transparent
            opacity={0.75}
          />
        </mesh>
      </group>
    </Float>
  );
}

/* ============================================================================
   02 · SHADOWVET: 5-Axis Crimson Risk Radar Crystal + Orbiting Shadow Nodes
   ============================================================================ */
function ShadowvetSculpture({
  hovered,
  reducedMotion,
}: {
  hovered: boolean;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const satRef = useRef<THREE.Group>(null);

  const spokePoints = useMemo(() => {
    const scores = [0.95, 0.88, 0.92, 0.74, 0.7];
    const pts: [number, number, number][] = [];
    for (let i = 0; i <= 5; i++) {
      const idx = i % 5;
      const angle = (idx / 5) * Math.PI * 2 - Math.PI / 2;
      const r = scores[idx] * 1.15;
      pts.push([Math.cos(angle) * r, Math.sin(angle) * r, 0.16]);
    }
    return pts;
  }, []);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const speed = hovered ? 1.35 : 0.55;
    if (groupRef.current) {
      groupRef.current.rotation.y += dt * speed;
      groupRef.current.rotation.x =
        Math.sin(state.clock.elapsedTime * 0.9) * 0.22;
    }
    if (satRef.current) {
      satRef.current.rotation.z -= dt * (hovered ? 1.4 : 0.65);
    }
  });

  return (
    <Float speed={reducedMotion ? 0 : 1.9} rotationIntensity={0.2} floatIntensity={0.35}>
      <group ref={groupRef}>
        {/* Core Crimson Threat Polyhedron */}
        <mesh castShadow>
          <icosahedronGeometry args={[0.72, 0]} />
          <meshPhysicalMaterial
            color="#E11D48"
            emissive="#9F1239"
            emissiveIntensity={hovered ? 0.95 : 0.45}
            {...PBR_PRESETS.glossyClearcoat}
          />
        </mesh>
        {/* Outer Wireframe Containment Cage */}
        <mesh>
          <icosahedronGeometry args={[1.08, 1]} />
          <meshBasicMaterial
            color="#FF5C74"
            wireframe
            transparent
            opacity={hovered ? 0.55 : 0.32}
          />
        </mesh>
        {/* 5-Axis Risk Polygon Overlay */}
        <Line points={spokePoints} color="#F5B82E" lineWidth={2} />
        {/* Orbiting Shadow AI App Nodes */}
        <group ref={satRef}>
          {[0, 1, 2, 3, 4].map((i) => {
            const angle = (i / 5) * Math.PI * 2;
            const r = 1.42;
            return (
              <mesh
                key={i}
                position={[Math.cos(angle) * r, Math.sin(angle) * r, 0]}
              >
                <sphereGeometry args={[0.095, 16, 16]} />
                <meshStandardMaterial
                  color={i < 3 ? "#FF4D6A" : "#F5B82E"}
                  emissive={i < 3 ? "#FF4D6A" : "#F5B82E"}
                  emissiveIntensity={hovered ? 1.3 : 0.75}
                />
              </mesh>
            );
          })}
        </group>
      </group>
    </Float>
  );
}

/* ============================================================================
   03 · NIGHTWATCH: Volumetric Noir Spotlight Cone + 3D Glowing Attack Graph
   ============================================================================ */
function NightwatchSculpture({
  hovered,
  reducedMotion,
}: {
  hovered: boolean;
  reducedMotion: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const pulseRingRef = useRef<THREE.Mesh>(null);

  const nodes = useMemo<[number, number, number][]>(
    () => [
      [-1.05, -0.58, 0.2],
      [-0.35, -0.1, -0.25],
      [0.35, -0.46, 0.25],
      [1.05, -0.28, -0.1],
    ],
    []
  );

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    if (rootRef.current) {
      rootRef.current.rotation.y =
        Math.sin(state.clock.elapsedTime * (hovered ? 1.2 : 0.55)) * 0.48;
    }
    if (pulseRingRef.current) {
      const s = 1 + Math.sin(state.clock.elapsedTime * 3.4) * 0.24;
      pulseRingRef.current.scale.set(s, s, s);
      pulseRingRef.current.rotation.z += dt * 1.4;
    }
  });

  return (
    <Float speed={reducedMotion ? 0 : 1.5} rotationIntensity={0.18} floatIntensity={0.28}>
      <group ref={rootRef}>
        {/* Lamp Shade */}
        <mesh position={[0, 0.92, 0]} castShadow>
          <coneGeometry args={[0.42, 0.46, 28, 1, true]} />
          <meshPhysicalMaterial
            color="#1E293B"
            side={THREE.DoubleSide}
            {...PBR_PRESETS.anodizedBlack}
          />
        </mesh>
        {/* Glowing Bulb */}
        <mesh position={[0, 0.72, 0]}>
          <sphereGeometry args={[0.14, 16, 16]} />
          <meshStandardMaterial
            color="#E0F2FE"
            emissive="#56B4FF"
            emissiveIntensity={hovered ? 2.2 : 1.3}
          />
        </mesh>
        {/* Translucent Volumetric Spotlight Beam */}
        <mesh position={[0, -0.05, 0]}>
          <coneGeometry args={[1.38, 1.65, 32, 1, true]} />
          <meshBasicMaterial
            color="#56B4FF"
            transparent
            opacity={hovered ? 0.16 : 0.1}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        {/* Base Radar Ring */}
        <mesh position={[0, -0.88, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.15, 1.24, 48]} />
          <meshBasicMaterial
            color="#56B4FF"
            transparent
            opacity={0.45}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* 3D Attack-Chain Edges */}
        <Line points={nodes} color="#56B4FF" lineWidth={2.2} />
        {/* 4 Attack Timeline Nodes (Node 4 = Emerald Containment Stop!) */}
        {nodes.map((pos, i) => {
          const col =
            i < 2 ? "#FF4D6A" : i === 2 ? "#F5B82E" : "#34D399";
          return (
            <group key={i} position={pos}>
              <mesh>
                <sphereGeometry args={[i === 3 ? 0.14 : 0.11, 20, 20]} />
                <meshStandardMaterial
                  color={col}
                  emissive={col}
                  emissiveIntensity={hovered ? 1.5 : 0.9}
                />
              </mesh>
              {i === 3 && (
                <mesh ref={pulseRingRef}>
                  <torusGeometry args={[0.25, 0.02, 12, 32]} />
                  <meshBasicMaterial color="#34D399" transparent opacity={0.8} />
                </mesh>
              )}
            </group>
          );
        })}
      </group>
    </Float>
  );
}

export function ExhibitMesh3D({
  variant,
  theme,
  hovered,
  reducedMotion,
}: ExhibitMesh3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inView = useCanvasInView(containerRef, "120px");
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    if (!supportsWebGL()) {
      const raf = window.requestAnimationFrame(() => setWebglReady(false));
      return () => window.cancelAnimationFrame(raf);
    }
  }, []);

  if (!webglReady) return null;

  const accentColor =
    variant === "glassbox"
      ? "#F5B82E"
      : variant === "shadowvet"
        ? "#FF4D6A"
        : "#56B4FF";

  return (
    <div
      ref={containerRef}
      className="h-full w-full"
      style={{ touchAction: "pan-y" }}
    >
      <Canvas
        shadows
        frameloop={inView && !reducedMotion ? "always" : "demand"}
        dpr={[1, 2]}
        camera={{ position: [0, 0.15, 4.15], fov: 38 }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
        }}
        style={{ width: "100%", height: "100%" }}
      >
        <StudioLightingRig
          theme={theme}
          enableWallShadows={false}
          showFloorContactShadows
          shadowPosition={[0, -1.35, 0]}
          shadowScale={4.2}
          accentLightColor={accentColor}
          accentLightIntensity={hovered ? 1.8 : 1.0}
        />
        {variant === "glassbox" && (
          <GlassboxSculpture hovered={hovered} reducedMotion={reducedMotion} />
        )}
        {variant === "shadowvet" && (
          <ShadowvetSculpture hovered={hovered} reducedMotion={reducedMotion} />
        )}
        {variant === "nightwatch" && (
          <NightwatchSculpture hovered={hovered} reducedMotion={reducedMotion} />
        )}
      </Canvas>
    </div>
  );
}
