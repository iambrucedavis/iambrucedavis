"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Edges } from "@react-three/drei";
import * as THREE from "three";
import type { SurfaceTheme } from "@/data/portfolio";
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

interface SculptureSceneProps {
  theme: SurfaceTheme;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  onLensClick: () => void;
  onBeaconDiscover: () => void;
  lensDiscovered: boolean;
  beaconDiscovered: boolean;
}

function WatchingTheMachineScene({
  theme,
  pointerRef,
  onLensClick,
  onBeaconDiscover,
  lensDiscovered,
  beaconDiscovered,
}: SculptureSceneProps) {
  const isXray = theme === "dark";

  const rigRef = useRef<THREE.Group>(null);
  const cctvHeadRef = useRef<THREE.Group>(null);
  const balloonGroupRef = useRef<THREE.Group>(null);
  const padlockRef = useRef<THREE.Group>(null);
  const spatialRingsRef = useRef<THREE.Group>(null);
  const internalLensRef = useRef<THREE.Group>(null);
  const beaconRef = useRef<THREE.Mesh>(null);

  const [lensHovered, setLensHovered] = useState(false);

  // Curved tether geometry connecting balloon knot -> padlock shackle
  const tetherGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.78, 0),
      new THREE.Vector3(-0.07, -1.12, 0.06),
      new THREE.Vector3(0.08, -1.48, -0.05),
      new THREE.Vector3(0, -1.82, 0),
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.014, 8, false);
  }, []);

  // Subtle hanging cable beneath CCTV bracket
  const cableGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.95, 0.05, -0.15),
      new THREE.Vector3(-1.55, -0.58, -0.05),
      new THREE.Vector3(-1.05, -0.12, 0.02),
    ]);
    return new THREE.TubeGeometry(curve, 20, 0.026, 8, false);
  }, []);

  useEffect(() => {
    return () => {
      tetherGeo.dispose();
      cableGeo.dispose();
    };
  }, [tetherGeo, cableGeo]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const px = pointerRef.current.x;
    const py = pointerRef.current.y;

    // Gentle whole-sculpture spatial depth parallax
    if (rigRef.current) {
      rigRef.current.rotation.y = THREE.MathUtils.lerp(
        rigRef.current.rotation.y,
        px * 0.14,
        delta * 4
      );
      rigRef.current.rotation.x = THREE.MathUtils.lerp(
        rigRef.current.rotation.x,
        -py * 0.09,
        delta * 4
      );
    }

    // Real-time cursor-tracking CCTV camera gimbal on X & Y axes
    if (cctvHeadRef.current) {
      const targetYaw = THREE.MathUtils.clamp(0.42 + px * 0.52, -0.25, 1.05);
      const targetPitch = THREE.MathUtils.clamp(-0.08 - py * 0.42, -0.52, 0.42);
      cctvHeadRef.current.rotation.y = THREE.MathUtils.lerp(
        cctvHeadRef.current.rotation.y,
        targetYaw,
        delta * 6.5
      );
      cctvHeadRef.current.rotation.x = THREE.MathUtils.lerp(
        cctvHeadRef.current.rotation.x,
        targetPitch,
        delta * 6.5
      );
    }

    // Gentle sine-wave buoyancy physics on crimson balloon & dangling padlock
    if (balloonGroupRef.current) {
      balloonGroupRef.current.position.y = 0.58 + Math.sin(t * 1.35) * 0.11;
      balloonGroupRef.current.position.x = 1.05 + Math.cos(t * 0.85) * 0.05;
      balloonGroupRef.current.rotation.z = Math.sin(t * 1.05) * 0.05;
      balloonGroupRef.current.rotation.y = Math.sin(t * 0.65) * 0.12;
    }

    if (padlockRef.current) {
      padlockRef.current.rotation.y = Math.sin(t * 1.2 + 0.6) * 0.28;
      padlockRef.current.rotation.z = Math.cos(t * 1.05) * 0.07;
    }

    // Obsidian X-Ray rotating optical rings & spatial grid
    if (spatialRingsRef.current) {
      spatialRingsRef.current.rotation.z = t * 0.12;
      spatialRingsRef.current.rotation.y = t * 0.08;
    }
    if (internalLensRef.current) {
      internalLensRef.current.rotation.z = -t * 0.9;
    }
    if (beaconRef.current) {
      beaconRef.current.rotation.z = t * 0.7;
      beaconRef.current.rotation.x = Math.PI / 2 + Math.sin(t * 1.5) * 0.15;
    }
  });

  const gold = "#EAB308";
  const crimson = isXray ? "#EF4444" : "#E11D48";
  const cobalt = "#2563EB";

  return (
    <>
      {/* Clean Procedural Studio Lighting (Zero remote HDR fetches) */}
      <ambientLight intensity={isXray ? 0.55 : 0.85} />
      <hemisphereLight
        args={[isXray ? "#1e1e26" : "#ffffff", isXray ? "#0b0b0e" : "#dbe2ea", isXray ? 0.45 : 0.9]}
      />
      <directionalLight
        position={[5, 7, 6]}
        intensity={isXray ? 1.15 : 1.75}
        color={isXray ? "#fef3c7" : "#ffffff"}
      />
      <directionalLight
        position={[-5, 2, -3]}
        intensity={isXray ? 0.85 : 0.55}
        color={isXray ? "#eab308" : "#dbeafe"}
      />
      <pointLight
        position={[1.5, 0.8, 2.4]}
        intensity={isXray ? 1.2 : 0.45}
        color={isXray ? "#ef4444" : "#e11d48"}
        distance={7}
      />

      <group ref={rigRef} position={[0.15, 0.22, 0]} scale={0.92}>
        {/* === 1. ARTICULATED WALL BRACKET & CURSOR-TRACKING 3D CCTV CAMERA === */}
        <group position={[-0.1, 0.1, 0]}>
          {/* Wall Mounting Plate */}
          <mesh position={[-2.02, -0.1, -0.18]}>
            <boxGeometry args={[0.18, 1.05, 0.42]} />
            <meshStandardMaterial
              color={isXray ? "#141418" : "#1c1f24"}
              roughness={0.55}
              metalness={0.25}
              transparent={isXray}
              opacity={isXray ? 0.45 : 1}
            />
            {isXray && <Edges color={gold} />}
          </mesh>

          {/* Articulated Support Arm */}
          <mesh position={[-1.56, 0.02, -0.12]} rotation={[0, 0, 0.22]}>
            <boxGeometry args={[0.82, 0.16, 0.16]} />
            <meshStandardMaterial
              color={isXray ? "#141418" : "#242830"}
              roughness={0.5}
              metalness={0.3}
              transparent={isXray}
              opacity={isXray ? 0.45 : 1}
            />
            {isXray && <Edges color={gold} />}
          </mesh>

          {/* Gimbal Knuckle Sphere */}
          <mesh position={[-1.14, 0.14, -0.08]}>
            <sphereGeometry args={[0.15, 20, 20]} />
            <meshStandardMaterial
              color={isXray ? gold : "#111315"}
              roughness={0.35}
              metalness={0.5}
            />
          </mesh>

          {/* Vertical Mount Neck */}
          <mesh position={[-1.08, 0.36, -0.04]} rotation={[0, 0, -0.18]}>
            <cylinderGeometry args={[0.065, 0.075, 0.44, 16]} />
            <meshStandardMaterial
              color={isXray ? "#141418" : "#242830"}
              roughness={0.45}
              metalness={0.35}
              transparent={isXray}
              opacity={isXray ? 0.5 : 1}
            />
            {isXray && <Edges color={gold} />}
          </mesh>

          {/* Hanging Power/Signal Cable */}
          <mesh geometry={cableGeo}>
            <meshStandardMaterial
              color={isXray ? gold : cobalt}
              roughness={0.4}
              metalness={0.2}
            />
          </mesh>

          {/* === PIVOTING CCTV CAMERA HEAD (TRACKS MOUSE X/Y) === */}
          <group ref={cctvHeadRef} position={[-1.0, 0.58, 0]}>
            {/* Main Matte-Charcoal Camera Housing -> Translucent Obsidian Wireframe in Dark X-Ray */}
            <mesh position={[0.15, 0, 0]}>
              <boxGeometry args={[1.38, 0.62, 0.66]} />
              <meshStandardMaterial
                color={isXray ? "#0b0b0e" : "#22252b"}
                roughness={isXray ? 0.18 : 0.62}
                metalness={isXray ? 0.4 : 0.15}
                transparent={isXray}
                opacity={isXray ? 0.24 : 1}
                depthWrite={!isXray}
              />
              {isXray && <Edges color={gold} />}
            </mesh>

            {/* Minimalist White Architectural Sun-Hood */}
            <mesh position={[0.24, 0.35, 0]}>
              <boxGeometry args={[1.58, 0.09, 0.72]} />
              <meshStandardMaterial
                color={isXray ? "#141418" : "#f8fafc"}
                roughness={0.38}
                metalness={0.08}
                transparent={isXray}
                opacity={isXray ? 0.28 : 1}
                depthWrite={!isXray}
              />
              {isXray && <Edges color={gold} />}
            </mesh>

            {/* Side Accent Vent Strip */}
            <mesh position={[-0.08, 0.02, 0.335]}>
              <boxGeometry args={[0.52, 0.06, 0.02]} />
              <meshStandardMaterial
                color={isXray ? gold : "#e5e7eb"}
                emissive={isXray ? gold : "#000000"}
                emissiveIntensity={isXray ? 0.6 : 0}
              />
            </mesh>

            {/* Front Lens Barrel */}
            <mesh position={[0.92, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.22, 0.25, 0.22, 28]} />
              <meshStandardMaterial
                color={isXray ? "#141418" : "#111315"}
                roughness={0.35}
                metalness={0.5}
                transparent={isXray}
                opacity={isXray ? 0.35 : 1}
              />
              {isXray && <Edges color={gold} />}
            </mesh>

            {/* Clickable Crimson Camera Lens Eye (Easter Egg #1) */}
            <mesh
              position={[1.04, 0, 0]}
              rotation={[0, 0, Math.PI / 2]}
              onClick={(e) => {
                e.stopPropagation();
                onLensClick();
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                setLensHovered(true);
                document.body.style.cursor = "pointer";
              }}
              onPointerOut={() => {
                setLensHovered(false);
                document.body.style.cursor = "auto";
              }}
            >
              <cylinderGeometry args={[0.145, 0.145, 0.05, 24]} />
              <meshStandardMaterial
                color={crimson}
                emissive={crimson}
                emissiveIntensity={
                  isXray || lensDiscovered || lensHovered ? 1.5 : 0.45
                }
                roughness={0.12}
                metalness={0.2}
              />
            </mesh>

            {/* INTERNAL TACTICAL GOLD OPTICAL LENSES & VOLUMETRIC LASER CONE (Obsidian X-Ray Only) */}
            {isXray && (
              <group>
                {/* Internal rotating gold aperture rings revealed inside translucent housing */}
                <group ref={internalLensRef} position={[0.22, 0, 0]}>
                  <mesh rotation={[0, Math.PI / 2, 0]}>
                    <torusGeometry args={[0.21, 0.018, 12, 32]} />
                    <meshBasicMaterial color={gold} />
                  </mesh>
                  <mesh position={[0.32, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                    <torusGeometry args={[0.16, 0.016, 12, 32]} />
                    <meshBasicMaterial color={gold} />
                  </mesh>
                  <mesh position={[-0.24, 0, 0]}>
                    <octahedronGeometry args={[0.14, 0]} />
                    <meshBasicMaterial color={crimson} wireframe />
                  </mesh>
                </group>

                {/* Volumetric Tactical Gold Laser Sightline Cone */}
                <mesh
                  position={[2.35, 0, 0]}
                  rotation={[0, 0, Math.PI / 2]}
                >
                  <coneGeometry args={[0.92, 2.65, 28, 1, true]} />
                  <meshBasicMaterial
                    color={gold}
                    transparent
                    opacity={0.07}
                    side={THREE.DoubleSide}
                    depthWrite={false}
                  />
                </mesh>

                {/* Crisp Center Signal Crimson Optical Targeting Ray */}
                <mesh
                  position={[2.18, 0, 0]}
                  rotation={[0, 0, Math.PI / 2]}
                >
                  <cylinderGeometry args={[0.008, 0.008, 2.35, 8]} />
                  <meshBasicMaterial
                    color={crimson}
                    transparent
                    opacity={0.78}
                  />
                </mesh>
              </group>
            )}
          </group>
        </group>

        {/* === 2. FLOATING GLOSSY CRIMSON BALLOON + CURVED TETHER + PADLOCK === */}
        <group ref={balloonGroupRef} position={[1.05, 0.58, 0.42]}>
          {/* Glossy Crimson Balloon */}
          <mesh scale={[0.92, 1.07, 0.92]}>
            <sphereGeometry args={[0.68, 40, 40]} />
            <meshPhysicalMaterial
              color={crimson}
              roughness={isXray ? 0.22 : 0.12}
              metalness={isXray ? 0.1 : 0.02}
              clearcoat={1}
              clearcoatRoughness={0.08}
              transparent={isXray}
              opacity={isXray ? 0.36 : 1}
              depthWrite={!isXray}
            />
          </mesh>

          {/* Tactical Gold Wireframe Geodesic Core inside Balloon in Obsidian X-Ray */}
          {isXray && (
            <group>
              <mesh scale={[0.94, 1.09, 0.94]}>
                <icosahedronGeometry args={[0.68, 1]} />
                <meshBasicMaterial
                  color={gold}
                  wireframe
                  transparent
                  opacity={0.42}
                />
              </mesh>
              <mesh>
                <sphereGeometry args={[0.12, 16, 16]} />
                <meshBasicMaterial color={crimson} />
              </mesh>
            </group>
          )}

          {/* Balloon Knot */}
          <mesh position={[0, -0.74, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.085, 0.12, 16]} />
            <meshStandardMaterial color={crimson} roughness={0.25} />
          </mesh>

          {/* Curved Tether Line */}
          <mesh geometry={tetherGeo}>
            <meshStandardMaterial
              color={isXray ? gold : "#374151"}
              roughness={0.4}
              metalness={0.3}
            />
          </mesh>

          {/* Suspended Minimalist 3D Padlock */}
          <group ref={padlockRef} position={[0, -1.96, 0]}>
            {/* Padlock Shackle */}
            <mesh position={[0, 0.14, 0]}>
              <torusGeometry args={[0.11, 0.028, 12, 24, Math.PI]} />
              <meshStandardMaterial
                color={isXray ? gold : "#1f2937"}
                roughness={0.28}
                metalness={0.75}
              />
            </mesh>
            {/* Padlock Body */}
            <mesh position={[0, -0.02, 0]}>
              <boxGeometry args={[0.34, 0.3, 0.14]} />
              <meshStandardMaterial
                color={isXray ? "#141418" : "#111315"}
                roughness={0.38}
                metalness={0.35}
                transparent={isXray}
                opacity={isXray ? 0.5 : 1}
              />
              {isXray && <Edges color={gold} />}
            </mesh>
            {/* Keyhole Accent */}
            <mesh position={[0, -0.02, 0.075]}>
              <circleGeometry args={[0.036, 16]} />
              <meshBasicMaterial color={isXray ? crimson : "#ffffff"} />
            </mesh>
          </group>
        </group>

        {/* === 3. SPATIAL GRID RINGS (Obsidian X-Ray Only) === */}
        {isXray && (
          <group ref={spatialRingsRef} position={[0.2, 0.0, -0.7]}>
            <mesh rotation={[Math.PI / 2.6, 0.2, 0]}>
              <torusGeometry args={[2.25, 0.008, 8, 96]} />
              <meshBasicMaterial color={gold} transparent opacity={0.34} />
            </mesh>
            <mesh rotation={[Math.PI / 1.9, -0.35, 0.2]}>
              <torusGeometry args={[1.75, 0.006, 8, 80]} />
              <meshBasicMaterial color={gold} transparent opacity={0.22} />
            </mesh>
          </group>
        )}

        {/* === 4. SUBTLE SPATIAL COORDINATE BEACON (Easter Egg #2) === */}
        <mesh
          ref={beaconRef}
          position={[-1.55, -1.25, 0.25]}
          onClick={(e) => {
            e.stopPropagation();
            onBeaconDiscover();
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            onBeaconDiscover();
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            document.body.style.cursor = "auto";
          }}
        >
          <torusGeometry args={[0.14, 0.02, 12, 24]} />
          <meshStandardMaterial
            color={beaconDiscovered ? crimson : isXray ? gold : cobalt}
            emissive={beaconDiscovered ? crimson : isXray ? gold : cobalt}
            emissiveIntensity={beaconDiscovered ? 1.4 : isXray ? 0.65 : 0.25}
            transparent
            opacity={beaconDiscovered ? 1 : 0.65}
          />
        </mesh>
      </group>

      {/* Soft Studio Contact Shadows under Sculpture in Gallery Daylight Mode */}
      {!isXray && (
        <ContactShadows
          position={[0.1, -1.92, 0]}
          opacity={0.28}
          scale={7.2}
          blur={2.4}
          far={4.2}
          color="#111315"
        />
      )}
    </>
  );
}

export function HeroSculpture3D() {
  const { theme, discoveredEggs, discoverEgg } = usePortfolio();
  const [webglOk, setWebglOk] = useState<boolean>(true);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [lensPulse, setLensPulse] = useState(false);

  const lensFound = discoveredEggs.includes("cctv-lens");
  const beaconFound = discoveredEggs.includes("xray-marker");

  useEffect(() => {
    if (!supportsWebGL()) {
      const raf = requestAnimationFrame(() => setWebglOk(false));
      return () => cancelAnimationFrame(raf);
    }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pointerRef.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: (e.clientY / window.innerHeight) * 2 - 1,
      };
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  const handleLensClick = () => {
    discoverEgg("cctv-lens");
    setLensPulse(true);
    setTimeout(() => setLensPulse(false), 900);
  };

  if (!webglOk) {
    return (
      <div className="relative w-full h-[360px] sm:h-[440px] flex items-center justify-center">
        <svg viewBox="0 0 360 320" className="w-full h-full max-w-[360px]">
          <rect x="65" y="105" width="110" height="54" fill="var(--ink)" />
          <circle cx="255" cy="118" r="46" fill="#E11D48" />
          <line
            x1="255"
            y1="164"
            x2="255"
            y2="232"
            stroke="var(--ink)"
            strokeWidth="2"
          />
          <rect x="242" y="232" width="26" height="24" fill="var(--ink)" />
        </svg>
      </div>
    );
  }

  return (
    <div
      className="relative w-full h-[370px] sm:h-[460px] lg:h-[520px] xray-stage-bg"
      style={{ touchAction: "pan-y" }}
    >
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.1, 6.75], fov: 38 }}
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
        <WatchingTheMachineScene
          theme={theme}
          pointerRef={pointerRef}
          onLensClick={handleLensClick}
          onBeaconDiscover={() => discoverEgg("xray-marker")}
          lensDiscovered={lensFound}
          beaconDiscovered={beaconFound}
        />
      </Canvas>

      {/* Whisper-Quiet Floating Coordinate Caption (Zero box frame) */}
      <div className="pointer-events-none absolute bottom-1 inset-x-0 flex items-center justify-center gap-3 font-mono text-[10px] tracking-[0.14em] uppercase text-[var(--muted)]/80">
        <span>
          {lensPulse
            ? "OPTICAL LENS CAPTURED ●"
            : theme === "dark"
              ? "OBSIDIAN X-RAY // TRACKING LIVE"
              : "WATCHING THE MACHINE // 3D SCULPTURE"}
        </span>
      </div>
    </div>
  );
}
