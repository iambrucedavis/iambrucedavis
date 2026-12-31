"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Edges, Line } from "@react-three/drei";
import * as THREE from "three";
import type { ExhibitionProject, SurfaceTheme } from "@/data/portfolio";
import { usePortfolio } from "./PortfolioContext";

function supportsWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

/* 1. GLASSBOX: Frosted-glass cube containing 3 suspended internal nodes (crimson, gold, cobalt) connected by glowing vector edges */
function GlassboxTotemScene({
  theme,
  hovered,
}: {
  theme: SurfaceTheme;
  hovered: boolean;
}) {
  const isXray = theme === "dark";
  const groupRef = useRef<THREE.Group>(null);
  const innerRef = useRef<THREE.Group>(null);

  const nodePositions: [number, number, number][] = useMemo(
    () => [
      [-0.42, 0.34, 0.24], // Crimson
      [0.44, 0.2, -0.26], // Gold
      [0.02, -0.44, 0.16], // Cobalt
    ],
    []
  );

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const speed = hovered ? 0.95 : 0.35;

    if (groupRef.current) {
      groupRef.current.rotation.y += delta * speed;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        hovered ? 0.38 : 0.22 + Math.sin(t * 0.6) * 0.06,
        delta * 4
      );
      groupRef.current.position.y = Math.sin(t * 1.4) * 0.07;
    }
    if (innerRef.current) {
      innerRef.current.rotation.y -= delta * (hovered ? 1.2 : 0.45);
    }
  });

  const edgeColor = isXray ? "#EAB308" : "#2563EB";
  const vectorColor = isXray ? "#EAB308" : "#E11D48";

  return (
    <group ref={groupRef}>
      {/* Translucent Frosted-Glass Cube */}
      <mesh>
        <boxGeometry args={[1.55, 1.55, 1.55]} />
        <meshPhysicalMaterial
          color={isXray ? "#141418" : "#ffffff"}
          roughness={0.18}
          metalness={0.05}
          clearcoat={1}
          transparent
          opacity={isXray ? 0.22 : 0.34}
          depthWrite={false}
        />
        <Edges color={edgeColor} />
      </mesh>

      {/* Suspended Internal Nodes & Glowing Vector Edges */}
      <group ref={innerRef}>
        <mesh position={nodePositions[0]}>
          <sphereGeometry args={[0.16, 24, 24]} />
          <meshStandardMaterial
            color="#E11D48"
            emissive="#EF4444"
            emissiveIntensity={isXray ? 1.1 : 0.35}
            roughness={0.2}
          />
        </mesh>
        <mesh position={nodePositions[1]}>
          <sphereGeometry args={[0.15, 24, 24]} />
          <meshStandardMaterial
            color="#EAB308"
            emissive="#EAB308"
            emissiveIntensity={isXray ? 1.1 : 0.35}
            roughness={0.2}
          />
        </mesh>
        <mesh position={nodePositions[2]}>
          <sphereGeometry args={[0.15, 24, 24]} />
          <meshStandardMaterial
            color="#2563EB"
            emissive="#2563EB"
            emissiveIntensity={isXray ? 0.9 : 0.35}
            roughness={0.2}
          />
        </mesh>

        <Line
          points={[
            nodePositions[0],
            nodePositions[1],
            nodePositions[2],
            nodePositions[0],
          ]}
          color={vectorColor}
          lineWidth={1.6}
          transparent
          opacity={0.9}
        />
      </group>
    </group>
  );
}

