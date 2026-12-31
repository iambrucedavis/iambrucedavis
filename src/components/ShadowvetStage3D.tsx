"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import type { AudienceLens, SurfaceTheme } from "@/data/portfolio";
import {
  GALLERY_COLORS,
  GALLERY_WALL_Z,
  GalleryHtmlBadge,
  GalleryParallaxCamera,
  GalleryRegistrationMarks,
  GalleryWallPlane,
  StencilSpyProfile,
} from "./GalleryStage3D";
import { PBR_PRESETS, StudioLightingRig } from "./StudioLightingRig";

export interface ShadowvetStageSceneProps {
  theme: SurfaceTheme;
  lens: AudienceLens;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  hovered?: boolean;
  compact?: boolean;
  /** Optional live vendor risk state (used on /projects/shadowvet dossier page) */
  simulatedScore?: number;
  mitigationRatio?: number;
  vendorCodename?: string;
}

/**
 * Custom volumetric X-Ray spotlight cone ShaderMaterial using AdditiveBlending
 * with smooth Fresnel rim falloff and longitudinal beam attenuation.
 */
function createVolumetricSpotlightMaterial(
  colorHex: string,
  intensity: number
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uIntensity: { value: intensity },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPosition.xyz;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uIntensity;
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        // vUv.y: 1.0 at camera lens tip, 0.0 at wall opening
        float longitudinal = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.65, vUv.y);
        // Stronger core near lens, softer spread toward wall
        float axialFalloff = mix(0.28, 0.92, pow(vUv.y, 0.75));
        vec3 viewDir = normalize(vViewPos);
        float edge = pow(abs(dot(normalize(vNormalView), viewDir)), 1.55);
        // Subtle fine X-ray scan harmonic ripples
        float scan = 0.9 + 0.1 * sin(vUv.y * 28.0 - uTime * 3.2);
        float alpha = longitudinal * axialFalloff * edge * uIntensity * scan;
        gl_FragColor = vec4(uColor, clamp(alpha, 0.0, 0.55));
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
}

function createCameraHousingGeometry(): THREE.ExtrudeGeometry {
  const w = 0.88;
  const h = 0.42;
  const r = 0.07;
  const hw = w / 2;
  const hh = h / 2;
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.46,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.028,
    bevelSegments: 4,
  });
  geo.center();
  return geo;
}

/**
 * SHADOWVET — 3D Covert Vendor & Surveillance Vetting
 * - Matte Gallery Daylight wall at z = -1.5 with stylized silhouette spy profile (ShapeGeometry, #111111)
 * - Articulated Apple-grade matte-white & anodized-black CCTV camera mounted in upper corner tracking cursor via lerp
 * - Volumetric X-Ray spotlight cone (AdditiveBlending shader) projected onto the wall silhouette
 * - Floating translucent glass dossier cards (MeshPhysicalMaterial) revealing SHADOW_AI_DETECTED & UNVETTED_API
 *   with crisp <Html> / SVG leader-line telemetry wired to the Plain English vs Cybersecurity Pro lens
 */
