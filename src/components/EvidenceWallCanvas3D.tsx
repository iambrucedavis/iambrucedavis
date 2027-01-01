"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { SurfaceTheme } from "@/data/portfolio";
import { supportsWebGL, useCanvasInView } from "./StudioLightingRig";

export interface EvidenceWallCanvas3DProps {
  theme: SurfaceTheme;
  activeWing: number | null; // 0 = GLASSBOX, 1 = SHADOWVET, 2 = NIGHTWATCH
  pointerRef: React.RefObject<{ x: number; y: number }>;
  scrollProgressRef: React.RefObject<number>;
  reducedMotion: boolean;
}

/* ============================================================================
   GLSL SHADER 01: Volumetric Darkroom / Daylight Gallery Spotlight Wall
   Procedural micro-grain wall + 3 cursor-reactive volumetric light cones
   ============================================================================ */
const SPOTLIGHT_WALL_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SPOTLIGHT_WALL_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uActiveWing; // -1.0 none, 0.0 left, 1.0 center, 2.0 right
  uniform float uDark;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float coneLight(vec2 uv, vec2 origin, vec2 target, float spread, float falloff) {
    vec2 dir = normalize(target - origin);
    vec2 toPt = uv - origin;
    float proj = dot(toPt, dir);
    if (proj <= 0.0) return 0.0;
    vec2 perp = toPt - dir * proj;
    float width = max(0.06, proj * spread);
    float radial = exp(-dot(perp, perp) / (width * width));
    float distAtten = exp(-proj * falloff);
    return radial * distAtten;
  }

  void main() {
    vec2 uv = vUv;

    // Base architectural surface (obsidian darkroom vs warm gallery paper)
    vec3 darkBase = mix(vec3(0.025, 0.030, 0.048), vec3(0.055, 0.068, 0.105), uv.y);
    vec3 lightBase = mix(vec3(0.915, 0.905, 0.885), vec3(0.968, 0.962, 0.945), uv.y);
    vec3 base = mix(lightBase, darkBase, uDark);

    // Subtle procedural plaster / film grain
    float grain = (hash(floor(uv * 540.0)) - 0.5) * mix(0.018, 0.026, uDark);
    base += grain;

    // Subtle architectural coordinate hairlines on wall
    vec2 gridUv = fract(uv * vec2(22.0, 13.0));
    float gx = smoothstep(0.012, 0.0, min(gridUv.x, 1.0 - gridUv.x));
    float gy = smoothstep(0.016, 0.0, min(gridUv.y, 1.0 - gridUv.y));
    float gridLine = max(gx, gy) * mix(0.045, 0.04, uDark);
    base = mix(base, mix(vec3(0.15, 0.17, 0.22), vec3(0.82, 0.88, 1.0), uDark), gridLine);

    // 3 overhead gallery track spotlight origins sweeping subtly with cursor
    vec2 sway = vec2(uPointer.x * 0.055, uPointer.y * 0.025);
    float breath = sin(uTime * 0.7) * 0.012;

    float c0 = coneLight(uv, vec2(0.22, 1.06), vec2(0.22 + sway.x + breath, 0.35 + sway.y), 0.34, 1.45);
    float c1 = coneLight(uv, vec2(0.50, 1.08), vec2(0.50 + sway.x * 1.2, 0.38 + sway.y), 0.38, 1.32);
    float c2 = coneLight(uv, vec2(0.78, 1.06), vec2(0.78 + sway.x - breath, 0.35 + sway.y), 0.34, 1.45);

    // Boost whichever wing the viewer is inspecting
    float b0 = (uActiveWing > -0.5 && uActiveWing < 0.5) ? 1.55 : 0.92;
    float b1 = (uActiveWing > 0.5 && uActiveWing < 1.5) ? 1.55 : 1.15;
    float b2 = (uActiveWing > 1.5) ? 1.55 : 0.92;

    vec3 colGold = vec3(0.96, 0.72, 0.18);
    vec3 colCrimson = vec3(0.88, 0.12, 0.28);
    vec3 colSlate = vec3(0.26, 0.68, 0.98);

    float intensity = mix(0.16, 0.34, uDark);
    vec3 lights =
      colGold * c0 * b0 * intensity +
      colCrimson * c1 * b1 * (intensity * 1.22) +
      colSlate * c2 * b2 * intensity;

    // Soft vignette toward edges in dark mode
    float distCenter = length((uv - vec2(0.5, 0.52)) * vec2(1.15, 1.0));
    float vig = 1.0 - smoothstep(0.45, 1.05, distCenter) * mix(0.08, 0.45, uDark);

    vec3 finalCol = (base + lights) * vig;
    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

/* ============================================================================
   GLSL SHADER 02: Analytic Anti-Aliased OpenGL Perspective Wireframe Floor
   Uses screen-space derivatives (fwidth) + animated radial radar scan pulse
   ============================================================================ */
const OPENGL_FLOOR_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const OPENGL_FLOOR_FRAG = /* glsl */ `
  precision highp float;
  varying vec3 vWorldPos;

  uniform float uTime;
  uniform float uDark;
  uniform float uActiveWing;

  void main() {
    // Analytic screen-space anti-aliased grid via fwidth()
    vec2 coord = vWorldPos.xz * 1.05;
    vec2 grid = abs(fract(coord - 0.5) - 0.5) / fwidth(coord);
    float minorLine = 1.0 - min(min(grid.x, grid.y), 1.0);

    vec2 majorCoord = vWorldPos.xz * 0.2625;
    vec2 majorGrid = abs(fract(majorCoord - 0.5) - 0.5) / fwidth(majorCoord);
    float majorLine = 1.0 - min(min(majorGrid.x, majorGrid.y), 1.0);

    // Glowing X/Z origin axes
    float zAxis = 1.0 - smoothstep(0.0, 0.055, abs(vWorldPos.x));
    float xAxis = 1.0 - smoothstep(0.0, 0.055, abs(vWorldPos.z + 1.5));

    // Radial radar scan pulse expanding from active exhibit column
    float originX = (uActiveWing > -0.5 && uActiveWing < 0.5) ? -3.6 :
                    (uActiveWing > 1.5) ? 3.6 : 0.0;
    float d = length(vWorldPos.xz - vec2(originX, -1.2));
    float ringPos = mod(uTime * 2.1, 14.0);
    float pulse = exp(-pow((d - ringPos) * 1.35, 2.0)) * (1.0 - ringPos / 14.0);

    vec3 gridCol = mix(vec3(0.20, 0.34, 0.52), vec3(0.42, 0.78, 1.0), uDark);
    vec3 pulseCol = (uActiveWing > -0.5 && uActiveWing < 0.5) ? vec3(0.96, 0.72, 0.18) :
                    (uActiveWing > 1.5) ? vec3(0.34, 0.72, 1.0) :
                    vec3(0.96, 0.26, 0.42);

    vec3 col = gridCol * (minorLine * 0.26 + majorLine * 0.52);
    col += vec3(0.96, 0.24, 0.38) * zAxis * 0.55;
    col += vec3(0.96, 0.72, 0.18) * xAxis * 0.35;
    col += pulseCol * pulse * (minorLine * 0.9 + 0.32);

    // Distance fog fade into horizon
    float distFade = exp(-length(vWorldPos.xz * vec2(0.11, 0.15)) * 1.15);
    float alpha = clamp((minorLine * 0.35 + majorLine * 0.55 + zAxis * 0.5 + pulse * 0.45) * distFade * mix(0.55, 0.95, uDark), 0.0, 0.92);

    if (alpha < 0.005) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

function ParallaxScene({
  theme,
  activeWing,
  pointerRef,
  scrollProgressRef,
  reducedMotion,
}: EvidenceWallCanvas3DProps) {
  const isDark = theme === "dark";
  const wallMatRef = useRef<THREE.ShaderMaterial>(null);
  const floorMatRef = useRef<THREE.ShaderMaterial>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const relicLeftRef = useRef<THREE.Mesh>(null);
  const relicCenterRef = useRef<THREE.Mesh>(null);
  const relicRightRef = useRef<THREE.Mesh>(null);

  const wallUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uActiveWing: { value: -1 },
      uDark: { value: isDark ? 1 : 0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const floorUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDark: { value: isDark ? 1 : 0 },
      uActiveWing: { value: -1 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Deterministic 3D spatial depth particles for unmistakable Z-parallax
  const { positions, colors } = useMemo(() => {
    const count = 180;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    let seed = 42019;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    const palette = [
      new THREE.Color("#F5B82E"),
      new THREE.Color("#FF4D6A"),
      new THREE.Color("#56B4FF"),
      new THREE.Color("#E2E8F0"),
    ];

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand() - 0.5) * 18;
      pos[i * 3 + 1] = (rand() - 0.35) * 9;
      pos[i * 3 + 2] = -6.5 + rand() * 8.5; // deep Z-spread for parallax!

      const c = palette[Math.floor(rand() * palette.length)];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return { positions: pos, colors: col };
  }, []);

  const smoothedPointer = useRef(new THREE.Vector2(0, 0));

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const targetPtr = pointerRef.current ?? { x: 0, y: 0 };
    const scrollP = scrollProgressRef.current ?? 0;

    if (!reducedMotion) {
      smoothedPointer.current.x = THREE.MathUtils.lerp(
        smoothedPointer.current.x,
        targetPtr.x,
        1 - Math.exp(-5.5 * dt)
      );
      smoothedPointer.current.y = THREE.MathUtils.lerp(
        smoothedPointer.current.y,
        targetPtr.y,
        1 - Math.exp(-5.5 * dt)
      );
    } else {
      smoothedPointer.current.set(0, 0);
    }

    const px = smoothedPointer.current.x;
    const py = smoothedPointer.current.y;
    const elapsed = reducedMotion ? 0 : state.clock.elapsedTime;
    const wingVal = activeWing === null ? -1 : activeWing;

    // 6-DOF Damped Spring Camera Rig + Scroll Z-Dolly
    const wingOffsetX =
      activeWing === 0 ? -0.45 : activeWing === 2 ? 0.45 : 0;
    const targetCamX = px * 0.65 + wingOffsetX;
    const targetCamY = 0.55 - py * 0.32 - scrollP * 0.45;
    const targetCamZ = 7.4 - scrollP * 1.15 - (activeWing !== null ? 0.25 : 0);

    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      targetCamX,
      1 - Math.exp(-4.5 * dt)
    );
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      targetCamY,
      1 - Math.exp(-4.5 * dt)
    );
    state.camera.position.z = THREE.MathUtils.lerp(
      state.camera.position.z,
      targetCamZ,
      1 - Math.exp(-4.5 * dt)
    );
    state.camera.lookAt(wingOffsetX * 0.35, -0.15, -1.5);

    // Update GLSL Uniforms
    if (wallMatRef.current) {
      wallMatRef.current.uniforms.uTime.value = elapsed;
      wallMatRef.current.uniforms.uPointer.value.set(px, py);
      wallMatRef.current.uniforms.uActiveWing.value = THREE.MathUtils.lerp(
        wallMatRef.current.uniforms.uActiveWing.value,
        wingVal,
        1 - Math.exp(-6 * dt)
      );
      wallMatRef.current.uniforms.uDark.value = isDark ? 1 : 0;
    }

    if (floorMatRef.current) {
      floorMatRef.current.uniforms.uTime.value = elapsed;
      floorMatRef.current.uniforms.uDark.value = isDark ? 1 : 0;
      floorMatRef.current.uniforms.uActiveWing.value = wingVal;
    }

    // Gentle drift of 3D parallax particles & ambient background wireframe polyhedra
    if (particlesRef.current && !reducedMotion) {
      particlesRef.current.rotation.y = elapsed * 0.025 + px * 0.08;
      particlesRef.current.rotation.x = py * 0.04;
    }

    if (relicLeftRef.current && !reducedMotion) {
      relicLeftRef.current.rotation.y = elapsed * 0.28 + px * 0.3;
      relicLeftRef.current.rotation.x = elapsed * 0.16;
    }
    if (relicCenterRef.current && !reducedMotion) {
      relicCenterRef.current.rotation.y = -elapsed * 0.22 + px * 0.35;
      relicCenterRef.current.rotation.z = elapsed * 0.12;
    }
    if (relicRightRef.current && !reducedMotion) {
      relicRightRef.current.rotation.x = elapsed * 0.24 + py * 0.3;
      relicRightRef.current.rotation.y = elapsed * 0.18;
    }
  });

  return (
    <>
      {/* Z-Plane 0: GLSL Volumetric Spotlight Wall */}
      <mesh position={[0, 0.3, -6.5]}>
        <planeGeometry args={[28, 16]} />
        <shaderMaterial
          ref={wallMatRef}
          vertexShader={SPOTLIGHT_WALL_VERT}
          fragmentShader={SPOTLIGHT_WALL_FRAG}
          uniforms={wallUniforms}
          depthWrite={false}
        />
      </mesh>

      {/* Z-Plane 1: Analytic Anti-Aliased OpenGL Perspective Wireframe Floor */}
      <mesh position={[0, -2.55, -1.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[32, 26]} />
        <shaderMaterial
          ref={floorMatRef}
          vertexShader={OPENGL_FLOOR_VERT}
          fragmentShader={OPENGL_FLOOR_FRAG}
          uniforms={floorUniforms}
          transparent
          depthWrite={false}
        />
      </mesh>

      {/* Ambient 3D Wireframe Geometric Relics floating in deep Z-space behind each exhibit wing */}
      <mesh ref={relicLeftRef} position={[-4.8, 0.85, -3.8]}>
        <octahedronGeometry args={[1.15, 0]} />
        <meshBasicMaterial
          color="#F5B82E"
          wireframe
          transparent
          opacity={activeWing === 0 ? 0.34 : isDark ? 0.14 : 0.18}
        />
      </mesh>

      <mesh ref={relicCenterRef} position={[0, 1.1, -4.1]}>
        <icosahedronGeometry args={[1.35, 1]} />
        <meshBasicMaterial
          color="#FF4D6A"
          wireframe
          transparent
          opacity={activeWing === 1 ? 0.36 : isDark ? 0.14 : 0.18}
        />
      </mesh>

      <mesh ref={relicRightRef} position={[4.8, 0.85, -3.8]}>
        <torusKnotGeometry args={[0.78, 0.16, 72, 10]} />
        <meshBasicMaterial
          color="#56B4FF"
          wireframe
          transparent
          opacity={activeWing === 2 ? 0.34 : isDark ? 0.14 : 0.18}
        />
      </mesh>

      {/* 3D Depth-Sorted Parallax Particle Field */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.055}
          vertexColors
          transparent
          opacity={isDark ? 0.65 : 0.42}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </>
  );
}

export function EvidenceWallCanvas3D(props: EvidenceWallCanvas3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inView = useCanvasInView(containerRef, "200px");
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    if (!supportsWebGL()) {
      const raf = window.requestAnimationFrame(() => setWebglReady(false));
      return () => window.cancelAnimationFrame(raf);
    }
  }, []);

  if (!webglReady) {
    return (
      <div
        ref={containerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{
          background:
            props.theme === "dark"
              ? "radial-gradient(ellipse 65% 50% at 50% 10%, rgba(200,16,46,0.22), transparent 65%), linear-gradient(180deg, #0D1019 0%, #05060A 100%)"
              : "radial-gradient(ellipse 65% 50% at 50% 10%, rgba(200,16,46,0.1), transparent 65%), linear-gradient(180deg, #F4F1EA 0%, #E7E3DA 100%)",
        }}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <Canvas
        frameloop={inView && !props.reducedMotion ? "always" : "demand"}
        dpr={[1, 2]}
        camera={{ position: [0, 0.55, 7.4], fov: 44, near: 0.1, far: 40 }}
        gl={{
          alpha: false,
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        style={{ width: "100%", height: "100%" }}
      >
        <ParallaxScene {...props} />
      </Canvas>
    </div>
  );
}
