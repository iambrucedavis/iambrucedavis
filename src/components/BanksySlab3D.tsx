"use client";

import React, { useEffect, useMemo } from "react";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { PBR_PRESETS } from "./StudioLightingRig";

export interface BanksySlab3DProps {
  textureUrl: string;
  accentColor: string;
  size?: number;
  selected?: boolean;
  dimmed?: boolean;
  tapeTilt?: number;
  showPictureLight?: boolean;
  showSidePins?: boolean;
}

/**
 * Physical 3D Gallery Shadow-Box Slab displaying a Banksy spray-stencil print
 * on warm cotton-rag archival paper with an extruded anodized frame,
 * physical 3D gaffer tape strip, metallic edge pins, and optional gallery lamp.
 */
export function BanksySlab3D({
  textureUrl,
  accentColor,
  size = 1.56,
  selected = false,
  dimmed = false,
  tapeTilt = -0.06,
  showPictureLight = false,
  showSidePins = false,
}: BanksySlab3DProps) {
  const rawTexture = useTexture(textureUrl);

  const texture = useMemo(() => {
    const cloned = rawTexture.clone();
    cloned.colorSpace = THREE.SRGBColorSpace;
    cloned.anisotropy = 16;
    cloned.minFilter = THREE.LinearMipmapLinearFilter;
    cloned.magFilter = THREE.LinearFilter;
    cloned.needsUpdate = true;
    return cloned;
  }, [rawTexture]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  const outer = size;
  const paper = size - 0.14;
  const depth = 0.13;

  return (
    <group>
      {/* 1. Extruded Anodized Dark Shadow-Box Chassis */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[outer, outer, depth]} />
        <meshPhysicalMaterial
          color={dimmed ? "#0D1017" : selected ? "#22283A" : "#151924"}
          {...PBR_PRESETS.anodizedBlack}
        />
      </mesh>

      {/* 2. Subtle Offset Backing Proof Sheet Peeking Behind Print */}
      <mesh position={[0.025, -0.02, depth / 2 + 0.008]} rotation={[0, 0, -0.032]}>
        <boxGeometry args={[paper, paper, 0.014]} />
        <meshStandardMaterial
          color={dimmed ? "#6E6A63" : "#D6D0C4"}
          roughness={0.92}
          metalness={0.02}
        />
      </mesh>

      {/* 3. Thick Cotton-Rag Archival Print Plane with Banksy Stencil Texture */}
      <mesh position={[0, 0, depth / 2 + 0.022]} castShadow>
        <boxGeometry args={[paper, paper, 0.018]} />
        <meshStandardMaterial
          map={texture}
          color={dimmed ? "#7A7E87" : "#FAF7F0"}
          roughness={0.86}
          metalness={0.01}
        />
      </mesh>

      {/* 4. Physical 3D Matte Darkroom Gaffer Tape Pinning Top Edge */}
      <mesh
        position={[0, outer / 2 - 0.07, depth / 2 + 0.042]}
        rotation={[0, 0, tapeTilt]}
        castShadow
      >
        <boxGeometry args={[size * 0.28, 0.11, 0.016]} />
        <meshPhysicalMaterial
          color="#262B38"
          roughness={0.72}
          metalness={0.08}
        />
      </mesh>

      {/* 5. Luminous Colored Accent Rim Bar Along Top Edge */}
      <mesh position={[0, outer / 2 + 0.012, 0.01]}>
        <boxGeometry args={[outer, 0.028, depth + 0.01]} />
        <meshStandardMaterial
          color={dimmed ? "#475569" : accentColor}
          emissive={dimmed ? "#1E293B" : accentColor}
          emissiveIntensity={selected ? 1.8 : 0.65}
        />
      </mesh>

      {/* 6. Glowing Accent Bottom Under-Rim */}
      <mesh position={[0, -outer / 2 - 0.01, 0.01]}>
        <boxGeometry args={[outer * 0.85, 0.018, depth]} />
        <meshStandardMaterial
          color={dimmed ? "#334155" : accentColor}
          emissive={dimmed ? "#0F172A" : accentColor}
          emissiveIntensity={selected ? 1.3 : 0.35}
        />
      </mesh>

      {/* 7. Optional Metallic Edge Binding Posts (where 3D Attack Cable Anchors) */}
      {showSidePins && (
        <>
          <mesh
            position={[-outer / 2 - 0.045, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.045, 0.045, 0.09, 14]} />
            <meshPhysicalMaterial
              color={dimmed ? "#475569" : accentColor}
              emissive={dimmed ? "#000000" : accentColor}
              emissiveIntensity={selected ? 1.2 : 0.45}
              {...PBR_PRESETS.brushedMetal}
            />
          </mesh>
          <mesh
            position={[outer / 2 + 0.045, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.045, 0.045, 0.09, 14]} />
            <meshPhysicalMaterial
              color={dimmed ? "#475569" : accentColor}
              emissive={dimmed ? "#000000" : accentColor}
              emissiveIntensity={selected ? 1.2 : 0.45}
              {...PBR_PRESETS.brushedMetal}
            />
          </mesh>
        </>
      )}

      {/* 8. Optional Cantilevered 3D Museum Gallery Picture-Light Bar */}
      {showPictureLight && (
        <group position={[0, outer / 2 + 0.16, 0.14]}>
          {/* Mounting Neck */}
          <mesh position={[0, -0.08, -0.14]} rotation={[Math.PI / 4, 0, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.24, 12]} />
            <meshPhysicalMaterial
              color="#94A3B8"
              {...PBR_PRESETS.brushedTitanium}
            />
          </mesh>
          {/* Lamp Housing */}
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.036, 0.036, size * 0.56, 16]} />
            <meshPhysicalMaterial
              color="#1E2434"
              {...PBR_PRESETS.anodizedBlack}
            />
          </mesh>
          {/* Glowing Light Tube Underneath */}
          <mesh position={[0, -0.024, 0.01]}>
            <boxGeometry args={[size * 0.48, 0.016, 0.02]} />
            <meshStandardMaterial
              color="#FFFBEB"
              emissive={selected ? accentColor : "#FDE68A"}
              emissiveIntensity={selected ? 2.4 : 0.7}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}
