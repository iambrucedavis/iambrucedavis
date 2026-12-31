"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { usePortfolio } from "./PortfolioContext";

interface ThemePalette {
  wireframe: number;
  frosted: number;
  lattice: number;
  chaosLine: number;
  chaosParticle: number;
  beam1: number;
  beam2: number;
  beam3: number;
}

function getPalette(theme: "daylight" | "night"): ThemePalette {
  if (theme === "night") {
    return {
      wireframe: 0xccff00, // Acid Volt
      frosted: 0x1b1e25,
      lattice: 0xff2a5f, // Cyber Crimson internal lattice
      chaosLine: 0xff2a5f,
      chaosParticle: 0x9ca0a8,
      beam1: 0xccff00, // Taxonomy (Acid Volt)
      beam2: 0x00e5ff, // Signal (Precision Cyan)
      beam3: 0xf4f3ee, // Provenance (Paper White)
    };
  }
  return {
    wireframe: 0x111214, // Architectural Ink
    frosted: 0xe5e2d9,
    lattice: 0x0047ff, // Cobalt Blueprint internal lattice
    chaosLine: 0xff3b00, // Acid Vermilion raw chaos
    chaosParticle: 0x4a4d52,
    beam1: 0xff3b00, // Taxonomy (Acid Vermilion)
    beam2: 0x0047ff, // Signal (Cobalt Blueprint)
    beam3: 0x111214, // Provenance (Architectural Ink)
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

export function GovernancePrismCanvas() {
  const { theme, lens } = usePortfolio();
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglReady, setWebglReady] = useState<boolean>(true);

  // Live reactive refs read by the 60fps loop without recreating the WebGL context
  const themeRef = useRef(theme);
  const lensRef = useRef(lens);
  const pointerRef = useRef({ x: 0, y: 0 });
  const materialsRef = useRef<{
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
    const mats = materialsRef.current;
    if (!mats) return;
    const p = getPalette(theme);
    mats.prismWire.color.setHex(p.wireframe);
    mats.prismSolid.color.setHex(p.frosted);
    mats.prismSolid.opacity = theme === "night" ? 0.34 : 0.45;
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

    const palette = getPalette(themeRef.current);
    const width = container.clientWidth || 520;
    const height = container.clientHeight || 380;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.35, 7.6);

    const disposables: { dispose: () => void }[] = [];

    // Subtle crisp lighting for frosted prism facets
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 0.7);
    rimLight.position.set(-5, -3, 3);
    scene.add(rimLight);

    // Master interactive rig tilted smoothly by pointer
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    // Center Governance Prism group (rotates 180° on lens switch)
    const prismGroup = new THREE.Group();
    stageGroup.add(prismGroup);

    // 1. Frosted Translucent Geometric Prism (3-sided triangular architectural prism)
    const prismGeo = new THREE.CylinderGeometry(1.18, 1.18, 2.35, 3, 1);
    prismGeo.rotateY(Math.PI / 6);
    disposables.push(prismGeo);

    const prismSolid = new THREE.MeshPhysicalMaterial({
      color: palette.frosted,
      transparent: true,
      opacity: themeRef.current === "night" ? 0.34 : 0.45,
      roughness: 0.25,
      metalness: 0.08,
      transmission: 0.25,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    disposables.push(prismSolid);

    const prismMesh = new THREE.Mesh(prismGeo, prismSolid);
    prismGroup.add(prismMesh);

    // Crisp outer architectural wireframe
    const prismEdgesGeo = new THREE.EdgesGeometry(prismGeo);
    disposables.push(prismEdgesGeo);
    const prismWire = new THREE.LineBasicMaterial({
      color: palette.wireframe,
      transparent: true,
      opacity: 0.92,
    });
    disposables.push(prismWire);
    const prismWireframe = new THREE.LineSegments(prismEdgesGeo, prismWire);
    prismGroup.add(prismWireframe);

    // 2. Internal Structural Lattice (revealed sharply when rotating 180° to Architect view)
    const latticeGroup = new THREE.Group();
    prismGroup.add(latticeGroup);

    const octaGeo = new THREE.OctahedronGeometry(0.68, 1);
    const octaEdgesGeo = new THREE.EdgesGeometry(octaGeo);
    disposables.push(octaGeo, octaEdgesGeo);

    const latticeWire = new THREE.LineBasicMaterial({
      color: palette.lattice,
      transparent: true,
      opacity: 0.85,
    });
    disposables.push(latticeWire);
    const latticeMesh = new THREE.LineSegments(octaEdgesGeo, latticeWire);
    latticeGroup.add(latticeMesh);

    // Inner core structural cube
    const coreGeo = new THREE.BoxGeometry(0.42, 0.42, 0.42);
    const coreEdges = new THREE.EdgesGeometry(coreGeo);
    disposables.push(coreGeo, coreEdges);

    const innerCore = new THREE.MeshBasicMaterial({
      color: palette.lattice,
      transparent: true,
      opacity: 0.25,
    });
    disposables.push(innerCore);
    const coreMesh = new THREE.Mesh(coreGeo, innerCore);
    const coreWire = new THREE.LineSegments(coreEdges, latticeWire);
    latticeGroup.add(coreMesh, coreWire);

    // 3. Left-side Chaotic Jagged Telemetry Streams ("Raw Telemetry / Shadow AI")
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
      const yOffset = ((s / (streamCount - 1)) - 0.5) * 2.15;
      const zOffset = ((s % 3) - 1) * 0.45;

      for (let i = 0; i <= segments; i++) {
        const t = i / segments; // 0 = far left (-4.1), 1 = prism left face (-0.82)
        const x = -4.1 + t * 3.28;
        const funnel = 1 - t * 0.72;
        const jag =
          i === 0 || i === segments
            ? 0
            : Math.sin(i * 2.3 + s * 1.7) * 0.38 * funnel;
        const y = yOffset * funnel + jag;
        const z = zOffset * funnel + Math.cos(i * 1.9 + s) * 0.22 * funnel;
        basePoints.push(new THREE.Vector3(x, y, z));
      }

      const geo = new THREE.BufferGeometry().setFromPoints(basePoints);
      disposables.push(geo);

      const mat = new THREE.LineBasicMaterial({
        color: s % 2 === 0 ? palette.chaosLine : palette.chaosParticle,
        transparent: true,
        opacity: s % 2 === 0 ? 0.78 : 0.45,
      });
      disposables.push(mat);
      chaosLineMats.push(mat);

      const line = new THREE.Line(geo, mat);
      stageGroup.add(line);
      chaosLines.push({
        line,
        basePoints,
        phase: s * 1.15,
        amp: 0.08 + (s % 3) * 0.04,
      });
    }

    // Animated incoming chaos particles
    const particleCount = 68;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleSeeds: { speed: number; yBase: number; zBase: number; t: number }[] =
      [];

    for (let i = 0; i < particleCount; i++) {
      const t = (i / particleCount);
      const yBase = (Math.sin(i * 12.9898) * 0.5) * 2.2;
      const zBase = (Math.cos(i * 78.233) * 0.5) * 1.2;
      particleSeeds.push({
        speed: 0.26 + (i % 5) * 0.06,
        yBase,
        zBase,
        t,
      });
      particlePositions[i * 3] = -4.1 + t * 3.3;
      particlePositions[i * 3 + 1] = yBase * (1 - t * 0.7);
      particlePositions[i * 3 + 2] = zBase * (1 - t * 0.7);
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
    const chaosParticles = new THREE.Points(particleGeo, particleMat);
    stageGroup.add(chaosParticles);

    // 4. Right-side Three Crisp Parallel Beams ("Taxonomy", "Signal", "Provenance")
    const beamYPositions = [0.68, 0.0, -0.68];
    const beamColors = [palette.beam1, palette.beam2, palette.beam3];
    const beamMats: THREE.MeshBasicMaterial[] = [];
    const beamGlowMats: THREE.MeshBasicMaterial[] = [];
    const pulseMats: THREE.MeshBasicMaterial[] = [];
    const pulses: { mesh: THREE.Mesh; speed: number; offset: number }[] = [];

    const beamLength = 3.45;
    const beamCenterX = 0.78 + beamLength / 2;

    beamYPositions.forEach((yPos, idx) => {
      // Crisp core beam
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
        opacity: 0.95,
      });
      disposables.push(coreBeamMat);
      beamMats.push(coreBeamMat);

      const coreBeam = new THREE.Mesh(coreBeamGeo, coreBeamMat);
      coreBeam.position.set(beamCenterX, yPos, 0);
      stageGroup.add(coreBeam);

      // Soft outer parallel glow
      const glowGeo = new THREE.CylinderGeometry(0.075, 0.075, beamLength, 8);
      glowGeo.rotateZ(Math.PI / 2);
      disposables.push(glowGeo);

      const glowMat = new THREE.MeshBasicMaterial({
        color: beamColors[idx],
        transparent: true,
        opacity: 0.18,
      });
      disposables.push(glowMat);
      beamGlowMats.push(glowMat);

      const glowBeam = new THREE.Mesh(glowGeo, glowMat);
      glowBeam.position.set(beamCenterX, yPos, 0);
      stageGroup.add(glowBeam);

      // Traveling signal pulse node along each beam
      const pulseGeo = new THREE.BoxGeometry(0.28, 0.07, 0.07);
      disposables.push(pulseGeo);
      const pulseMat = new THREE.MeshBasicMaterial({
        color: beamColors[idx],
      });
      disposables.push(pulseMat);
      pulseMats.push(pulseMat);

      const pulseMesh = new THREE.Mesh(pulseGeo, pulseMat);
      pulseMesh.position.set(0.85, yPos, 0);
      stageGroup.add(pulseMesh);
      pulses.push({
        mesh: pulseMesh,
        speed: 1.05 + idx * 0.14,
        offset: idx * 0.33,
      });
    });

    materialsRef.current = {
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

    // ResizeObserver for crisp responsive aspect ratio
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(1, entry.contentRect.width);
      const h = Math.max(1, entry.contentRect.height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let rafId = 0;
    let currentPrismRotY = lensRef.current === "architect" ? Math.PI : 0;
    let currentStageRotX = 0;
    let currentStageRotY = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Smooth damped 180-degree rotation on Audience Lens switch
      const targetPrismRotY = lensRef.current === "architect" ? Math.PI : 0;
      currentPrismRotY += (targetPrismRotY - currentPrismRotY) * Math.min(1, delta * 5.2);

      const idleDrift = reducedMotion ? 0 : Math.sin(elapsed * 0.65) * 0.12;
      prismGroup.rotation.y = currentPrismRotY + idleDrift;
      prismGroup.rotation.x = reducedMotion ? 0.12 : 0.12 + Math.cos(elapsed * 0.5) * 0.06;

      // Internal lattice counter-rotates subtly so Architect view feels alive
      if (!reducedMotion) {
        latticeGroup.rotation.y = -elapsed * 0.45;
        latticeGroup.rotation.z = elapsed * 0.25;
      }

      // Pointer tilt damping
      const targetX = pointerRef.current.y * 0.24;
      const targetY = pointerRef.current.x * 0.32;
      currentStageRotX += (targetX - currentStageRotX) * Math.min(1, delta * 6);
      currentStageRotY += (targetY - currentStageRotY) * Math.min(1, delta * 6);
      stageGroup.rotation.x = currentStageRotX;
      stageGroup.rotation.y = currentStageRotY;

      if (!reducedMotion) {
        // Animate chaotic jagged input lines
        chaosLines.forEach(({ line, basePoints, phase, amp }) => {
          const posAttr = line.geometry.getAttribute(
            "position"
          ) as THREE.BufferAttribute;
          for (let i = 1; i < basePoints.length - 1; i++) {
            const bp = basePoints[i];
            const jitter =
              Math.sin(elapsed * 3.4 + phase + i * 1.3) * amp;
            posAttr.setY(i, bp.y + jitter);
          }
          posAttr.needsUpdate = true;
        });

        // Animate incoming telemetry particles funneling into prism
        const pAttr = particleGeo.getAttribute(
          "position"
        ) as THREE.BufferAttribute;
        for (let i = 0; i < particleCount; i++) {
          const seed = particleSeeds[i];
          seed.t = (seed.t + delta * seed.speed) % 1;
          const x = -4.1 + seed.t * 3.32;
          const funnel = 1 - seed.t * 0.78;
          const jitter = Math.sin(elapsed * 5 + i) * 0.12 * funnel;
          pAttr.setXYZ(
            i,
            x,
            seed.yBase * funnel + jitter,
            seed.zBase * funnel
          );
        }
        pAttr.needsUpdate = true;

        // Animate outgoing parallel beam pulses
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
      materialsRef.current = null;
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    pointerRef.current = { x: nx, y: ny };
  };

  const handlePointerLeave = () => {
    pointerRef.current = { x: 0, y: 0 };
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative border border-[var(--border-strong)] bg-[var(--surface)] architectural-dots overflow-hidden flex flex-col justify-between min-h-[340px] sm:min-h-[400px]"
    >
      {/* Top Instrument Header Bar */}
      <div className="relative z-10 flex items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-elevated)]/90 px-3.5 py-2 font-mono text-[10px] tracking-[0.12em] uppercase">
        <span className="inline-flex items-center gap-2 text-[var(--ink)] font-semibold">
          <span
            className="h-1.5 w-1.5 bg-[var(--accent)]"
            aria-hidden="true"
          />
          <span>GOVERNANCE PRISM // 3D TELEMETRY</span>
        </span>
        <span className="text-[var(--muted)]">
          ROT:{" "}
          <span className="text-[var(--accent)] font-semibold">
            {lens === "executive" ? "000°" : "180°"}
          </span>
        </span>
      </div>

      {/* 3D WebGL Mount or Fallback */}
      <div className="relative flex-1 min-h-[260px] sm:min-h-[310px]">
        {webglReady ? (
          <div
            ref={mountRef}
            className="absolute inset-0 w-full h-full"
            aria-label="Interactive 3D Governance Prism transforming chaotic raw telemetry into structured Taxonomy, Signal, and Provenance beams"
          />
        ) : (
          /* Clean SVG Architectural Fallback if WebGL is unavailable */
          <div className="absolute inset-0 flex items-center justify-center p-6">
            <svg
              viewBox="0 0 420 220"
              className="w-full h-full max-w-[400px]"
              role="img"
              aria-label="Governance Prism Schematic"
            >
              <polyline
                points="15,50 65,78 105,60 155,102"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.5"
              />
              <polyline
                points="15,115 70,92 115,132 155,112"
                fill="none"
                stroke="var(--muted)"
                strokeWidth="1.5"
              />
              <polyline
                points="15,175 80,145 118,162 155,124"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.5"
              />
              <polygon
                points="210,36 276,174 144,174"
                fill="var(--surface-elevated)"
                fillOpacity="0.65"
                stroke="var(--ink)"
                strokeWidth="2"
              />
              <polygon
                points="210,74 242,146 178,146"
                fill="none"
                stroke="var(--accent-secondary)"
                strokeWidth="1.5"
                strokeDasharray="3 3"
              />
              <line x1="252" y1="84" x2="405" y2="84" stroke="var(--accent)" strokeWidth="2.5" />
              <line x1="262" y1="114" x2="405" y2="114" stroke="var(--accent-secondary)" strokeWidth="2.5" />
              <line x1="272" y1="144" x2="405" y2="144" stroke="var(--ink)" strokeWidth="2.5" />
            </svg>
          </div>
        )}

        {/* Overlaid Left / Right Architectural Axis Labels */}
        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between font-mono text-[9px] sm:text-[10px] tracking-[0.11em] uppercase">
          <div className="border border-[var(--border-strong)] bg-[var(--bg)]/88 px-2 py-1 text-[var(--muted)]">
            <span className="text-[var(--accent)] font-semibold">IN //</span>{" "}
            RAW TELEMETRY
            <span className="block text-[8px] opacity-80">SHADOW AI SPRAWL</span>
          </div>

          <div className="border border-[var(--border-strong)] bg-[var(--bg)]/88 px-2 py-1 text-right text-[var(--ink)]">
            <span className="text-[var(--accent-secondary)] font-semibold">
              OUT //
            </span>{" "}
            STRUCTURED
            <span className="block text-[8px] text-[var(--muted)]">
              01 TAXONOMY · 02 SIGNAL · 03 PROVENANCE
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Readout Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] bg-[var(--surface-elevated)]/90 px-3.5 py-2 font-mono text-[9px] sm:text-[10px] tracking-[0.1em] uppercase text-[var(--muted)]">
        <span>
          LATTICE:{" "}
          <span className="text-[var(--ink)] font-semibold">
            {lens === "executive" ? "EXECUTIVE FACADE" : "INTERNAL ARCHITECTURE"}
          </span>
        </span>
        <span>MOVE POINTER TO TILT · SWITCH LENS TO ROTATE 180°</span>
      </div>
    </div>
  );
}
