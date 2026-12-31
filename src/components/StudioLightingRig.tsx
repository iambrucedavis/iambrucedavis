"use client";

import React, { useEffect, useState } from "react";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import type { SurfaceTheme } from "@/data/portfolio";

/**
 * Tactile Apple/IKEA Gallery Daylight PBR material presets shared across all 3D scenes.
 * Built 100% procedurally with zero external textures or HDRI fetches.
 */
export const PBR_PRESETS = {
  glossyClearcoat: {
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    roughness: 0.12,
    metalness: 0.04,
    reflectivity: 0.9,
  },
  brushedMetal: {
    metalness: 0.78,
    roughness: 0.28,
    clearcoat: 0.22,
    clearcoatRoughness: 0.32,
  },
  brushedTitanium: {
    metalness: 0.88,
    roughness: 0.24,
    clearcoat: 0.26,
    clearcoatRoughness: 0.28,
  },
  matteWhiteHardware: {
    metalness: 0.04,
    roughness: 0.34,
    clearcoat: 0.32,
    clearcoatRoughness: 0.28,
  },
  anodizedBlack: {
    metalness: 0.74,
    roughness: 0.28,
    clearcoat: 0.2,
    clearcoatRoughness: 0.34,
  },
  frostedGlass: {
    transmission: 0.88,
    ior: 1.45,
    roughness: 0.12,
    thickness: 0.6,
    clearcoat: 0.85,
    clearcoatRoughness: 0.1,
    reflectivity: 0.9,
  },
} as const;

export function supportsWebGL(): boolean {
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

/**
 * Viewport visibility hook so off-screen WebGL canvases pause to frameloop="demand"
 * while active scenes stay smooth at 60fps.
 */
export function useCanvasInView(
  ref: React.RefObject<HTMLElement | null>,
  rootMargin = "180px"
): boolean {
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setInView(entry.isIntersecting);
        }
      },
      { rootMargin, threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, rootMargin]);

  return inView;
}

/**
 * 100% Procedural Gallery Daylight / Titanium Dark Studio IBL.
 * Uses pure Lightformer softboxes so MeshPhysicalMaterial transmission and brushed
 * titanium surfaces receive crisp architectural reflections with zero external assets.
 */
function ProceduralGalleryEnvironment({ isDark }: { isDark: boolean }) {
  return (
    <Environment
      resolution={256}
      frames={1}
      environmentIntensity={isDark ? 0.88 : 1.05}
    >
      {/* Overhead Apple/IKEA Gallery Daylight Skylight Diffuser */}
      <Lightformer
        form="rect"
        intensity={isDark ? 1.7 : 2.8}
        color={isDark ? "#f5f5f7" : "#ffffff"}
        scale={[12, 7, 1]}
        position={[0, 6.5, 1.5]}
        rotation={[Math.PI / 2, 0, 0]}
      />
      {/* Warm-white Key Softbox Upper-Right */}
      <Lightformer
        form="rect"
        intensity={isDark ? 2.1 : 2.6}
        color={isDark ? "#fef3c7" : "#fffcf5"}
        scale={[6, 6, 1]}
        position={[6.5, 3.8, 5.5]}
        target={[0, 0, 0]}
      />
      {/* Cool Architectural Fill Strip Left */}
      <Lightformer
        form="rect"
        intensity={isDark ? 1.2 : 1.9}
        color={isDark ? "#94a3b8" : "#eef4ff"}
        scale={[5, 7, 1]}
        position={[-6.5, 1.5, 4.0]}
        target={[0, 0, 0]}
      />
      {/* Precision Specular Rim Strip Behind Hardware */}
      <Lightformer
        form="rect"
        intensity={isDark ? 2.4 : 1.5}
        color={isDark ? "#D4AF37" : "#dbeafe"}
        scale={[9, 1.8, 1]}
        position={[-3.5, 3.2, -3.5]}
        target={[0, 0, 0]}
      />
      {/* Subtle Floor Bounce Card */}
      <Lightformer
        form="circle"
        intensity={isDark ? 0.5 : 1.15}
        color={isDark ? "#27272a" : "#f5f5f7"}
        scale={7}
        position={[0, -4.5, 2.5]}
        rotation={[-Math.PI / 2, 0, 0]}
      />
    </Environment>
  );
}

