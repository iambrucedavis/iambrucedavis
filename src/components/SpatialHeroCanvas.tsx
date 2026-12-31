"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { SurfaceTheme } from "@/data/portfolio";
import { usePortfolio } from "./PortfolioContext";

interface SpatialPalette {
  gridMain: number;
  gridSub: number;
  wireframe: number;
  frosted: number;
  lattice: number;
  chaosLine: number;
  chaosParticle: number;
  beam1: number;
  beam2: number;
  beam3: number;
  beacons: number;
}

function getSpatialPalette(theme: SurfaceTheme): SpatialPalette {
  if (theme === "daylight") {
    return {
      gridMain: 0x0057ff,
      gridSub: 0x94a3b8,
      wireframe: 0x0b0f17,
      frosted: 0xffffff,
      lattice: 0x0057ff,
      chaosLine: 0xff3b00,
      chaosParticle: 0x475569,
      beam1: 0x0057ff, // Taxonomy (Cobalt Glass)
      beam2: 0xff3b00, // Signal (Signal Vermilion)
      beam3: 0x0b0f17, // Provenance (Architectural Ink)
      beacons: 0x0057ff,
    };
  }
  return {
    gridMain: 0x00f0ff,
    gridSub: 0x1e293b,
    wireframe: 0x00f0ff, // Electric Cyan
    frosted: 0x111827,
    lattice: 0xccff00, // Acid Volt
    chaosLine: 0xff4d6d,
    chaosParticle: 0x94a3b8,
    beam1: 0x00f0ff, // Taxonomy (Electric Cyan)
    beam2: 0xccff00, // Signal (Acid Volt)
    beam3: 0xf1f5f9, // Provenance (Luminous Ice)
    beacons: 0xccff00,
  };
}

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

