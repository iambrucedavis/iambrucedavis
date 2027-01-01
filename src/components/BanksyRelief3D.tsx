"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import type { SurfaceTheme } from "@/data/portfolio";

export interface BanksyRelief3DProps {
  textureUrl: string;
  accentColor: string;
  theme: SurfaceTheme;
  size?: number;
  uvZoom?: number; // < 1 zooms into artwork, cropping outer white margin
  selected?: boolean;
  dimmed?: boolean;
  reducedMotion?: boolean;
}

/* ============================================================================
   GLSL SHADER A: Volumetric 3D Extruded Banksy Stencil Body
   - Discards pure white background (true die-cut silhouette, zero flat board!)
   - Renders 10 stacked depth slices with metallic-obsidian bevel shading
   - Front face maps dark spray-paint ink to luminous chalk-ivory in Dark Mode
     and rich carbon ink in Light Mode while preserving every aerosol speckle
   ============================================================================ */
const RELIEF_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  void main() {
    vUv = uv;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RELIEF_BODY_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying vec3 vNormalView;

  uniform sampler2D uMap;
  uniform float uUvZoom;
  uniform float uLayerT;    // 0.0 = back slice, 1.0 = front face
  uniform float uIsFront;   // 1.0 on front face, 0.0 on extruded depth slices
  uniform float uDark;      // 1.0 dark mode, 0.0 light mode
  uniform float uSelected;  // 1.0 active
  uniform float uDimmed;    // 1.0 blocked/dimmed
  uniform vec3 uAccent;

  void main() {
    vec2 uv = (vUv - 0.5) * uUvZoom + 0.5;
    if (uv.x < 0.01 || uv.x > 0.99 || uv.y < 0.01 || uv.y > 0.99) discard;

    vec3 tex = texture2D(uMap, uv).rgb;
    float maxC = max(tex.r, max(tex.g, tex.b));
    float minC = min(tex.r, min(tex.g, tex.b));
    float sat = maxC - minC;
    float lum = dot(tex, vec3(0.299, 0.587, 0.114));

    // Distance from pure white paper background
    float inkMask = clamp((0.94 - lum) * 2.4 + sat * 1.4, 0.0, 1.0);
    if (inkMask < 0.18) discard;

    // Soft smooth alpha edge so aerosol overspray dots survive crisply
    float alpha = smoothstep(0.16, 0.52, inkMask);

    // Detect spot-color accent pixels (crimson / ochre gold / slate blue / emerald)
    float isColor = smoothstep(0.09, 0.22, sat);

    // Front face color treatment:
    // Dark mode: invert black stencil ink -> warm gallery chalk-ivory (#F4F0E8), keep spot color vibrant
    // Light mode: keep stark black printmaking ink + vibrant spot color
    vec3 chalkInk = mix(vec3(0.84, 0.85, 0.88), vec3(0.97, 0.95, 0.91), smoothstep(0.4, 0.9, inkMask));
    vec3 carbonInk = mix(vec3(0.22, 0.24, 0.28), vec3(0.06, 0.07, 0.09), smoothstep(0.3, 0.85, inkMask));
    vec3 monoFace = mix(carbonInk, chalkInk, uDark);

    // Boost spot-color vibrancy clearly (especially darker emerald greens on dark ground)
    vec3 colorFace = mix(tex * 1.08, mix(tex * 1.25, uAccent * 1.15, 0.38), uDark);
    vec3 frontCol = mix(monoFace, colorFace, isColor);

    // Directional studio lighting response across curved/tilted planes
    float ndotl = clamp(dot(normalize(vNormalView), normalize(vec3(0.25, 0.45, 0.86))), 0.45, 1.12);
    frontCol *= mix(0.92, 1.08, ndotl);

    // Extruded sidewall slice shading (gives rich 3D sculpted depth!)
    vec3 sideDark = mix(vec3(0.06, 0.08, 0.12), mix(vec3(0.28, 0.32, 0.40), uAccent * 0.85, isColor * 0.8 + uSelected * 0.35), uLayerT);
    vec3 sideLight = mix(vec3(0.20, 0.22, 0.26), mix(vec3(0.48, 0.50, 0.56), uAccent * 0.9, isColor * 0.85), uLayerT);
    vec3 sideCol = mix(sideLight, sideDark, uDark);

    vec3 outCol = mix(sideCol, frontCol, uIsFront);

    // Subtle rim accent shimmer when selected
    if (uIsFront > 0.5 && uSelected > 0.5) {
      outCol += uAccent * (0.06 + isColor * 0.12);
    }

    // Dim cleanly when blocked in containment mode
    if (uDimmed > 0.5) {
      float g = dot(outCol, vec3(0.3, 0.59, 0.11));
      outCol = mix(vec3(g), outCol, 0.22) * 0.48;
    }

    gl_FragColor = vec4(outCol, alpha);
  }
`;

/* ============================================================================
   GLSL SHADER B: Chroma-Separated 3D Pop-Out Spot-Color Relief
   - Isolates ONLY the colored focal object (red trap button, gold giant key,
     blue paper airplanes, emerald sparks/handles, red vault wheel, gold seal,
     emerald Starbucks lanyard) and physically floats it in front of the
     stencil body on a higher Z-plane for unmistakable 3D parallax!
   ============================================================================ */
const SPOT_POPOUT_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  uniform sampler2D uMap;
  uniform float uUvZoom;
  uniform float uLayerT;
  uniform float uSelected;
  uniform float uDimmed;
  uniform float uTime;
  uniform vec3 uAccent;

  void main() {
    vec2 uv = (vUv - 0.5) * uUvZoom + 0.5;
    if (uv.x < 0.01 || uv.x > 0.99 || uv.y < 0.01 || uv.y > 0.99) discard;

    vec3 tex = texture2D(uMap, uv).rgb;
    float maxC = max(tex.r, max(tex.g, tex.b));
    float minC = min(tex.r, min(tex.g, tex.b));
    float sat = maxC - minC;

    // Chroma-key ONLY saturated spot-color pixels (including rich emerald greens)
    if (sat < 0.11) discard;

    float alpha = smoothstep(0.11, 0.26, sat);
    float pulse = 0.95 + sin(uTime * 2.6) * 0.07 * uSelected;

    vec3 sideCol = mix(tex * 0.5, uAccent * 0.95, uLayerT);
    vec3 frontCol = mix(tex * 1.25, uAccent * 1.18, 0.42) * pulse;
    vec3 outCol = mix(sideCol, frontCol, step(0.85, uLayerT));

    if (uDimmed > 0.5) {
      outCol *= 0.25;
      alpha *= 0.35;
    }

    gl_FragColor = vec4(outCol, alpha);
  }
`;

/* ============================================================================
   GLSL SHADER C: Soft 3D Die-Cut Drop Shadow Plane behind the Sculpture
   ============================================================================ */
const SHADOW_CUTOUT_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uMap;
  uniform float uUvZoom;
  uniform float uDark;
  uniform vec3 uAccent;

  void main() {
    vec2 uv = (vUv - 0.5) * uUvZoom + 0.5;
    if (uv.x < 0.01 || uv.x > 0.99 || uv.y < 0.01 || uv.y > 0.99) discard;
    vec3 tex = texture2D(uMap, uv).rgb;
    float lum = dot(tex, vec3(0.299, 0.587, 0.114));
    float mask = smoothstep(0.92, 0.55, lum);
    if (mask < 0.08) discard;
    vec3 col = mix(vec3(0.05, 0.07, 0.12), uAccent * 0.55, uDark * 0.45);
    gl_FragColor = vec4(col, mask * mix(0.22, 0.32, uDark));
  }
`;

const BODY_SLICE_COUNT = 10;
const SPOT_SLICE_COUNT = 4;

/**
 * Die-cut, volumetrically extruded 3D Banksy stencil sculpture with a
 * chroma-separated foreground 3D spot-color relief layer and cast silhouette shadow.
 * Zero flat square board!
 */
export function BanksyRelief3D({
  textureUrl,
  accentColor,
  theme,
  size = 2.15,
  uvZoom = 0.76,
  selected = false,
  dimmed = false,
  reducedMotion = false,
}: BanksyRelief3DProps) {
  const rawTexture = useTexture(textureUrl);
  const spotGroupRef = useRef<THREE.Group>(null);
  const isDark = theme === "dark";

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

  const accentVec = useMemo(() => new THREE.Color(accentColor), [accentColor]);

  // Store Three.js ShaderMaterial instances via callback refs (React 19 strict-safe)
  const bodyMatRefs = useRef<(THREE.ShaderMaterial | null)[]>([]);
  const spotMatRefs = useRef<(THREE.ShaderMaterial | null)[]>([]);
  const shadowMatRef = useRef<THREE.ShaderMaterial | null>(null);

  const bodyUniformList = useMemo(
    () =>
      Array.from({ length: BODY_SLICE_COUNT }, (_, i) => ({
        uMap: { value: texture },
        uUvZoom: { value: uvZoom },
        uLayerT: { value: i / (BODY_SLICE_COUNT - 1) },
        uIsFront: { value: i === BODY_SLICE_COUNT - 1 ? 1.0 : 0.0 },
        uDark: { value: isDark ? 1 : 0 },
        uSelected: { value: selected ? 1 : 0 },
        uDimmed: { value: dimmed ? 1 : 0 },
        uAccent: { value: accentVec },
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [texture, uvZoom, accentVec]
  );

  const spotUniformList = useMemo(
    () =>
      Array.from({ length: SPOT_SLICE_COUNT }, (_, i) => ({
        uMap: { value: texture },
        uUvZoom: { value: uvZoom },
        uLayerT: { value: i / (SPOT_SLICE_COUNT - 1) },
        uSelected: { value: selected ? 1 : 0 },
        uDimmed: { value: dimmed ? 1 : 0 },
        uTime: { value: 0 },
        uAccent: { value: accentVec },
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [texture, uvZoom, accentVec]
  );

  const shadowUniforms = useMemo(
    () => ({
      uMap: { value: texture },
      uUvZoom: { value: uvZoom },
      uDark: { value: isDark ? 1 : 0 },
      uAccent: { value: accentVec },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [texture, uvZoom, accentVec]
  );

  // Smoothly update live shader uniforms via refs inside useFrame
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const selTarget = selected ? 1 : 0;
    const dimTarget = dimmed ? 1 : 0;
    const darkVal = isDark ? 1 : 0;
    const elapsed = reducedMotion ? 0 : state.clock.elapsedTime;

    for (const m of bodyMatRefs.current) {
      if (!m) continue;
      m.uniforms.uDark.value = darkVal;
      m.uniforms.uSelected.value = THREE.MathUtils.lerp(
        m.uniforms.uSelected.value,
        selTarget,
        1 - Math.exp(-8 * dt)
      );
      m.uniforms.uDimmed.value = THREE.MathUtils.lerp(
        m.uniforms.uDimmed.value,
        dimTarget,
        1 - Math.exp(-8 * dt)
      );
    }

    for (const m of spotMatRefs.current) {
      if (!m) continue;
      m.uniforms.uSelected.value = THREE.MathUtils.lerp(
        m.uniforms.uSelected.value,
        selTarget,
        1 - Math.exp(-8 * dt)
      );
      m.uniforms.uDimmed.value = THREE.MathUtils.lerp(
        m.uniforms.uDimmed.value,
        dimTarget,
        1 - Math.exp(-8 * dt)
      );
      m.uniforms.uTime.value = elapsed;
    }

    if (shadowMatRef.current) {
      shadowMatRef.current.uniforms.uDark.value = darkVal;
    }

    // Physically pop the chroma-separated colored focal object further forward in Z when selected!
    if (spotGroupRef.current) {
      const targetSpotZ = selected ? 0.24 : 0.14;
      const bobY = reducedMotion
        ? 0
        : Math.sin(elapsed * 2.2) * (selected ? 0.028 : 0.012);
      spotGroupRef.current.position.z = THREE.MathUtils.lerp(
        spotGroupRef.current.position.z,
        targetSpotZ,
        1 - Math.exp(-7 * dt)
      );
      spotGroupRef.current.position.y = bobY;
    }
  });

  const bodyThickness = 0.18;

  return (
    <group>
      {/* Back Silhouette Depth Shadow Plane */}
      <mesh position={[0.06, -0.05, -0.24]}>
        <planeGeometry args={[size * 1.03, size * 1.03]} />
        <shaderMaterial
          ref={shadowMatRef}
          vertexShader={RELIEF_VERT}
          fragmentShader={SHADOW_CUTOUT_FRAG}
          uniforms={shadowUniforms}
          transparent
          depthWrite={false}
        />
      </mesh>

      {/* 10-Slice Volumetrically Extruded 3D Stencil Body */}
      {bodyUniformList.map((uniforms, i) => {
        const z =
          -bodyThickness / 2 + (i / (BODY_SLICE_COUNT - 1)) * bodyThickness;
        return (
          <mesh key={`body-${i}`} position={[0, 0, z]}>
            <planeGeometry args={[size, size]} />
            <shaderMaterial
              ref={(el) => {
                bodyMatRefs.current[i] = el;
              }}
              vertexShader={RELIEF_VERT}
              fragmentShader={RELIEF_BODY_FRAG}
              uniforms={uniforms}
              transparent
              side={THREE.DoubleSide}
              depthWrite={i === BODY_SLICE_COUNT - 1}
            />
          </mesh>
        );
      })}

      {/* 4-Slice Chroma-Separated Floating 3D Spot-Color Pop-Out Layer */}
      <group ref={spotGroupRef} position={[0, 0, 0.14]}>
        {spotUniformList.map((uniforms, i) => {
          const z = (i / (SPOT_SLICE_COUNT - 1)) * 0.065;
          return (
            <mesh key={`spot-${i}`} position={[0, 0, z]}>
              <planeGeometry args={[size, size]} />
              <shaderMaterial
                ref={(el) => {
                  spotMatRefs.current[i] = el;
                }}
                vertexShader={RELIEF_VERT}
                fragmentShader={SPOT_POPOUT_FRAG}
                uniforms={uniforms}
                transparent
                side={THREE.DoubleSide}
                depthWrite={i === SPOT_SLICE_COUNT - 1}
              />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}
