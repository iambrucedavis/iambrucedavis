"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { ShieldAlert, ShieldCheck } from "lucide-react";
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

const NODE_LABELS = [
  "ENTRA SP",
  "GCP RAG",
  "MCP FS/*",
  "LEDGER SQL",
  "VAULT LEASE",
  "AUDIT LOG",
];

export function TopologyCanvas() {
  const { theme, triggerClick } = usePortfolio();
  const mountRef = useRef<HTMLDivElement>(null);
  const [contained, setContained] = useState<boolean>(true);
  const [webglReady, setWebglReady] = useState<boolean>(true);

  const containedRef = useRef(contained);
  const themeRef = useRef(theme);
  const pointerRef = useRef({ x: 0, y: 0 });
  const matsRef = useRef<{
    coreMat: THREE.MeshBasicMaterial;
    cageMat: THREE.LineBasicMaterial;
    safeEdgeMat: THREE.LineBasicMaterial;
    riskEdgeMat: THREE.LineBasicMaterial;
    nodeMats: THREE.MeshBasicMaterial[];
  } | null>(null);

  useEffect(() => {
    containedRef.current = contained;
  }, [contained]);

  useEffect(() => {
    themeRef.current = theme;
    const mats = matsRef.current;
    if (!mats) return;
    const isMidnight = theme === "midnight";
    mats.coreMat.color.setHex(isMidnight ? 0x00f0ff : 0x0057ff);
    mats.cageMat.color.setHex(isMidnight ? 0x00f0ff : 0x0057ff);
    mats.safeEdgeMat.color.setHex(isMidnight ? 0xccff00 : 0x0057ff);
    mats.riskEdgeMat.color.setHex(isMidnight ? 0xff4d6d : 0xff3b00);
    mats.nodeMats.forEach((m, i) => {
      const isHighRisk = i < 3;
      m.color.setHex(
        isHighRisk
          ? isMidnight
            ? 0xff4d6d
            : 0xff3b00
          : isMidnight
            ? 0xf1f5f9
            : 0x0b0f17
      );
    });
  }, [theme]);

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

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 280;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.25, 5.4);

    const disposables: { dispose: () => void }[] = [];
    const cluster = new THREE.Group();
    scene.add(cluster);

    const isMidnight = themeRef.current === "midnight";

    const coreGeo = new THREE.OctahedronGeometry(0.42, 0);
    const coreMat = new THREE.MeshBasicMaterial({
      color: isMidnight ? 0x00f0ff : 0x0057ff,
      wireframe: true,
    });
    disposables.push(coreGeo, coreMat);
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    cluster.add(coreMesh);

    const cageGeo = new THREE.IcosahedronGeometry(1.48, 1);
    const cageEdges = new THREE.EdgesGeometry(cageGeo);
    const cageMat = new THREE.LineBasicMaterial({
      color: isMidnight ? 0x00f0ff : 0x0057ff,
      transparent: true,
      opacity: 0.52,
    });
    disposables.push(cageGeo, cageEdges, cageMat);
    const cageMesh = new THREE.LineSegments(cageEdges, cageMat);
    cluster.add(cageMesh);

    const safeEdgeMat = new THREE.LineBasicMaterial({
      color: isMidnight ? 0xccff00 : 0x0057ff,
      transparent: true,
      opacity: 0.82,
    });
    const riskEdgeMat = new THREE.LineBasicMaterial({
      color: isMidnight ? 0xff4d6d : 0xff3b00,
      transparent: true,
      opacity: 0.88,
    });
    disposables.push(safeEdgeMat, riskEdgeMat);

    const nodeDirections = [
      new THREE.Vector3(1.0, 0.55, 0.35).normalize(),
      new THREE.Vector3(-0.95, 0.65, -0.25).normalize(),
      new THREE.Vector3(0.45, -0.95, 0.45).normalize(),
      new THREE.Vector3(-0.8, -0.6, 0.55).normalize(),
      new THREE.Vector3(0.3, 0.85, -0.8).normalize(),
      new THREE.Vector3(-0.2, -0.4, -0.95).normalize(),
    ];

    const nodeGeo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
    disposables.push(nodeGeo);

    const nodeMats: THREE.MeshBasicMaterial[] = [];
    const satellites: {
      mesh: THREE.Mesh;
      line: THREE.Line;
      dir: THREE.Vector3;
      isHighRisk: boolean;
      currentRadius: number;
    }[] = [];

    nodeDirections.forEach((dir, i) => {
      const isHighRisk = i < 3;
      const mat = new THREE.MeshBasicMaterial({
        color: isHighRisk
          ? isMidnight
            ? 0xff4d6d
            : 0xff3b00
          : isMidnight
            ? 0xf1f5f9
            : 0x0b0f17,
      });
      disposables.push(mat);
      nodeMats.push(mat);

      const mesh = new THREE.Mesh(nodeGeo, mat);
      const startRadius = containedRef.current ? 1.05 : isHighRisk ? 1.92 : 1.35;
      mesh.position.copy(dir).multiplyScalar(startRadius);
      cluster.add(mesh);

      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        mesh.position.clone(),
      ]);
      disposables.push(lineGeo);
      const line = new THREE.Line(
        lineGeo,
        containedRef.current ? safeEdgeMat : isHighRisk ? riskEdgeMat : safeEdgeMat
      );
      cluster.add(line);

      satellites.push({
        mesh,
        line,
        dir,
        isHighRisk,
        currentRadius: startRadius,
      });
    });

    matsRef.current = {
      coreMat,
      cageMat,
      safeEdgeMat,
      riskEdgeMat,
      nodeMats,
    };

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
    let cageScale = containedRef.current ? 0.92 : 1.48;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      const isContained = containedRef.current;

      const targetCageScale = isContained ? 0.92 : 1.48;
      cageScale += (targetCageScale - cageScale) * Math.min(1, delta * 5.5);
      cageMesh.scale.setScalar(cageScale);
      cageMat.opacity = isContained ? 0.62 : 0.22;

      satellites.forEach((sat, idx) => {
        const targetR = isContained
          ? 1.02
          : sat.isHighRisk
            ? 1.92 + Math.sin(elapsed * 2.4 + idx) * 0.08
            : 1.38;
        sat.currentRadius +=
          (targetR - sat.currentRadius) * Math.min(1, delta * 5.5);
        sat.mesh.position.copy(sat.dir).multiplyScalar(sat.currentRadius);

        const pos = sat.line.geometry.getAttribute(
          "position"
        ) as THREE.BufferAttribute;
        pos.setXYZ(
          1,
          sat.mesh.position.x,
          sat.mesh.position.y,
          sat.mesh.position.z
        );
        pos.needsUpdate = true;

        sat.line.material =
          isContained || !sat.isHighRisk ? safeEdgeMat : riskEdgeMat;
      });

      if (!reducedMotion) {
        cluster.rotation.y += delta * (isContained ? 0.35 : 0.58);
        coreMesh.rotation.x = elapsed * 0.7;
      }

      cluster.rotation.x +=
        (pointerRef.current.y * 0.45 - cluster.rotation.x) *
        Math.min(1, delta * 5);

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

  const toggleContainment = () => {
    triggerClick("toggle");
    setContained((c) => !c);
  };

  return (
    <div
      data-no-tilt="true"
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
          y: ((e.clientY - rect.top) / rect.height) * 2 - 1,
        };
      }}
      onPointerLeave={() => {
        pointerRef.current = { x: 0, y: 0 };
      }}
      className="glass-recessed rounded-2xl overflow-hidden flex flex-col justify-between h-full min-h-[400px] sm:min-h-[420px]"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-[var(--glass-border)]">
        <div className="flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.1em] uppercase text-[var(--ink)]">
          <span
            className="h-2 w-2 rounded-full led-accent shrink-0"
            aria-hidden="true"
          />
          <span>NHI 3D BLAST-RADIUS TOPOLOGY</span>
        </div>

        <button
          type="button"
          onClick={toggleContainment}
          aria-pressed={contained}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] font-bold tracking-[0.08em] uppercase cursor-pointer transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-[1px] ${
            contained
              ? "bg-[var(--accent)] text-[var(--accent-ink)] shadow-[var(--accent-glow)]"
              : "bg-[var(--signal)] text-[var(--signal-ink)] shadow-[var(--signal-glow)]"
          }`}
        >
          {contained ? (
            <>
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              <span>CONTAINED</span>
            </>
          ) : (
            <>
              <ShieldAlert className="h-3 w-3" aria-hidden="true" />
              <span>UNCONTAINED</span>
            </>
          )}
        </button>
      </div>

      {/* 3D Node Cluster Viewport */}
      <div className="relative flex-1 min-h-[250px] overflow-hidden">
        {webglReady ? (
          <div
            ref={mountRef}
            className="absolute inset-0 w-full h-full"
            aria-label="Interactive 3D Non-Human Identity node cluster illustrating blast-radius containment"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <svg viewBox="0 0 220 220" className="w-48 h-48">
              <circle
                cx="110"
                cy="110"
                r={contained ? "58" : "92"}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <circle cx="110" cy="110" r="14" fill="var(--signal)" />
            </svg>
          </div>
        )}

        {/* Corner HUD Pills */}
        <div className="pointer-events-none absolute top-3 left-3 glass-panel rounded-full px-2.5 py-1 font-mono text-[9px] tracking-[0.1em] uppercase">
          <span className="text-[var(--muted)]">STATE: </span>
          <span
            className={
              contained
                ? "text-[var(--accent)] font-bold"
                : "text-[var(--signal)] font-bold"
            }
          >
            {contained ? "LEAST-PRIVILEGE CAGE" : "WILDCARD ESCALATION"}
          </span>
        </div>

        <div className="pointer-events-none absolute bottom-3 right-3 glass-panel rounded-full px-2.5 py-1 font-mono text-[9px] tracking-[0.1em] uppercase text-[var(--muted)]">
          EXPOSED EDGES:{" "}
          <span className="text-[var(--ink)] font-bold">
            {contained ? "0 / 6" : "3 / 6 CRIT"}
          </span>
        </div>
      </div>

      {/* Node Legend Footer */}
      <div className="px-4 py-3 border-t border-[var(--glass-border)] space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {NODE_LABELS.map((label, idx) => (
            <span
              key={label}
              className={`rounded-full px-2 py-0.5 font-mono text-[9px] tracking-[0.08em] uppercase border ${
                !contained && idx < 3
                  ? "border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)] font-bold"
                  : "border-[var(--glass-border)] bg-[var(--glass)] text-[var(--muted)]"
              }`}
            >
              {label}
            </span>
          ))}
        </div>
        <div className="font-mono text-[9px] tracking-[0.08em] uppercase text-[var(--muted)]">
          TOGGLE CONTAINMENT TO SIMULATE GLASSBOX SCOPE DOWNSCOPE
        </div>
      </div>
    </div>
  );
}