interface StudioLightingRigProps {
  theme: SurfaceTheme;
  enableWallShadows?: boolean;
  showFloorContactShadows?: boolean;
  shadowPosition?: [number, number, number];
  shadowScale?: number;
  shadowFar?: number;
  shadowOpacity?: number;
  shadowFrames?: number;
  keyLightPosition?: [number, number, number];
  shadowCameraExtent?: number;
  accentLightPosition?: [number, number, number];
  accentLightColor?: string;
  accentLightIntensity?: number;
}

/**
 * Unified Gallery Daylight & Titanium Dark Studio Lighting Rig.
 * Projects soft, real-time directional shadows onto the gallery wall at z = -1.5.
 */
export function StudioLightingRig({
  theme,
  enableWallShadows = true,
  showFloorContactShadows = false,
  shadowPosition = [0, -1.65, 0],
  shadowScale = 5.6,
  shadowFar = 3.8,
  shadowOpacity,
  shadowFrames = Infinity,
  keyLightPosition = [3.6, 4.4, 5.8],
  shadowCameraExtent = 4.6,
  accentLightPosition = [1.8, 0.8, 2.4],
  accentLightColor,
  accentLightIntensity,
}: StudioLightingRigProps) {
  const isDark = theme === "dark";
  const resolvedAccentColor =
    accentLightColor ?? (isDark ? "#D4AF37" : "#E11D48");
  const resolvedAccentIntensity =
    accentLightIntensity ?? (isDark ? 0.9 : 0.35);
  const resolvedShadowOpacity = shadowOpacity ?? (isDark ? 0.42 : 0.24);

  return (
    <>
      <ProceduralGalleryEnvironment isDark={isDark} />

      {/* Soft Architectural Ambient & Hemisphere Fill */}
      <ambientLight intensity={isDark ? 0.32 : 0.58} />
      <hemisphereLight
        args={[
          isDark ? "#2c2c32" : "#ffffff",
          isDark ? "#111114" : "#e5e7eb",
          isDark ? 0.42 : 0.65,
        ]}
      />

      {/* 1. Primary Directional Studio Key Light (casts real-time soft shadows onto the z=-1.5 wall) */}
      <directionalLight
        position={keyLightPosition}
        intensity={isDark ? 1.55 : 2.1}
        color={isDark ? "#fef7e0" : "#fffdf9"}
        castShadow={enableWallShadows}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-radius={4.5}
        shadow-bias={-0.0005}
        shadow-normalBias={0.025}
        shadow-camera-near={0.5}
        shadow-camera-far={16}
        shadow-camera-left={-shadowCameraExtent}
        shadow-camera-right={shadowCameraExtent}
        shadow-camera-top={shadowCameraExtent}
        shadow-camera-bottom={-shadowCameraExtent}
      />

      {/* 2. Cool Studio Softbox Fill Light */}
      <directionalLight
        position={[-4.2, 1.8, 4.2]}
        intensity={isDark ? 0.48 : 0.72}
        color={isDark ? "#94a3b8" : "#f1f5f9"}
      />

      {/* 3. Sculptural Rim Light separating hardware edges from the wall */}
      <directionalLight
        position={[-3.2, 2.8, -0.8]}
        intensity={isDark ? 1.25 : 0.85}
        color={isDark ? "#D4AF37" : "#dbeafe"}
      />

      {/* Subtle Local Hardware Accent Bounce */}
      <pointLight
        position={accentLightPosition}
        intensity={resolvedAccentIntensity}
        color={resolvedAccentColor}
        distance={7.0}
        decay={2}
      />

      {showFloorContactShadows && (
        <ContactShadows
          position={shadowPosition}
          opacity={resolvedShadowOpacity}
          scale={shadowScale}
          blur={2.4}
          far={shadowFar}
          resolution={256}
          frames={shadowFrames}
          color={isDark ? "#000000" : "#111315"}
        />
      )}
    </>
  );
}