export function ShadowvetStageScene({
  theme,
  lens,
  pointerRef,
  hovered = false,
  compact = false,
  simulatedScore = 84,
  mitigationRatio = 0,
  vendorCodename,
}: ShadowvetStageSceneProps) {
  const isDark = theme === "dark";
  const isMitigated = simulatedScore < 38 || mitigationRatio >= 0.99;

  const cameraHeadRef = useRef<THREE.Group>(null);
  const beamMeshRef = useRef<THREE.Mesh>(null);
  const wallGlowRef = useRef<THREE.Mesh>(null);
  const wallGlowMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const card1Ref = useRef<THREE.Group>(null);
  const card2Ref = useRef<THREE.Group>(null);
  const card1LedRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const card2LedRef = useRef<THREE.MeshPhysicalMaterial>(null);

  const housingGeo = useMemo(() => createCameraHousingGeometry(), []);

  // Volumetric X-Ray spotlight cone geometry positioned so apex starts at lens origin (0,0,0) and extends along +X
  const beamGeo = useMemo(() => {
    const length = 2.65;
    const radius = 0.92;
    const g = new THREE.ConeGeometry(radius, length, 36, 1, true);
    // Shift so tip is at origin and base extends to +X
    g.translate(0, -length / 2, 0);
    g.rotateZ(Math.PI / 2);
    return g;
  }, []);

  const beamMaterial = useMemo(
    () =>
      createVolumetricSpotlightMaterial(
        isDark ? "#D4AF37" : "#93C5FD",
        isDark ? 0.34 : 0.24
      ),
    // Recreate only if mounted fresh; color/intensity updated dynamically in useFrame
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const scratch = useMemo(
    () => ({
      targetPos: new THREE.Vector3(),
      camPos: new THREE.Vector3(-1.38, 0.86, -0.56),
      beamColor: new THREE.Color(),
      alertColor: new THREE.Color(),
      goldColor: new THREE.Color(GALLERY_COLORS.warmGold),
      dayBeamColor: new THREE.Color("#60A5FA"),
      darkBeamColor: new THREE.Color("#EAB308"),
    }),
    []
  );

  useEffect(() => {
    return () => {
      housingGeo.dispose();
      beamGeo.dispose();
      beamMaterial.dispose();
    };
  }, [housingGeo, beamGeo, beamMaterial]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const px = pointerRef.current.x;
    const py = pointerRef.current.y;

    // 1. Smoothly track cursor with articulated surveillance camera gimbal (lerp)
    // Target point sits across the gallery wall silhouette zone
    const aimX = 0.22 + px * 1.15;
    const aimY = -0.14 - py * 0.68;
    const aimZ = GALLERY_WALL_Z + 0.05;

    if (cameraHeadRef.current) {
      const dx = aimX - scratch.camPos.x;
      const dy = aimY - scratch.camPos.y;
      const dz = aimZ - scratch.camPos.z;
      const horiz = Math.hypot(dx, dz);

      // Base forward axis of camera housing is +X
      const desiredYaw = Math.atan2(-dz, dx);
      const desiredPitch = Math.atan2(dy, horiz);

      cameraHeadRef.current.rotation.y = THREE.MathUtils.lerp(
        cameraHeadRef.current.rotation.y,
        THREE.MathUtils.clamp(desiredYaw, -0.12, 0.92),
        delta * 5.2
      );
      cameraHeadRef.current.rotation.z = THREE.MathUtils.lerp(
        cameraHeadRef.current.rotation.z,
        THREE.MathUtils.clamp(desiredPitch, -0.78, 0.16),
        delta * 5.2
      );
    }

    // 2. Update volumetric spotlight shader uniforms & projected wall halo
    scratch.beamColor.copy(
      isMitigated
        ? scratch.goldColor
        : isDark
          ? scratch.darkBeamColor
          : scratch.dayBeamColor
    );
    const activeBeamMat = beamMeshRef.current?.material as
      | THREE.ShaderMaterial
      | undefined;
    if (activeBeamMat) {
      activeBeamMat.uniforms.uTime.value = t;
      activeBeamMat.uniforms.uColor.value.copy(scratch.beamColor);
      activeBeamMat.uniforms.uIntensity.value =
        (isDark ? 0.38 : 0.28) + (hovered ? 0.08 : 0);
      const nextBlending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
      if (activeBeamMat.blending !== nextBlending) {
        activeBeamMat.blending = nextBlending;
        activeBeamMat.needsUpdate = true;
      }
    }

    if (wallGlowRef.current && wallGlowMatRef.current) {
      wallGlowRef.current.position.x = THREE.MathUtils.lerp(
        wallGlowRef.current.position.x,
        THREE.MathUtils.clamp(aimX, -0.95, 1.25),
        delta * 5.2
      );
      wallGlowRef.current.position.y = THREE.MathUtils.lerp(
        wallGlowRef.current.position.y,
        THREE.MathUtils.clamp(aimY, -0.75, 0.65),
        delta * 5.2
      );
      wallGlowMatRef.current.color.copy(scratch.beamColor);
      wallGlowMatRef.current.opacity =
        (isDark ? 0.24 : 0.16) + Math.sin(t * 2.2) * 0.025;
    }

    // 3. Subtle levitation & spotlight-proximity glow on floating glass dossier cards
    const glowX = wallGlowRef.current ? wallGlowRef.current.position.x : 0.2;
    const glowY = wallGlowRef.current ? wallGlowRef.current.position.y : -0.1;

    scratch.alertColor.set(
      isMitigated
        ? GALLERY_COLORS.warmGold
        : isDark
          ? GALLERY_COLORS.crimsonDark
          : GALLERY_COLORS.crimsonLight
    );

    if (card1Ref.current) {
      const dist1 = Math.hypot(glowX - 0.82, glowY - 0.24);
      const prox1 = THREE.MathUtils.clamp(1 - dist1 / 1.45, 0.25, 1);
      card1Ref.current.position.y = 0.24 + Math.sin(t * 1.45) * 0.03;
      card1Ref.current.rotation.y =
        -0.16 + Math.sin(t * 0.7) * 0.05 + px * 0.08;
      if (card1LedRef.current) {
        card1LedRef.current.color.copy(scratch.alertColor);
        card1LedRef.current.emissive.copy(scratch.alertColor);
        card1LedRef.current.emissiveIntensity = 0.75 + prox1 * 1.45;
      }
    }

    if (card2Ref.current) {
      const dist2 = Math.hypot(glowX - 0.62, glowY - -0.44);
      const prox2 = THREE.MathUtils.clamp(1 - dist2 / 1.45, 0.25, 1);
      card2Ref.current.position.y = -0.46 + Math.cos(t * 1.35 + 0.8) * 0.032;
      card2Ref.current.rotation.y =
        -0.12 + Math.cos(t * 0.65) * 0.05 + px * 0.08;
      if (card2LedRef.current) {
        card2LedRef.current.color.copy(scratch.alertColor);
        card2LedRef.current.emissive.copy(scratch.alertColor);
        card2LedRef.current.emissiveIntensity = 0.75 + prox2 * 1.45;
      }
    }
  });

  const accentState = isMitigated ? "gold" : "crimson";
  const ledColor = isMitigated
    ? GALLERY_COLORS.warmGold
    : isDark
      ? GALLERY_COLORS.crimsonDark
      : GALLERY_COLORS.crimsonLight;

  // Dual-audience labels (Plain English vs Cybersecurity Pro)
  const card1Label = isMitigated ? "GUARDRAILS_ACTIVE" : "SHADOW_AI_DETECTED";
  const card1Sub =
    lens === "executive"
      ? isMitigated
        ? "Approved AI vendor guardrails live"
        : "Unapproved AI tool found"
      : isMitigated
        ? "NIST AI RMF · ZDR Enforced"
        : "NIST AI RMF · Unlisted Sub-Processor";

  const card2Label = isMitigated ? "API_SCOPED" : "UNVETTED_API";
  const card2Sub =
    lens === "executive"
      ? isMitigated
        ? "Data sharing connection restricted"
        : "Unchecked data connection"
      : isMitigated
        ? "OAuth Consent Gated · Least Scope"
        : "OAuth offline_access · Zero ZDR";

  const titleSub =
    lens === "executive"
      ? vendorCodename
        ? `${vendorCodename} · Vendor Risk Scan`
        : compact
          ? "Vendor Risk Scanner"
          : "Covert AI Vendor Scanner"
      : vendorCodename
        ? `${vendorCodename} · OSINT Recon`
        : compact
          ? "OSINT Optical Recon"
          : "OSINT Posture & OAuth Recon";

  const sceneScale = compact ? 0.88 : 1.0;

  return (
    <>
      <StudioLightingRig
        theme={theme}
        enableWallShadows
        keyLightPosition={[3.0, 4.2, 5.2]}
        shadowCameraExtent={4.4}
        accentLightPosition={[-0.8, 0.8, 1.4]}
        accentLightColor={isDark ? GALLERY_COLORS.warmGold : "#2563EB"}
        accentLightIntensity={isDark ? 0.85 : 0.35}
      />

      <GalleryParallaxCamera
        pointerRef={pointerRef}
        basePosition={compact ? [0, 0.04, 4.55] : [0, 0.04, 4.75]}
        lookAt={[0, -0.02, -0.45]}
        intensityX={compact ? 0.32 : 0.48}
        intensityY={compact ? 0.18 : 0.26}
      />

      {/* 1. Matte Gallery Daylight Wall Plane at z = -1.5 */}
      <GalleryWallPlane theme={theme} width={16} height={10} z={GALLERY_WALL_Z} />

      {/* 2. Pure Matte Black (#111111) Architectural Registration Marks & Stylized Spy Silhouette */}
      <GalleryRegistrationMarks
        width={compact ? 4.35 : 5.1}
        height={compact ? 2.5 : 3.0}
      />
      <StencilSpyProfile
        position={[0.04, -0.06, GALLERY_WALL_Z + 0.014]}
        scale={compact ? 0.86 : 0.96}
      />

      {/* Soft Volumetric Spotlight Intersection Halo on Wall */}
      <mesh
        ref={wallGlowRef}
        position={[0.25, -0.1, GALLERY_WALL_Z + 0.022]}
      >
        <circleGeometry args={[1.08, 40]} />
        <meshBasicMaterial
          ref={wallGlowMatRef}
          color={isDark ? "#EAB308" : "#60A5FA"}
          transparent
          opacity={0.18}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      <group scale={sceneScale}>
        {/* 3. ARTICULATED APPLE-GRADE MATTE-WHITE & ANODIZED-BLACK SURVEILLANCE CAMERA */}
        <group position={[-1.92, 0.98, GALLERY_WALL_Z + 0.06]}>
          {/* Anodized-Black Architectural Wall Plate */}
          <RoundedBox
            args={[0.24, 0.56, 0.09]}
            radius={0.025}
            smoothness={3}
            castShadow
            receiveShadow
          >
            <meshPhysicalMaterial
              color={GALLERY_COLORS.anodizedBlack}
              {...PBR_PRESETS.anodizedBlack}
            />
          </RoundedBox>

          {/* Precision Machined Stainless Fasteners */}
          {[0.18, -0.18].map((by, idx) => (
            <mesh
              key={idx}
              position={[0, by, 0.055]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <cylinderGeometry args={[0.026, 0.026, 0.024, 12]} />
              <meshPhysicalMaterial
                color={GALLERY_COLORS.titaniumLight}
                {...PBR_PRESETS.brushedTitanium}
              />
            </mesh>
          ))}

          {/* Articulated Support Arm Extending Off Wall */}
          <mesh
            position={[0.22, -0.04, 0.42]}
            rotation={[0.22, 0.46, -0.12]}
            castShadow
          >
            <cylinderGeometry args={[0.046, 0.052, 0.92, 18]} />
            <meshPhysicalMaterial
              color={GALLERY_COLORS.anodizedBlack}
              {...PBR_PRESETS.anodizedBlack}
            />
          </mesh>

          {/* Machined Titanium Gimbal Ball Joint */}
          <mesh position={[0.52, -0.12, 0.84]} castShadow>
            <sphereGeometry args={[0.105, 22, 22]} />
            <meshPhysicalMaterial
              color={isDark ? "#71717a" : "#cbd5e1"}
              {...PBR_PRESETS.brushedTitanium}
            />
          </mesh>

          {/* Pivoting Surveillance Camera Head (Smoothly Tracks Cursor) */}
          <group
            ref={cameraHeadRef}
            position={[0.54, -0.12, 0.88]}
            rotation={[0, 0.34, -0.26]}
          >
            {/* Apple-Grade Matte-White Chassis */}
            <mesh geometry={housingGeo} position={[0.14, 0, 0]} castShadow>
              <meshPhysicalMaterial
                color={GALLERY_COLORS.matteWhite}
                {...PBR_PRESETS.matteWhiteHardware}
              />
            </mesh>

            {/* Anodized-Black Architectural Top Weather Hood */}
            <RoundedBox
              args={[0.96, 0.065, 0.52]}
              radius={0.02}
              smoothness={3}
              position={[0.2, 0.245, 0]}
              castShadow
            >
              <meshPhysicalMaterial
                color={GALLERY_COLORS.anodizedBlack}
                {...PBR_PRESETS.anodizedBlack}
              />
            </RoundedBox>

            {/* Anodized-Black Rear Heat-Sink Trim */}
            <mesh position={[-0.32, 0, 0]} castShadow>
              <boxGeometry args={[0.08, 0.34, 0.38]} />
              <meshPhysicalMaterial
                color={GALLERY_COLORS.anodizedBlack}
                {...PBR_PRESETS.anodizedBlack}
              />
            </mesh>

            {/* Precision Stepped Anodized-Black Lens Barrel */}
            <mesh
              position={[0.65, 0, 0]}
              rotation={[0, 0, Math.PI / 2]}
              castShadow
            >
              <cylinderGeometry args={[0.155, 0.175, 0.16, 28]} />
              <meshPhysicalMaterial
                color={GALLERY_COLORS.anodizedBlack}
                {...PBR_PRESETS.anodizedBlack}
              />
            </mesh>

            {/* Brushed Titanium Aperture Ring */}
            <mesh position={[0.735, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.14, 0.016, 14, 32]} />
              <meshPhysicalMaterial
                color={GALLERY_COLORS.titaniumLight}
                {...PBR_PRESETS.brushedTitanium}
              />
            </mesh>

            {/* Multi-Coated Optical Glass Lens Element */}
            <mesh position={[0.73, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.125, 0.125, 0.025, 24]} />
              <meshPhysicalMaterial
                color={isDark ? "#fef3c7" : "#dbeafe"}
                {...PBR_PRESETS.frostedGlass}
                roughness={0.05}
              />
            </mesh>

            {/* Subtle Active Optical Tally LED */}
            <mesh position={[0.38, 0.12, 0.25]}>
              <sphereGeometry args={[0.024, 12, 12]} />
              <meshPhysicalMaterial
                color={ledColor}
                emissive={ledColor}
                emissiveIntensity={1.6}
                toneMapped={false}
              />
            </mesh>

            {/* Volumetric X-Ray Spotlight Cone Projecting From Lens */}
            <mesh
              ref={beamMeshRef}
              geometry={beamGeo}
              material={beamMaterial}
              position={[0.74, 0, 0]}
              raycast={() => null}
            />
          </group>
        </group>

        {/* 4. FLOATING 3D TRANSLUCENT GLASS DOSSIER CARDS REVEALED IN SPOTLIGHT */}
        {/* Dossier Card 1: SHADOW_AI_DETECTED */}
        <group ref={card1Ref} position={[0.82, 0.24, -0.62]} rotation={[0, -0.16, 0]}>
          <RoundedBox
            args={[0.92, 0.5, 0.048]}
            radius={0.028}
            smoothness={3}
            castShadow
          >
            <meshPhysicalMaterial
              color={isDark ? "#e4e4e7" : "#ffffff"}
              transmission={0.86}
              ior={1.45}
              roughness={0.14}
              thickness={0.35}
              clearcoat={0.85}
              clearcoatRoughness={0.1}
            />
          </RoundedBox>
          {/* Minimalist Internal Risk Bar & Status Prism */}
          <mesh position={[-0.31, 0.12, 0.03]}>
            <boxGeometry args={[0.08, 0.08, 0.014]} />
            <meshPhysicalMaterial
              ref={card1LedRef}
              color={ledColor}
              emissive={ledColor}
              emissiveIntensity={1.4}
              {...PBR_PRESETS.glossyClearcoat}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0.08, 0.12, 0.03]}>
            <boxGeometry args={[0.52, 0.034, 0.01]} />
            <meshPhysicalMaterial
              color={isDark ? "#a1a1aa" : "#3f3f46"}
              {...PBR_PRESETS.brushedTitanium}
            />
          </mesh>
          <mesh position={[-0.02, -0.03, 0.03]}>
            <boxGeometry args={[0.68, 0.022, 0.008]} />
            <meshPhysicalMaterial
              color={isDark ? "#71717a" : "#71717a"}
              {...PBR_PRESETS.brushedTitanium}
            />
          </mesh>

          <GalleryHtmlBadge
            position={[0.78, 0.28, 0.1]}
            theme={theme}
            label={card1Label}
            sublabel={card1Sub}
            accent={accentState}
            anchor="right"
            compact
            leaderLine="left"
          />
        </group>

        {/* Dossier Card 2: UNVETTED_API */}
        <group ref={card2Ref} position={[0.56, -0.48, -0.44]} rotation={[0, -0.12, 0]}>
          <RoundedBox
            args={[0.86, 0.44, 0.048]}
            radius={0.028}
            smoothness={3}
            castShadow
          >
            <meshPhysicalMaterial
              color={isDark ? "#e4e4e7" : "#ffffff"}
              transmission={0.86}
              ior={1.45}
              roughness={0.14}
              thickness={0.35}
              clearcoat={0.85}
              clearcoatRoughness={0.1}
            />
          </RoundedBox>
          <mesh position={[-0.29, 0.1, 0.03]}>
            <boxGeometry args={[0.075, 0.075, 0.014]} />
            <meshPhysicalMaterial
              ref={card2LedRef}
              color={ledColor}
              emissive={ledColor}
              emissiveIntensity={1.4}
              {...PBR_PRESETS.glossyClearcoat}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0.07, 0.1, 0.03]}>
            <boxGeometry args={[0.48, 0.032, 0.01]} />
            <meshPhysicalMaterial
              color={isDark ? "#a1a1aa" : "#3f3f46"}
              {...PBR_PRESETS.brushedTitanium}
            />
          </mesh>
          <mesh position={[-0.03, -0.05, 0.03]}>
            <boxGeometry args={[0.62, 0.02, 0.008]} />
            <meshPhysicalMaterial
              color="#71717a"
              {...PBR_PRESETS.brushedTitanium}
            />
          </mesh>

          <GalleryHtmlBadge
            position={[0.98, 0.04, 0.1]}
            theme={theme}
            label={card2Label}
            sublabel={card2Sub}
            accent={accentState}
            anchor="right"
            compact
            leaderLine="left"
          />
        </group>

        {/* SHADOWVET Title Badge */}
        <GalleryHtmlBadge
          position={[-1.78, -1.02, -0.35]}
          theme={theme}
          label="SHADOWVET"
          sublabel={titleSub}
          accent={accentState}
          anchor="left"
          compact={compact}
        />
      </group>
    </>
  );
}