/* 2. SHADOWVET: Three overlapping frosted-obsidian & glass dossier planes in Z-space with sweeping Tactical Gold scanner bar */
function ShadowvetTotemScene({
  theme,
  hovered,
}: {
  theme: SurfaceTheme;
  hovered: boolean;
}) {
  const isXray = theme === "dark";
  const groupRef = useRef<THREE.Group>(null);
  const scannerRef = useRef<THREE.Mesh>(null);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;

    if (groupRef.current) {
      const targetY = hovered
        ? Math.sin(t * 1.4) * 0.45
        : -0.32 + Math.sin(t * 0.55) * 0.18;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetY,
        delta * 4
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        hovered ? 0.16 : 0.08,
        delta * 4
      );
      groupRef.current.position.y = Math.sin(t * 1.3 + 1.1) * 0.06;
    }

    if (scannerRef.current) {
      scannerRef.current.position.y = Math.sin(t * (hovered ? 2.8 : 1.7)) * 0.72;
    }
  });

  const gold = "#EAB308";
  const crimson = isXray ? "#EF4444" : "#E11D48";
  const cobalt = "#2563EB";

  return (
    <group ref={groupRef}>
      {/* Back Plane: Frosted Obsidian */}
      <mesh position={[-0.32, 0.14, -0.45]}>
        <boxGeometry args={[1.38, 1.62, 0.04]} />
        <meshPhysicalMaterial
          color={isXray ? "#111116" : "#1f242d"}
          roughness={0.35}
          metalness={0.2}
          transparent
          opacity={isXray ? 0.58 : 0.72}
        />
        <Edges color={isXray ? gold : "#4b5563"} />
      </mesh>

      {/* Mid Plane: Translucent Glass */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[1.38, 1.62, 0.04]} />
        <meshPhysicalMaterial
          color={isXray ? "#181820" : "#ffffff"}
          roughness={0.2}
          clearcoat={0.9}
          transparent
          opacity={isXray ? 0.42 : 0.62}
        />
        <Edges color={isXray ? gold : cobalt} />
      </mesh>

      {/* Front Plane: Frosted Glass + Risk Verdict Bars */}
      <group position={[0.32, -0.14, 0.44]}>
        <mesh>
          <boxGeometry args={[1.38, 1.62, 0.04]} />
          <meshPhysicalMaterial
            color={isXray ? "#141418" : "#ffffff"}
            roughness={0.16}
            clearcoat={1}
            transparent
            opacity={isXray ? 0.36 : 0.58}
          />
          <Edges color={isXray ? gold : "#111315"} />
        </mesh>
        {/* Minimalist Risk Indicator Bars on Front Plane */}
        <mesh position={[-0.08, 0.36, 0.03]}>
          <boxGeometry args={[0.88, 0.11, 0.02]} />
          <meshBasicMaterial color={crimson} />
        </mesh>
        <mesh position={[-0.24, 0.06, 0.03]}>
          <boxGeometry args={[0.56, 0.11, 0.02]} />
          <meshBasicMaterial color={gold} />
        </mesh>
        <mesh position={[-0.38, -0.24, 0.03]}>
          <boxGeometry args={[0.28, 0.11, 0.02]} />
          <meshBasicMaterial color={cobalt} />
        </mesh>
      </group>

      {/* Sweeping Tactical Gold Optical Scanner Bar */}
      <mesh ref={scannerRef} position={[0.04, 0, 0.62]}>
        <boxGeometry args={[2.15, 0.045, 0.045]} />
        <meshStandardMaterial
          color={gold}
          emissive={gold}
          emissiveIntensity={isXray ? 1.6 : 1.1}
          roughness={0.1}
        />
      </mesh>
    </group>
  );
}