export function SpatialHeroCanvas() {
  const { theme, lens } = usePortfolio();
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglReady, setWebglReady] = useState<boolean>(true);

  const themeRef = useRef(theme);
  const lensRef = useRef(lens);
  const pointerRef = useRef({ x: 0, y: 0 });

  const matsRef = useRef<{
    gridPrimary: THREE.LineBasicMaterial;
    gridSecondary: THREE.LineBasicMaterial;
    beaconMat: THREE.PointsMaterial;
    prismWire: THREE.LineBasicMaterial;
    prismSolid: THREE.MeshPhysicalMaterial;
    latticeWire: THREE.LineBasicMaterial;
    innerCore: THREE.MeshBasicMaterial;
    chaosLineMats: THREE.LineBasicMaterial[];
    particleMat: THREE.PointsMaterial;
    beamMats: THREE.MeshBasicMaterial[];
    beamGlowMats: THREE.MeshBasicMaterial[];
    pulseMats: THREE.MeshBasicMaterial[];
  } | null>(null);

  useEffect(() => {
    themeRef.current = theme;
    const mats = matsRef.current;
    if (!mats) return;
    const p = getSpatialPalette(theme);
    const isLight = theme === "daylight";

    mats.gridPrimary.color.setHex(p.gridMain);
    mats.gridPrimary.opacity = isLight ? 0.14 : 0.15;
    mats.gridSecondary.color.setHex(p.gridSub);
    mats.gridSecondary.opacity = isLight ? 0.24 : 0.28;
    mats.beaconMat.color.setHex(p.beacons);
    mats.prismWire.color.setHex(p.wireframe);
    mats.prismSolid.color.setHex(p.frosted);
    mats.prismSolid.opacity = isLight ? 0.42 : 0.26;
    mats.latticeWire.color.setHex(p.lattice);
    mats.innerCore.color.setHex(p.lattice);
    mats.chaosLineMats.forEach((m, idx) =>
      m.color.setHex(idx % 2 === 0 ? p.chaosLine : p.chaosParticle)
    );
    mats.particleMat.color.setHex(p.chaosLine);
    const beamColors = [p.beam1, p.beam2, p.beam3];
    mats.beamMats.forEach((m, idx) => m.color.setHex(beamColors[idx]));
    mats.beamGlowMats.forEach((m, idx) => m.color.setHex(beamColors[idx]));
    mats.pulseMats.forEach((m, idx) => m.color.setHex(beamColors[idx]));
  }, [theme]);

  useEffect(() => {
    lensRef.current = lens;
  }, [lens]);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      pointerRef.current = { x: nx, y: ny };
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    if (!supportsWebGL()) {
      const raf = requestAnimationFrame(() => setWebglReady(false));
      return () => cancelAnimationFrame(raf);
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      const raf = requestAnimationFrame(() => setWebglReady(false));
      return () => cancelAnimationFrame(raf);
    }

    const palette = getSpatialPalette(themeRef.current);
    const isLight = themeRef.current === "daylight";
    const width = container.clientWidth || 1280;
    const height = container.clientHeight || 720;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 120);
    camera.position.set(0, 0.55, 9.6);

    const disposables: { dispose: () => void }[] = [];

    const ambientLight = new THREE.AmbientLight(0xffffff, 1.0);
    scene.add(ambientLight);
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);

    // 1. EXPANSIVE FULL-BLEED 3D SPATIAL COORDINATE GRID (parallax depth field)
    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    const gridWidth = 28;
    const gridDepth = 20;
    const gridStep = 1.4;
    const majorPositions: number[] = [];
    const minorPositions: number[] = [];

    for (let x = -gridWidth / 2; x <= gridWidth / 2 + 0.01; x += gridStep) {
      const isMajor = Math.abs(Math.round(x / gridStep)) % 3 === 0;
      const target = isMajor ? majorPositions : minorPositions;
      target.push(x, 0, -gridDepth / 2, x, 0, gridDepth / 2);
    }
    for (let z = -gridDepth / 2; z <= gridDepth / 2 + 0.01; z += gridStep) {
      const isMajor = Math.abs(Math.round(z / gridStep)) % 3 === 0;
      const target = isMajor ? majorPositions : minorPositions;
      target.push(-gridWidth / 2, 0, z, gridWidth / 2, 0, z);
    }

    const majorGridGeo = new THREE.BufferGeometry();
    majorGridGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(majorPositions, 3)
    );
    const minorGridGeo = new THREE.BufferGeometry();
    minorGridGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(minorPositions, 3)
    );
    disposables.push(majorGridGeo, minorGridGeo);

    const gridPrimary = new THREE.LineBasicMaterial({
      color: palette.gridMain,
      transparent: true,
      opacity: isLight ? 0.14 : 0.15,
    });
    const gridSecondary = new THREE.LineBasicMaterial({
      color: palette.gridSub,
      transparent: true,
      opacity: isLight ? 0.24 : 0.28,
    });
    disposables.push(gridPrimary, gridSecondary);

    const floorGrid = new THREE.Group();
    floorGrid.add(
      new THREE.LineSegments(majorGridGeo, gridPrimary),
      new THREE.LineSegments(minorGridGeo, gridSecondary)
    );
    floorGrid.position.set(0, -2.55, -2.2);
    floorGrid.rotation.x = 0.22;
    worldGroup.add(floorGrid);

    // Subtle upper architectural coordinate plane for VisionOS depth
    const skyGrid = new THREE.LineSegments(majorGridGeo, gridPrimary);
    skyGrid.position.set(0, 4.2, -5.5);
    skyGrid.rotation.x = -0.18;
    worldGroup.add(skyGrid);

    // Floating spatial coordinate beacons across the background field
    const beaconCount = 54;
    const beaconCoords = new Float32Array(beaconCount * 3);
    for (let i = 0; i < beaconCount; i++) {
      const bx = Math.sin(i * 19.31) * 10.5;
      const by = Math.cos(i * 7.73) * 3.8;
      const bz = -5.5 + (i % 6) * 0.9;
      beaconCoords[i * 3] = bx;
      beaconCoords[i * 3 + 1] = by;
      beaconCoords[i * 3 + 2] = bz;
    }
    const beaconGeo = new THREE.BufferGeometry();
    beaconGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(beaconCoords, 3)
    );
    const beaconMat = new THREE.PointsMaterial({
      color: palette.beacons,
      size: 0.065,
      transparent: true,
      opacity: 0.52,
    });
    disposables.push(beaconGeo, beaconMat);
    const beacons = new THREE.Points(beaconGeo, beaconMat);
    worldGroup.add(beacons);

    // 2. HERO GOVERNANCE PRISM RIG (right-aligned on desktop, upper-right spatial zone)
    const prismRig = new THREE.Group();
    scene.add(prismRig);

    const updateRigLayout = (w: number) => {
      if (w >= 1180) {
        prismRig.position.set(2.45, 0.28, 0.4);
        prismRig.scale.setScalar(0.95);
      } else if (w >= 1024) {
        prismRig.position.set(2.15, 0.25, 0.2);
        prismRig.scale.setScalar(0.84);
      } else {
        prismRig.position.set(0, -1.35, -0.8);
        prismRig.scale.setScalar(0.72);
      }
    };
    updateRigLayout(width);

    const prismGroup = new THREE.Group();
    prismRig.add(prismGroup);

    // Frosted Translucent Geometric Prism
    const prismGeo = new THREE.CylinderGeometry(1.16, 1.16, 2.32, 3, 1);
    prismGeo.rotateY(Math.PI / 6);
    disposables.push(prismGeo);

    const prismSolid = new THREE.MeshPhysicalMaterial({
      color: palette.frosted,
      transparent: true,
      opacity: isLight ? 0.42 : 0.26,
      roughness: 0.2,
      metalness: 0.1,
      transmission: 0.3,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    disposables.push(prismSolid);
    prismGroup.add(new THREE.Mesh(prismGeo, prismSolid));

    const prismEdgesGeo = new THREE.EdgesGeometry(prismGeo);
    disposables.push(prismEdgesGeo);
    const prismWire = new THREE.LineBasicMaterial({
      color: palette.wireframe,
      transparent: true,
      opacity: 0.95,
    });
    disposables.push(prismWire);
    prismGroup.add(new THREE.LineSegments(prismEdgesGeo, prismWire));

    // Internal Structural Lattice (revealed on 180-deg lens rotation)
    const latticeGroup = new THREE.Group();
    prismGroup.add(latticeGroup);

    const octaGeo = new THREE.OctahedronGeometry(0.68, 1);
    const octaEdgesGeo = new THREE.EdgesGeometry(octaGeo);
    disposables.push(octaGeo, octaEdgesGeo);

    const latticeWire = new THREE.LineBasicMaterial({
      color: palette.lattice,
      transparent: true,
      opacity: 0.9,
    });
    disposables.push(latticeWire);
    latticeGroup.add(new THREE.LineSegments(octaEdgesGeo, latticeWire));

    const coreGeo = new THREE.BoxGeometry(0.4, 0.4, 0.4);
    const coreEdges = new THREE.EdgesGeometry(coreGeo);
    disposables.push(coreGeo, coreEdges);

    const innerCore = new THREE.MeshBasicMaterial({
      color: palette.lattice,
      transparent: true,
      opacity: 0.26,
    });
    disposables.push(innerCore);
    latticeGroup.add(
      new THREE.Mesh(coreGeo, innerCore),
      new THREE.LineSegments(coreEdges, latticeWire)
    );

    // Incoming Chaotic Jagged Telemetry Streams (Left -> Prism)
    const chaosLineMats: THREE.LineBasicMaterial[] = [];
    const chaosLines: {
      line: THREE.Line;
      basePoints: THREE.Vector3[];
      phase: number;
      amp: number;
    }[] = [];

    const streamCount = 6;
    for (let s = 0; s < streamCount; s++) {
      const segments = 14;
      const basePoints: THREE.Vector3[] = [];
      const yOffset = (s / (streamCount - 1) - 0.5) * 2.15;
      const zOffset = ((s % 3) - 1) * 0.42;

      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const x = -3.75 + t * 2.95;
        const funnel = 1 - t * 0.72;
        const jag =
          i === 0 || i === segments
            ? 0
            : Math.sin(i * 2.3 + s * 1.7) * 0.36 * funnel;
        const y = yOffset * funnel + jag;
        const z = zOffset * funnel + Math.cos(i * 1.9 + s) * 0.22 * funnel;
        basePoints.push(new THREE.Vector3(x, y, z));
      }

      const geo = new THREE.BufferGeometry().setFromPoints(basePoints);
      disposables.push(geo);

      const mat = new THREE.LineBasicMaterial({
        color: s % 2 === 0 ? palette.chaosLine : palette.chaosParticle,
        transparent: true,
        opacity: s % 2 === 0 ? 0.8 : 0.45,
      });
      disposables.push(mat);
      chaosLineMats.push(mat);

      const line = new THREE.Line(geo, mat);
      prismRig.add(line);
      chaosLines.push({
        line,
        basePoints,
        phase: s * 1.15,
        amp: 0.08 + (s % 3) * 0.04,
      });
    }

    // Streaming chaos particles
    const particleCount = 64;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleSeeds: {
      speed: number;
      yBase: number;
      zBase: number;
      t: number;
    }[] = [];

    for (let i = 0; i < particleCount; i++) {
      const t = i / particleCount;
      const yBase = Math.sin(i * 12.9898) * 1.05;
      const zBase = Math.cos(i * 78.233) * 0.6;
      particleSeeds.push({
        speed: 0.26 + (i % 5) * 0.06,
        yBase,
        zBase,
        t,
      });
      particlePositions[i * 3] = -3.75 + t * 2.95;
      particlePositions[i * 3 + 1] = yBase * (1 - t * 0.72);
      particlePositions[i * 3 + 2] = zBase * (1 - t * 0.72);
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(particlePositions, 3)
    );
    disposables.push(particleGeo);

    const particleMat = new THREE.PointsMaterial({
      color: palette.chaosLine,
      size: 0.075,
      transparent: true,
      opacity: 0.9,
    });
    disposables.push(particleMat);
    prismRig.add(new THREE.Points(particleGeo, particleMat));

    // Three Crisp Parallel Glowing Beams Exiting Right ("Taxonomy", "Signal", "Provenance")
    const beamYPositions = [0.68, 0.0, -0.68];
    const beamColors = [palette.beam1, palette.beam2, palette.beam3];
    const beamMats: THREE.MeshBasicMaterial[] = [];
    const beamGlowMats: THREE.MeshBasicMaterial[] = [];
    const pulseMats: THREE.MeshBasicMaterial[] = [];
    const pulses: { mesh: THREE.Mesh; speed: number; offset: number }[] = [];

    const beamLength = 3.2;
    const beamCenterX = 0.78 + beamLength / 2;

    beamYPositions.forEach((yPos, idx) => {
      const coreBeamGeo = new THREE.CylinderGeometry(
        0.024,
        0.024,
        beamLength,
        8
      );
      coreBeamGeo.rotateZ(Math.PI / 2);
      disposables.push(coreBeamGeo);

      const coreBeamMat = new THREE.MeshBasicMaterial({
        color: beamColors[idx],
        transparent: true,
        opacity: 0.96,
      });
      disposables.push(coreBeamMat);
      beamMats.push(coreBeamMat);

      const coreBeam = new THREE.Mesh(coreBeamGeo, coreBeamMat);
      coreBeam.position.set(beamCenterX, yPos, 0);
      prismRig.add(coreBeam);

      const glowGeo = new THREE.CylinderGeometry(0.085, 0.085, beamLength, 8);
      glowGeo.rotateZ(Math.PI / 2);
      disposables.push(glowGeo);

      const glowMat = new THREE.MeshBasicMaterial({
        color: beamColors[idx],
        transparent: true,
        opacity: 0.2,
      });
      disposables.push(glowMat);
      beamGlowMats.push(glowMat);

      const glowBeam = new THREE.Mesh(glowGeo, glowMat);
      glowBeam.position.set(beamCenterX, yPos, 0);
      prismRig.add(glowBeam);

      const pulseGeo = new THREE.BoxGeometry(0.32, 0.075, 0.075);
      disposables.push(pulseGeo);
      const pulseMat = new THREE.MeshBasicMaterial({
        color: beamColors[idx],
      });
      disposables.push(pulseMat);
      pulseMats.push(pulseMat);

      const pulseMesh = new THREE.Mesh(pulseGeo, pulseMat);
      pulseMesh.position.set(0.85, yPos, 0);
      prismRig.add(pulseMesh);
      pulses.push({
        mesh: pulseMesh,
        speed: 1.08 + idx * 0.14,
        offset: idx * 0.33,
      });
    });

    matsRef.current = {
      gridPrimary,
      gridSecondary,
      beaconMat,
      prismWire,
      prismSolid,
      latticeWire,
      innerCore,
      chaosLineMats,
      particleMat,
      beamMats,
      beamGlowMats,
      pulseMats,
    };

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(1, entry.contentRect.width);
      const h = Math.max(1, entry.contentRect.height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      updateRigLayout(w);
    });
    resizeObserver.observe(container);

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let rafId = 0;
    let currentPrismRotY = lensRef.current === "architect" ? Math.PI : 0;
    let parallaxX = 0;
    let parallaxY = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Smooth 180-deg damped rotation on Audience Lens switch
      const targetPrismRotY = lensRef.current === "architect" ? Math.PI : 0;
      currentPrismRotY +=
        (targetPrismRotY - currentPrismRotY) * Math.min(1, delta * 5.2);

      const idleDrift = reducedMotion ? 0 : Math.sin(elapsed * 0.65) * 0.12;
      prismGroup.rotation.y = currentPrismRotY + idleDrift;
      prismGroup.rotation.x = reducedMotion
        ? 0.12
        : 0.12 + Math.cos(elapsed * 0.5) * 0.06;

      if (!reducedMotion) {
        latticeGroup.rotation.y = -elapsed * 0.45;
        latticeGroup.rotation.z = elapsed * 0.25;
      }

      // Smooth full-bleed spatial parallax on mouse movement
      parallaxX += (pointerRef.current.x - parallaxX) * Math.min(1, delta * 4.5);
      parallaxY += (pointerRef.current.y - parallaxY) * Math.min(1, delta * 4.5);

      camera.position.x = parallaxX * 0.48;
      camera.position.y = 0.55 - parallaxY * 0.26;
      camera.lookAt(0, 0, 0);

      worldGroup.rotation.y = parallaxX * 0.06;
      prismRig.rotation.x = parallaxY * 0.18;
      prismRig.rotation.y = parallaxX * 0.24;

      if (!reducedMotion) {
        chaosLines.forEach(({ line, basePoints, phase, amp }) => {
          const posAttr = line.geometry.getAttribute(
            "position"
          ) as THREE.BufferAttribute;
          for (let i = 1; i < basePoints.length - 1; i++) {
            const bp = basePoints[i];
            posAttr.setY(
              i,
              bp.y + Math.sin(elapsed * 3.4 + phase + i * 1.3) * amp
            );
          }
          posAttr.needsUpdate = true;
        });

        const pAttr = particleGeo.getAttribute(
          "position"
        ) as THREE.BufferAttribute;
        for (let i = 0; i < particleCount; i++) {
          const seed = particleSeeds[i];
          seed.t = (seed.t + delta * seed.speed) % 1;
          const x = -3.75 + seed.t * 2.95;
          const funnel = 1 - seed.t * 0.78;
          const jitter = Math.sin(elapsed * 5 + i) * 0.11 * funnel;
          pAttr.setXYZ(
            i,
            x,
            seed.yBase * funnel + jitter,
            seed.zBase * funnel
          );
        }
        pAttr.needsUpdate = true;

        pulses.forEach(({ mesh, speed, offset }) => {
          const progress = (elapsed * speed * 0.35 + offset) % 1;
          mesh.position.x = 0.88 + progress * (beamLength - 0.2);
        });
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      matsRef.current = null;
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (!webglReady) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden opacity-60"
      >
        <svg viewBox="0 0 1200 700" className="w-full h-full object-cover">
          <defs>
            <pattern
              id="hudGridFallback"
              width="48"
              height="48"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 48 0 L 0 0 0 48"
                fill="none"
                stroke="var(--accent)"
                strokeOpacity="0.16"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="1200" height="700" fill="url(#hudGridFallback)" />
          <polygon
            points="860,170 965,375 755,375"
            fill="var(--glass)"
            stroke="var(--accent)"
            strokeWidth="2"
          />
          <line x1="920" y1="250" x2="1180" y2="250" stroke="var(--accent)" strokeWidth="2.5" />
          <line x1="936" y1="295" x2="1180" y2="295" stroke="var(--signal)" strokeWidth="2.5" />
          <line x1="950" y1="340" x2="1180" y2="340" stroke="var(--ink)" strokeWidth="2" />
        </svg>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      aria-label="Full-bleed interactive 3D Spatial Coordinate Grid and Governance Prism"
      className="pointer-events-none absolute inset-0 w-full h-full overflow-hidden"
    />
  );
}
