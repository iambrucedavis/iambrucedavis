"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import type { SurfaceTheme } from "@/data/portfolio";

export const GALLERY_WALL_Z = -1.5;
export const GALLERY_DECAL_Z = -1.486;

export const GALLERY_COLORS = {
  wallLight: "#F5F5F7",
  wallDark: "#1C1C1E",
  stencilBlack: "#111111",
  warmGold: "#D4AF37",
  crimsonLight: "#E11D48",
  crimsonDark: "#EF4444",
  titaniumLight: "#D1D5DB",
  titaniumDark: "#8E929B",
  matteWhite: "#F5F5F7",
  anodizedBlack: "#18181B",
} as const;

/**
 * Generates an in-memory procedural micro-plaster bump map on an offscreen canvas.
 * Zero external raster assets; deterministic subtle architectural drywall/plaster grain.
 */
function createMicroPlasterBumpTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;

  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const img = ctx.createImageData(size, size);
  const data = img.data;

  // Deterministic LCG PRNG for crisp, repeatable mineral plaster micro-grain
  let seed = 133742;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      // Combine fine mineral grain + subtle horizontal plaster trowel wave
      const grain = (rand() - 0.5) * 34;
      const wave =
        Math.sin((x / size) * Math.PI * 6 + Math.sin((y / size) * Math.PI * 4)) *
          8 +
        Math.cos((y / size) * Math.PI * 8) * 5;
      const v = Math.max(0, Math.min(255, Math.round(128 + grain + wave)));
      data[idx] = v;
      data[idx + 1] = v;
      data[idx + 2] = v;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(5, 3.5);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Matte Gallery Daylight Wall Plane (#F5F5F7 Light / #1C1C1E Titanium Dark)
 * mounted at z = -1.5 with procedural micro-plaster bump mapping and soft shadow reception.
 */
export function GalleryWallPlane({
  theme,
  width = 16,
  height = 10,
  z = GALLERY_WALL_Z,
}: {
  theme: SurfaceTheme;
  width?: number;
  height?: number;
  z?: number;
}) {
  const isDark = theme === "dark";
  const bumpMap = useMemo(() => createMicroPlasterBumpTexture(), []);

  useEffect(() => {
    return () => {
      bumpMap?.dispose();
    };
  }, [bumpMap]);

  return (
    <group position={[0, 0, z]}>
      <mesh receiveShadow>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial
          color={isDark ? GALLERY_COLORS.wallDark : GALLERY_COLORS.wallLight}
          roughness={0.93}
          metalness={0.02}
          bumpMap={bumpMap ?? undefined}
          bumpScale={isDark ? 0.018 : 0.014}
        />
      </mesh>
    </group>
  );
}

/**
 * Helper to create a crisp 2D architectural rectangle bar shape for ShapeGeometry decals.
 */
function rectShape(x: number, y: number, w: number, h: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(x, y);
  s.lineTo(x + w, y);
  s.lineTo(x + w, y + h);
  s.lineTo(x, y + h);
  s.closePath();
  return s;
}

/**
 * Ultra-minimal architectural stencil registration marks (pure matte black #111111,
 * crisp 2D ShapeGeometry, zero splatter or paint drips).
 */
export function GalleryRegistrationMarks({
  width = 4.6,
  height = 2.8,
  z = GALLERY_DECAL_Z,
  opacity = 0.88,
}: {
  width?: number;
  height?: number;
  z?: number;
  opacity?: number;
}) {
  const geometries = useMemo(() => {
    const hw = width / 2;
    const hh = height / 2;
    const arm = 0.22;
    const thick = 0.022;

    const shapes: THREE.Shape[] = [
      // Top-left L mark
      rectShape(-hw, hh - thick, arm, thick),
      rectShape(-hw, hh - arm, thick, arm),
      // Top-right L mark
      rectShape(hw - arm, hh - thick, arm, thick),
      rectShape(hw - thick, hh - arm, thick, arm),
      // Bottom-left L mark
      rectShape(-hw, -hh, arm, thick),
      rectShape(-hw, -hh, thick, arm),
      // Bottom-right L mark
      rectShape(hw - arm, -hh, arm, thick),
      rectShape(hw - thick, -hh, thick, arm),
      // Center-top & center-bottom hairline datum ticks
      rectShape(-0.01, hh - 0.12, 0.02, 0.12),
      rectShape(-0.01, -hh, 0.02, 0.12),
      // Fine left/right crosshair ticks
      rectShape(-hw, -0.01, 0.11, 0.02),
      rectShape(hw - 0.11, -0.01, 0.11, 0.02),
    ];

    return shapes.map((s) => new THREE.ShapeGeometry(s));
  }, [width, height]);

  useEffect(() => {
    return () => {
      geometries.forEach((g) => g.dispose());
    };
  }, [geometries]);

  return (
    <group position={[0, 0, z]}>
      {geometries.map((geo, i) => (
        <mesh key={i} geometry={geo} receiveShadow>
          <meshStandardMaterial
            color={GALLERY_COLORS.stencilBlack}
            roughness={0.96}
            metalness={0}
            transparent={opacity < 1}
            opacity={opacity}
            polygonOffset
            polygonOffsetFactor={-1}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Clean architectural stencil keyhole & precision frame wall decal for GLASSBOX.
 * Built 100% with Three.js ShapeGeometry in pure matte black (#111111).
 */
export function StencilKeyholeFrame({
  position = [0, 0, GALLERY_DECAL_Z],
  scale = 1,
}: {
  position?: [number, number, number];
  scale?: number;
}) {
  const geometries = useMemo(() => {
    // 1. Crisp outer architectural frame with inner aperture cutout
    const outerW = 2.08;
    const outerH = 2.08;
    const frameThick = 0.045;
    const frameShape = new THREE.Shape();
    frameShape.moveTo(-outerW / 2, -outerH / 2);
    frameShape.lineTo(outerW / 2, -outerH / 2);
    frameShape.lineTo(outerW / 2, outerH / 2);
    frameShape.lineTo(-outerW / 2, outerH / 2);
    frameShape.closePath();

    const frameHole = new THREE.Path();
    const iw = outerW / 2 - frameThick;
    const ih = outerH / 2 - frameThick;
    frameHole.moveTo(-iw, -ih);
    frameHole.lineTo(iw, -ih);
    frameHole.lineTo(iw, ih);
    frameHole.lineTo(-iw, ih);
    frameHole.closePath();
    frameShape.holes.push(frameHole);

    // 2. Crisp minimalist architectural keyhole silhouette centered behind cube
    const keyholeShape = new THREE.Shape();
    const r = 0.24;
    const cy = 0.16;
    const slotTopY = cy - r * 0.72;
    const slotBotY = -0.52;
    const slotTopW = 0.11;
    const slotBotW = 0.21;

    // Trace circular keyhole crown + tapered stem seamlessly
    const startAngle = Math.asin(-0.72); // right junction
    const endAngle = Math.PI - startAngle; // left junction
    keyholeShape.absarc(0, cy, r, startAngle, endAngle, false);
    keyholeShape.lineTo(-slotTopW, slotTopY);
    keyholeShape.lineTo(-slotBotW, slotBotY);
    keyholeShape.lineTo(slotBotW, slotBotY);
    keyholeShape.lineTo(slotTopW, slotTopY);
    keyholeShape.closePath();

    // 3. Precision horizontal registration bracket bars flanking the frame
    const leftDash = rectShape(-1.38, -0.015, 0.22, 0.03);
    const rightDash = rectShape(1.16, -0.015, 0.22, 0.03);

    return [
      new THREE.ShapeGeometry(frameShape, 12),
      new THREE.ShapeGeometry(keyholeShape, 32),
      new THREE.ShapeGeometry(leftDash),
      new THREE.ShapeGeometry(rightDash),
    ];
  }, []);

  useEffect(() => {
    return () => {
      geometries.forEach((g) => g.dispose());
    };
  }, [geometries]);

  return (
    <group position={position} scale={scale}>
      {geometries.map((geo, i) => (
        <mesh key={i} geometry={geo} receiveShadow>
          <meshStandardMaterial
            color={GALLERY_COLORS.stencilBlack}
            roughness={0.96}
            metalness={0}
            polygonOffset
            polygonOffsetFactor={-1}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Razor-sharp stylized silhouette spy profile (architectural fedora + trench collar)
 * for SHADOWVET wall decal. 100% procedural ShapeGeometry in pure matte black (#111111).
 */
export function StencilSpyProfile({
  position = [0, -0.08, GALLERY_DECAL_Z],
  scale = 1,
}: {
  position?: [number, number, number];
  scale?: number;
}) {
  const geometries = useMemo(() => {
    // 1. Stylized espionage silhouette (fedora + crisp profile + upturned trench collar)
    const spy = new THREE.Shape();
    // Base left shoulder
    spy.moveTo(-0.98, -1.08);
    // Left shoulder rise to upturned trench collar
    spy.lineTo(-0.84, -0.44);
    spy.lineTo(-0.46, -0.26);
    spy.lineTo(-0.56, 0.14); // rear collar peak
    spy.lineTo(-0.34, 0.16);
    // Back of head rising into fedora crown
    spy.quadraticCurveTo(-0.42, 0.44, -0.34, 0.62);
    // Rear fedora brim
    spy.lineTo(-0.62, 0.56);
    spy.quadraticCurveTo(-0.66, 0.64, -0.44, 0.71);
    // Fedora crown (sharp angled crease)
    spy.lineTo(-0.34, 1.06);
    spy.quadraticCurveTo(-0.08, 1.15, 0.16, 1.04);
    spy.lineTo(0.28, 1.07);
    spy.lineTo(0.38, 0.76);
    // Forward angled fedora brim casting shadow over brow
    spy.lineTo(0.84, 0.68);
    spy.quadraticCurveTo(0.86, 0.6, 0.42, 0.58);
    // Crisp architectural profile: brow -> nose bridge -> nose tip -> lip -> chin
    spy.lineTo(0.38, 0.46);
    spy.lineTo(0.5, 0.28); // sharp nose
    spy.lineTo(0.39, 0.24);
    spy.lineTo(0.42, 0.16); // upper lip
    spy.lineTo(0.37, 0.11);
    spy.lineTo(0.41, 0.01); // chin
    spy.lineTo(0.26, -0.04);
    // Front upturned trench lapel & sharp geometric lapel slit
    spy.lineTo(0.48, 0.04);
    spy.lineTo(0.62, -0.28);
    spy.lineTo(0.88, -0.46);
    spy.lineTo(1.02, -1.08);
    spy.closePath();

    // 2. Clean geometric hatband cutout notch (subtle architectural stencil detail)
    const hatbandCutout = new THREE.Path();
    hatbandCutout.moveTo(-0.33, 0.74);
    hatbandCutout.lineTo(0.36, 0.77);
    hatbandCutout.lineTo(0.35, 0.82);
    hatbandCutout.lineTo(-0.32, 0.79);
    hatbandCutout.closePath();
    spy.holes.push(hatbandCutout);

    // 3. Minimalist horizontal registration datum ticks framing the silhouette
    const leftTick = rectShape(-1.34, 0.62, 0.24, 0.025);
    const rightTick = rectShape(1.1, 0.62, 0.24, 0.025);
    const baseRule = rectShape(-1.18, -1.16, 2.36, 0.026);

    return [
      new THREE.ShapeGeometry(spy, 24),
      new THREE.ShapeGeometry(leftTick),
      new THREE.ShapeGeometry(rightTick),
      new THREE.ShapeGeometry(baseRule),
    ];
  }, []);

  useEffect(() => {
    return () => {
      geometries.forEach((g) => g.dispose());
    };
  }, [geometries]);

  return (
    <group position={position} scale={scale}>
      {geometries.map((geo, i) => (
        <mesh key={i} geometry={geo} receiveShadow>
          <meshStandardMaterial
            color={GALLERY_COLORS.stencilBlack}
            roughness={0.96}
            metalness={0}
            polygonOffset
            polygonOffsetFactor={-1}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Minimal architectural chevron & timeline datum marks for PULSE wall decal.
 * Pure matte black (#111111) ShapeGeometry.
 */
export function StencilPulseMarks({
  position = [0, 0, GALLERY_DECAL_Z],
  scale = 1,
}: {
  position?: [number, number, number];
  scale?: number;
}) {
  const geometries = useMemo(() => {
    const shapes: THREE.Shape[] = [];

    // Two clean right-pointing architectural chevrons
    [-0.95, -0.58].forEach((ox) => {
      const ch = new THREE.Shape();
      ch.moveTo(ox, 0.32);
      ch.lineTo(ox + 0.07, 0.32);
      ch.lineTo(ox + 0.28, 0);
      ch.lineTo(ox + 0.07, -0.32);
      ch.lineTo(ox, -0.32);
      ch.lineTo(ox + 0.21, 0);
      ch.closePath();
      shapes.push(ch);
    });

    // Horizontal datum axis + vertical time-tick notches
    shapes.push(rectShape(-1.35, -0.78, 2.7, 0.024));
    [-1.2, -0.4, 0.4, 1.2].forEach((tx) => {
      shapes.push(rectShape(tx - 0.012, -0.86, 0.024, 0.16));
    });

    return shapes.map((s) => new THREE.ShapeGeometry(s));
  }, []);

  useEffect(() => {
    return () => {
      geometries.forEach((g) => g.dispose());
    };
  }, [geometries]);

  return (
    <group position={position} scale={scale}>
      {geometries.map((geo, i) => (
        <mesh key={i} geometry={geo} receiveShadow>
          <meshStandardMaterial
            color={GALLERY_COLORS.stencilBlack}
            roughness={0.96}
            metalness={0}
            polygonOffset
            polygonOffsetFactor={-1}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Smooth mouse-driven camera parallax controller.
 * Gently shifts camera X/Y so foreground 3D security hardware casts live parallax
 * shadows across the matte gallery wall behind it.
 */
export function GalleryParallaxCamera({
  pointerRef,
  basePosition = [0, 0.08, 4.9],
  lookAt = [0, 0, -0.25],
  intensityX = 0.48,
  intensityY = 0.28,
}: {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  basePosition?: [number, number, number];
  lookAt?: [number, number, number];
  intensityX?: number;
  intensityY?: number;
}) {
  const targetVec = useRef(new THREE.Vector3(lookAt[0], lookAt[1], lookAt[2]));

  useEffect(() => {
    targetVec.current.set(lookAt[0], lookAt[1], lookAt[2]);
  }, [lookAt]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const px = pointerRef.current.x;
    const py = pointerRef.current.y;
    const cam = state.camera;

    const targetX = basePosition[0] + px * intensityX;
    const targetY = basePosition[1] - py * intensityY;

    cam.position.x = THREE.MathUtils.lerp(cam.position.x, targetX, delta * 3.8);
    cam.position.y = THREE.MathUtils.lerp(cam.position.y, targetY, delta * 3.8);
    cam.position.z = THREE.MathUtils.lerp(
      cam.position.z,
      basePosition[2],
      delta * 3.8
    );
    cam.lookAt(targetVec.current);
  });

  return null;
}

export type BadgeAccent = "neutral" | "crimson" | "gold" | "cobalt";

interface GalleryHtmlBadgeProps {
  position: [number, number, number];
  theme: SurfaceTheme;
  label: string;
  sublabel?: string;
  accent?: BadgeAccent;
  compact?: boolean;
  leaderLine?: "left" | "right" | "down" | "none";
  anchor?: "center" | "left" | "right";
  opacity?: number;
  zIndexRange?: [number, number];
}

/**
 * Crisp @react-three/drei <Html> telemetry badge rendered in Inter & JetBrains Mono.
 * Never bakes text into 3D textures; adapts automatically to Gallery Daylight / Titanium Dark.
 */
export function GalleryHtmlBadge({
  position,
  theme,
  label,
  sublabel,
  accent = "neutral",
  compact = false,
  leaderLine = "none",
  anchor = "center",
  opacity = 1,
  zIndexRange = [15, 0],
}: GalleryHtmlBadgeProps) {
  const isDark = theme === "dark";

  const dotColor =
    accent === "crimson"
      ? isDark
        ? "#EF4444"
        : "#E11D48"
      : accent === "gold"
        ? "#D4AF37"
        : accent === "cobalt"
          ? "#2563EB"
          : isDark
            ? "#F5F5F7"
            : "#111111";

  const borderColor =
    accent === "crimson"
      ? isDark
        ? "rgba(239,68,68,0.45)"
        : "rgba(225,29,72,0.38)"
      : accent === "gold"
        ? "rgba(212,175,55,0.55)"
        : isDark
          ? "rgba(255,255,255,0.14)"
          : "rgba(17,17,17,0.12)";

  const bg = isDark
    ? "rgba(24, 24, 27, 0.86)"
    : "rgba(255, 255, 255, 0.90)";

  const primaryColor = isDark ? "#F5F5F7" : "#111111";
  const secondaryColor =
    accent === "crimson"
      ? isDark
        ? "#FCA5A5"
        : "#BE123C"
      : accent === "gold"
        ? isDark
          ? "#F3D36B"
          : "#92700C"
        : isDark
          ? "#A1A1AA"
          : "#52525B";

  const anchorShift =
    anchor === "left"
      ? "translateX(50%)"
      : anchor === "right"
        ? "translateX(-50%)"
        : undefined;

  return (
    <Html
      position={position}
      center
      zIndexRange={zIndexRange}
      style={{
        pointerEvents: "none",
        opacity,
        transition: "opacity 220ms ease",
      }}
    >
      <div
        style={anchorShift ? { transform: anchorShift } : undefined}
        className="gallery-html-badge relative flex items-center"
      >
        {leaderLine === "left" && (
          <svg
            width="24"
            height="12"
            viewBox="0 0 24 12"
            className="shrink-0 -mr-px overflow-visible"
            aria-hidden="true"
          >
            <circle cx="2" cy="6" r="2" fill={dotColor} />
            <line
              x1="4"
              y1="6"
              x2="24"
              y2="6"
              stroke={dotColor}
              strokeWidth="1"
              strokeOpacity="0.85"
            />
          </svg>
        )}

        <div
          style={{
            backgroundColor: bg,
            borderColor,
            boxShadow: isDark
              ? "0 8px 20px -6px rgba(0,0,0,0.65)"
              : "0 8px 20px -8px rgba(17,17,17,0.16)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
          }}
          className={`border rounded-[2px] ${
            compact ? "px-2 py-1" : "px-2.5 py-1.5"
          }`}
        >
          <div className="flex items-center gap-1.5">
            <span
              style={{ backgroundColor: dotColor }}
              className="h-1.5 w-1.5 rounded-full shrink-0"
              aria-hidden="true"
            />
            <span
              style={{ color: primaryColor }}
              className={`gallery-html-mono font-semibold uppercase tracking-[0.09em] ${
                compact ? "text-[9px] leading-none" : "text-[10px] leading-none"
              }`}
            >
              {label}
            </span>
          </div>
          {sublabel && (
            <div
              style={{ color: secondaryColor }}
              className={`mt-0.5 pl-3 font-medium tracking-[-0.01em] ${
                compact
                  ? "text-[9.5px] leading-tight"
                  : "text-[10.5px] leading-tight"
              }`}
            >
              {sublabel}
            </div>
          )}
        </div>

        {leaderLine === "right" && (
          <svg
            width="24"
            height="12"
            viewBox="0 0 24 12"
            className="shrink-0 -ml-px overflow-visible"
            aria-hidden="true"
          >
            <line
              x1="0"
              y1="6"
              x2="20"
              y2="6"
              stroke={dotColor}
              strokeWidth="1"
              strokeOpacity="0.85"
            />
            <circle cx="22" cy="6" r="2" fill={dotColor} />
          </svg>
        )}

        {leaderLine === "down" && (
          <svg
            width="12"
            height="18"
            viewBox="0 0 12 18"
            className="absolute left-1/2 -bottom-[18px] -translate-x-1/2 overflow-visible"
            aria-hidden="true"
          >
            <line
              x1="6"
              y1="0"
              x2="6"
              y2="14"
              stroke={dotColor}
              strokeWidth="1"
              strokeOpacity="0.85"
            />
            <circle cx="6" cy="16" r="2" fill={dotColor} />
          </svg>
        )}
      </div>
    </Html>
  );
}