/* 3. PULSE: Three concentric 3D kinetic rings that pulse and shift to Signal Crimson (#EF4444) when user scrubs timeline into breach */
function PulseTotemScene({
  theme,
  hovered,
  pulseScrub,
}: {
  theme: SurfaceTheme;
  hovered: boolean;
  pulseScrub: number;
}) {
  const isXray = theme === "dark";
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  const isBreach = pulseScrub >= 33 && pulseScrub < 69;

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const boost = isBreach ? 1.7 : hovered ? 1.35 : 0.75;

    if (ring1Ref.current) {
      ring1Ref.current.rotation.x += delta * 0.65 * boost;
      ring1Ref.current.rotation.y += delta * 0.4 * boost;
      const pulse = 1 + Math.sin(t * (isBreach ? 5.5 : 2.2)) * (isBreach ? 0.06 : 0.025);
      ring1Ref.current.scale.setScalar(pulse);
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.y -= delta * 0.85 * boost;
      ring2Ref.current.rotation.z += delta * 0.35 * boost;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.x -= delta * 0.55 * boost;
      ring3Ref.current.rotation.z -= delta * 0.9 * boost;
    }
    if (coreRef.current) {
      coreRef.current.rotation.y = t * 1.1;
      coreRef.current.rotation.x = t * 0.7;
      const corePulse = 1 + Math.sin(t * (isBreach ? 7 : 2.8)) * 0.12;
      coreRef.current.scale.setScalar(corePulse);
    }
  });

  const activeColor = isBreach
    ? "#EF4444"
    : isXray
      ? "#EAB308"
      : "#2563EB";
  const secondaryColor = isBreach
    ? "#E11D48"
    : isXray
      ? "#F4F4F5"
      : "#111315";

  return (
    <group>
      {/* Outer Kinetic Ring */}
      <mesh ref={ring1Ref} rotation={[0.45, 0.2, 0]}>
        <torusGeometry args={[1.08, 0.045, 16, 64]} />
        <meshStandardMaterial
          color={activeColor}
          emissive={activeColor}
          emissiveIntensity={isBreach ? 1.1 : isXray ? 0.65 : 0.2}
          roughness={0.22}
          metalness={0.45}
        />
      </mesh>

      {/* Middle Kinetic Ring */}
      <mesh ref={ring2Ref} rotation={[-0.65, 0.5, 0.3]}>
        <torusGeometry args={[0.78, 0.04, 16, 56]} />
        <meshStandardMaterial
          color={secondaryColor}
          emissive={isBreach ? "#EF4444" : "#000000"}
          emissiveIntensity={isBreach ? 0.5 : 0}
          roughness={0.28}
          metalness={0.5}
        />
      </mesh>

      {/* Inner Kinetic Ring */}
      <mesh ref={ring3Ref} rotation={[0.9, -0.7, 0.4]}>
        <torusGeometry args={[0.5, 0.036, 16, 48]} />
        <meshStandardMaterial
          color={activeColor}
          emissive={activeColor}
          emissiveIntensity={isBreach ? 1.3 : isXray ? 0.75 : 0.25}
          roughness={0.18}
          metalness={0.5}
        />
      </mesh>

      {/* Core Telemetry Octahedron */}
      <mesh ref={coreRef}>
        <octahedronGeometry args={[0.2, 0]} />
        <meshStandardMaterial
          color={isBreach ? "#EF4444" : isXray ? "#EAB308" : "#E11D48"}
          emissive={isBreach ? "#EF4444" : isXray ? "#EAB308" : "#E11D48"}
          emissiveIntensity={isBreach ? 1.4 : 0.55}
          roughness={0.15}
        />
      </mesh>
    </group>
  );
}

export function ProjectTotem3D({
  id,
  hovered,
}: {
  id: ExhibitionProject["id"];
  hovered: boolean;
}) {
  const { theme, pulseScrub } = usePortfolio();
  const [webglOk, setWebglOk] = useState<boolean>(true);

  useEffect(() => {
    if (!supportsWebGL()) {
      const raf = requestAnimationFrame(() => setWebglOk(false));
      return () => cancelAnimationFrame(raf);
    }
  }, []);

  if (!webglOk) {
    return (
      <div className="h-[200px] w-full flex items-center justify-center font-mono text-xs uppercase text-[var(--muted)]">
        {id.toUpperCase()} {"//"} 3D
      </div>
    );
  }

  return (
    <div
      className="relative h-[210px] w-full"
      style={{ touchAction: "pan-y" }}
      aria-label={`${id.toUpperCase()} interactive 3D sculpture totem`}
    >
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.1, 4.0], fov: 36 }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        }}
        style={{
          background: "transparent",
          width: "100%",
          height: "100%",
          touchAction: "pan-y",
        }}
      >
        <ambientLight intensity={theme === "dark" ? 0.6 : 0.9} />
        <directionalLight position={[4, 5, 5]} intensity={1.45} />
        <directionalLight
          position={[-4, -2, -3]}
          intensity={0.6}
          color={theme === "dark" ? "#EAB308" : "#DBEAFE"}
        />

        {id === "glassbox" && (
          <GlassboxTotemScene theme={theme} hovered={hovered} />
        )}
        {id === "shadowvet" && (
          <ShadowvetTotemScene theme={theme} hovered={hovered} />
        )}
        {id === "pulse" && (
          <PulseTotemScene
            theme={theme}
            hovered={hovered}
            pulseScrub={pulseScrub}
          />
        )}
      </Canvas>
    </div>
  );
}
