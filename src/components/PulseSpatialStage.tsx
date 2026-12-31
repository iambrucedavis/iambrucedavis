"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { ShieldCheck, ShieldAlert, Radio, Lock, Cpu, KeyRound, FileWarning, Database, Headset } from "lucide-react";
import type { SurfaceTheme } from "@/data/portfolio";
import {
  deriveStageTopology,
  type EdgeVisualState,
  type NodeVisualState,
  type PulseCampaign,
} from "@/lib/pulse";

interface PulseSpatialStageProps {
  campaign: PulseCampaign;
  stepIndex: number;
  segmentProgress: number;
  theme: SurfaceTheme;
  compact?: boolean;
  onSelectNode?: (nodeIndex: number) => void;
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

const NODE_X: [number, number, number] = [-3.0, 0, 3.0];
const NODE_Y_BASE = 0.24;

function NodeIcon({
  id,
  type,
  className,
}: {
  id: string;
  type: string;
  className?: string;
}) {
  if (id === "user" || type === "identity") {
    return <KeyRound className={className} aria-hidden="true" />;
  }
  if (id === "doc") {
    return <FileWarning className={className} aria-hidden="true" />;
  }
  if (id === "helpdesk") {
    return <Headset className={className} aria-hidden="true" />;
  }
  if (type === "target" || id === "vault" || id === "cloud" || id === "mcp") {
    return <Database className={className} aria-hidden="true" />;
  }
  return <Cpu className={className} aria-hidden="true" />;
}

function getNodeStatusCopy(state: NodeVisualState): string {
  switch (state) {
    case "critical":
      return "CRITICAL";
    case "compromised":
      return "COMPROMISED";
    case "locked":
      return "SHIELDED";
    case "active-secure":
      return "MONITORED";
    default:
      return "SECURE";
  }
}

export function PulseSpatialStage({
  campaign,
  stepIndex,
  segmentProgress,
  theme,
  compact = false,
  onSelectNode,
}: PulseSpatialStageProps) {
  const isXray = theme === "dark";
  const step = campaign.timeline[stepIndex] ?? campaign.timeline[0];
  const topology = deriveStageTopology(campaign, stepIndex);

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<(HTMLButtonElement | null)[]>([null, null, null]);
  const edgeTagRefs = useRef<(HTMLDivElement | null)[]>([null, null]);

  const [webglReady, setWebglReady] = useState<boolean>(true);
  const [hoveredNode, setHoveredNode] = useState<number | null>(null);

  // Refs synced to RAF loop so Three.js runs continuously at 60fps without recreating the scene
  const stateRef = useRef({
    theme,
    stepStatus: step.status,
    nodeStates: topology.nodeStates,
    edgeStates: topology.edgeStates,
    activeNodeIndex: topology.activeNodeIndex,
    activeEdgeIndex: topology.activeEdgeIndex,
    segmentProgress,
    hoveredNode,
    pointer: { x: 0, y: 0 },
  });

  useEffect(() => {
    stateRef.current.theme = theme;
    stateRef.current.stepStatus = step.status;
    stateRef.current.nodeStates = topology.nodeStates;
    stateRef.current.edgeStates = topology.edgeStates;
    stateRef.current.activeNodeIndex = topology.activeNodeIndex;
    stateRef.current.activeEdgeIndex = topology.activeEdgeIndex;
    stateRef.current.segmentProgress = segmentProgress;
    stateRef.current.hoveredNode = hoveredNode;
  }, [
    theme,
    step.status,
    topology.nodeStates,
    topology.edgeStates,
    topology.activeNodeIndex,
    topology.activeEdgeIndex,
    segmentProgress,
    hoveredNode,
  ]);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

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

    let width = host.clientWidth || 800;
    let height = host.clientHeight || 360;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);

    const updateCameraFraming = (w: number, h: number) => {
      const aspect = Math.max(0.6, w / Math.max(1, h));
      // Keep the 3 nodes spanning [-3.0, +3.0] framed generously across narrow & wide screens
      const targetHalfWidth = 4.55;
      const vFovRad = (camera.fov * Math.PI) / 180;
      const hFovRad = 2 * Math.atan(Math.tan(vFovRad / 2) * aspect);
      const distForWidth = targetHalfWidth / Math.tan(hFovRad / 2);
      const distForHeight = 3.1 / Math.tan(vFovRad / 2);
      camera.position.z = Math.max(6.8, Math.min(14.5, Math.max(distForWidth, distForHeight)));
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    };
    updateCameraFraming(width, height);

    const disposables: { dispose: () => void }[] = [];
    const root = new THREE.Group();
    scene.add(root);

    // Subtle spatial horizon plane (illuminated as Tactical Gold X-Ray grid in Dark Mode)
    const gridGroup = new THREE.Group();
    gridGroup.position.set(0, -1.35, -0.35);
    root.add(gridGroup);

    const gridPoints: THREE.Vector3[] = [];
    for (let x = -5.5; x <= 5.5; x += 0.75) {
      gridPoints.push(new THREE.Vector3(x, 0, -2.2), new THREE.Vector3(x, 0, 2.2));
    }
    for (let z = -2.2; z <= 2.2; z += 0.75) {
      gridPoints.push(new THREE.Vector3(-5.5, 0, z), new THREE.Vector3(5.5, 0, z));
    }
    const horizonGeo = new THREE.BufferGeometry().setFromPoints(gridPoints);
    const horizonMat = new THREE.LineBasicMaterial({
      color: 0xeab308,
      transparent: true,
      opacity: 0.12,
    });
    disposables.push(horizonGeo, horizonMat);
    const horizonGrid = new THREE.LineSegments(horizonGeo, horizonMat);
    gridGroup.add(horizonGrid);

    // X-Ray Vertical Sightlines & Reticle Guides (elevated in Obsidian X-Ray mode)
    const sightlineMats: THREE.LineBasicMaterial[] = [];
    const sightlines: THREE.Line[] = [];
    NODE_X.forEach((nx) => {
      const sGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(nx, -1.35, 0),
        new THREE.Vector3(nx, NODE_Y_BASE - 0.85, 0),
      ]);
      const sMat = new THREE.LineBasicMaterial({
        color: 0xeab308,
        transparent: true,
        opacity: 0.2,
      });
      disposables.push(sGeo, sMat);
      const sLine = new THREE.Line(sGeo, sMat);
      root.add(sLine);
      sightlines.push(sLine);
      sightlineMats.push(sMat);
    });

    // Horizontal X-Ray Sightline Rail behind nodes
    const railGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-4.2, NODE_Y_BASE, -0.7),
      new THREE.Vector3(4.2, NODE_Y_BASE, -0.7),
    ]);
    const railMat = new THREE.LineBasicMaterial({
      color: 0xeab308,
      transparent: true,
      opacity: 0.14,
    });
    disposables.push(railGeo, railMat);
    root.add(new THREE.Line(railGeo, railMat));

    // Build 3 Architectural Spatial Nodes
    interface NodeRig {
      group: THREE.Group;
      coreMesh: THREE.Mesh;
      coreMat: THREE.MeshBasicMaterial;
      wireLines: THREE.LineSegments;
      wireMat: THREE.LineBasicMaterial;
      orbitRing: THREE.Mesh;
      orbitMat: THREE.MeshBasicMaterial;
      shockRing: THREE.Mesh;
      shockMat: THREE.MeshBasicMaterial;
      shieldGroup: THREE.Group;
      shieldEmeraldMat: THREE.MeshBasicMaterial;
      shieldSlateMat: THREE.LineBasicMaterial;
      shieldAuraMat: THREE.MeshBasicMaterial;
      shieldScale: number;
      currentScale: number;
      basePos: THREE.Vector3;
    }

    const nodeRigs: NodeRig[] = NODE_X.map((nx, idx) => {
      const group = new THREE.Group();
      const basePos = new THREE.Vector3(nx, NODE_Y_BASE, 0);
      group.position.copy(basePos);
      root.add(group);

      // Distinct architectural polyhedra per stage role
      const coreGeo =
        idx === 0
          ? new THREE.OctahedronGeometry(0.42, 0)
          : idx === 1
            ? new THREE.BoxGeometry(0.56, 0.56, 0.56)
            : new THREE.IcosahedronGeometry(0.46, 0);
      const coreMat = new THREE.MeshBasicMaterial({
        color: 0x2563eb,
        transparent: true,
        opacity: 0.18,
      });
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      group.add(coreMesh);

      const shellGeo =
        idx === 0
          ? new THREE.OctahedronGeometry(0.68, 0)
          : idx === 1
            ? new THREE.OctahedronGeometry(0.7, 1)
            : new THREE.IcosahedronGeometry(0.74, 0);
      const wireGeo = new THREE.EdgesGeometry(shellGeo);
      const wireMat = new THREE.LineBasicMaterial({
        color: 0x2563eb,
        transparent: true,
        opacity: 0.92,
      });
      const wireLines = new THREE.LineSegments(wireGeo, wireMat);
      group.add(wireLines);

      // Equatorial Orbital Ring
      const orbitGeo = new THREE.TorusGeometry(0.92, 0.015, 10, 64);
      const orbitMat = new THREE.MeshBasicMaterial({
        color: 0x2563eb,
        transparent: true,
        opacity: 0.55,
      });
      const orbitRing = new THREE.Mesh(orbitGeo, orbitMat);
      orbitRing.rotation.x = Math.PI * 0.42;
      group.add(orbitRing);

      // Expanding Crimson Threat Shockwave Ring
      const shockGeo = new THREE.RingGeometry(0.78, 0.85, 48);
      const shockMat = new THREE.MeshBasicMaterial({
        color: 0xe11d48,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
      });
      const shockRing = new THREE.Mesh(shockGeo, shockMat);
      group.add(shockRing);

      // LOCKED DOWN Containment Shield Ring Rig (Emerald + Slate Hex Cage)
      const shieldGroup = new THREE.Group();
      shieldGroup.visible = false;
      group.add(shieldGroup);

      const shieldRingGeo = new THREE.TorusGeometry(1.06, 0.036, 12, 64);
      const shieldEmeraldMat = new THREE.MeshBasicMaterial({
        color: 0x10b981,
        transparent: true,
        opacity: 0.95,
      });
      const shieldTorus = new THREE.Mesh(shieldRingGeo, shieldEmeraldMat);
      shieldGroup.add(shieldTorus);

      const shieldHexGeo = new THREE.EdgesGeometry(
        new THREE.CylinderGeometry(1.16, 1.16, 0.16, 8, 1, true)
      );
      const shieldSlateMat = new THREE.LineBasicMaterial({
        color: 0x64748b,
        transparent: true,
        opacity: 0.85,
      });
      const shieldHex = new THREE.LineSegments(shieldHexGeo, shieldSlateMat);
      shieldHex.rotation.x = Math.PI / 2;
      shieldGroup.add(shieldHex);

      const shieldAuraGeo = new THREE.CircleGeometry(1.02, 48);
      const shieldAuraMat = new THREE.MeshBasicMaterial({
        color: 0x10b981,
        transparent: true,
        opacity: 0.08,
        side: THREE.DoubleSide,
      });
      const shieldAura = new THREE.Mesh(shieldAuraGeo, shieldAuraMat);
      shieldGroup.add(shieldAura);

      disposables.push(
        coreGeo,
        coreMat,
        shellGeo,
        wireGeo,
        wireMat,
        orbitGeo,
        orbitMat,
        shockGeo,
        shockMat,
        shieldRingGeo,
        shieldEmeraldMat,
        shieldHexGeo,
        shieldSlateMat,
        shieldAuraGeo,
        shieldAuraMat
      );

      return {
        group,
        coreMesh,
        coreMat,
        wireLines,
        wireMat,
        orbitRing,
        orbitMat,
        shockRing,
        shockMat,
        shieldGroup,
        shieldEmeraldMat,
        shieldSlateMat,
        shieldAuraMat,
        shieldScale: 1.55,
        currentScale: 1,
        basePos,
      };
    });

    // Build 2 Connecting Vector Conduits (0->1 and 1->2)
    interface EdgeRig {
      startX: number;
      endX: number;
      baseLineMat: THREE.LineBasicMaterial;
      attackBeam: THREE.Mesh;
      attackBeamMat: THREE.MeshBasicMaterial;
      packets: THREE.Mesh[];
      packetMat: THREE.MeshBasicMaterial;
      severGate: THREE.Group;
      severGateRingMat: THREE.MeshBasicMaterial;
      severGateSlateMat: THREE.LineBasicMaterial;
      severStub: THREE.Mesh;
      severStubMat: THREE.MeshBasicMaterial;
      gateScale: number;
    }

    const packetGeo = new THREE.OctahedronGeometry(0.085, 0);
    const beamUnitGeo = new THREE.CylinderGeometry(0.026, 0.026, 1, 10);
    beamUnitGeo.rotateZ(Math.PI / 2);
    const severRingGeo = new THREE.TorusGeometry(0.32, 0.024, 10, 32);
    const severCrossGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(0.06, 0.72, 0.44));
    disposables.push(packetGeo, beamUnitGeo, severRingGeo, severCrossGeo);

    const edgePairs: [number, number][] = [
      [NODE_X[0] + 0.88, NODE_X[1] - 0.88],
      [NODE_X[1] + 0.88, NODE_X[2] - 0.88],
    ];

    const edgeRigs: EdgeRig[] = edgePairs.map(([startX, endX]) => {
      const length = endX - startX;
      const midX = (startX + endX) / 2;

      const baseGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(startX, NODE_Y_BASE, 0),
        new THREE.Vector3(endX, NODE_Y_BASE, 0),
      ]);
      const baseLineMat = new THREE.LineBasicMaterial({
        color: 0x2563eb,
        transparent: true,
        opacity: 0.32,
      });
      disposables.push(baseGeo, baseLineMat);
      root.add(new THREE.Line(baseGeo, baseLineMat));

      // Active Vector Beam
      const attackBeamMat = new THREE.MeshBasicMaterial({
        color: 0xe11d48,
        transparent: true,
        opacity: 0,
      });
      disposables.push(attackBeamMat);
      const attackBeam = new THREE.Mesh(beamUnitGeo, attackBeamMat);
      attackBeam.position.set(midX, NODE_Y_BASE, 0);
      attackBeam.scale.set(length, 1, 1);
      root.add(attackBeam);

      // Traveling Energy Packets
      const packetMat = new THREE.MeshBasicMaterial({
        color: 0xe11d48,
        transparent: true,
        opacity: 0,
      });
      disposables.push(packetMat);
      const packets = [0, 1, 2].map(() => {
        const p = new THREE.Mesh(packetGeo, packetMat);
        p.position.set(startX, NODE_Y_BASE, 0);
        p.visible = false;
        root.add(p);
        return p;
      });

      // Containment Severance Gate (snaps closed at midpoint on LOCKED DOWN)
      const severGate = new THREE.Group();
      severGate.position.set(midX, NODE_Y_BASE, 0);
      severGate.visible = false;
      root.add(severGate);

      const severGateRingMat = new THREE.MeshBasicMaterial({
        color: 0x10b981,
        transparent: true,
        opacity: 0.9,
      });
      const gateRing = new THREE.Mesh(severRingGeo, severGateRingMat);
      gateRing.rotation.y = Math.PI / 2;
      severGate.add(gateRing);

      const severGateSlateMat = new THREE.LineBasicMaterial({
        color: 0x64748b,
        transparent: true,
        opacity: 0.85,
      });
      const gateSlate = new THREE.LineSegments(severCrossGeo, severGateSlateMat);
      severGate.add(gateSlate);

      // Severed Crimson Stub (left side of gate fading out)
      const severStubMat = new THREE.MeshBasicMaterial({
        color: 0xe11d48,
        transparent: true,
        opacity: 0,
      });
      const severStub = new THREE.Mesh(beamUnitGeo, severStubMat);
      severStub.position.set(startX + length * 0.22, NODE_Y_BASE, 0);
      severStub.scale.set(length * 0.42, 0.7, 0.7);
      root.add(severStub);

      disposables.push(severGateRingMat, severGateSlateMat, severStubMat);

      return {
        startX,
        endX,
        baseLineMat,
        attackBeam,
        attackBeamMat,
        packets,
        packetMat,
        severGate,
        severGateRingMat,
        severGateSlateMat,
        severStub,
        severStubMat,
        gateScale: 0.01,
      };
    });

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      width = Math.max(1, entry.contentRect.width);
      height = Math.max(1, entry.contentRect.height);
      renderer.setSize(width, height);
      updateCameraFraming(width, height);
    });
    resizeObserver.observe(host);

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const projVec = new THREE.Vector3();
    let rafId = 0;
    let prevTime = performance.now();
    const startTime = prevTime;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const delta = Math.min((now - prevTime) / 1000, 0.05);
      prevTime = now;
      const elapsed = (now - startTime) / 1000;

      const s = stateRef.current;
      const dark = s.theme === "dark";
      const isAlertStage =
        s.stepStatus === "COMPROMISED" || s.stepStatus === "CRITICAL";
      const isLockedStage = s.stepStatus === "LOCKED DOWN";

      // Theme Color Tokens
      const safeHex = dark ? 0xeab308 : 0x2563eb;
      const alertHex = dark ? 0xef4444 : 0xe11d48;
      const emeraldHex = dark ? 0x10b981 : 0x059669;
      const slateHex = dark ? 0x94a3b8 : 0x475569;

      // Subtle camera spatial parallax reacting to pointer
      const targetRotY = s.pointer.x * 0.14;
      const targetRotX = s.pointer.y * 0.09;
      root.rotation.y += (targetRotY - root.rotation.y) * Math.min(1, delta * 5.5);
      root.rotation.x += (targetRotX - root.rotation.x) * Math.min(1, delta * 5.5);

      // Update Horizon Grid & X-Ray Sightlines
      horizonMat.color.setHex(dark ? 0xeab308 : 0x2563eb);
      horizonMat.opacity = dark ? (isAlertStage ? 0.2 : 0.13) : 0.06;
      railMat.color.setHex(dark ? (isAlertStage ? alertHex : 0xeab308) : 0x2563eb);
      railMat.opacity = dark ? (isAlertStage ? 0.34 : 0.18) : 0.08;

      // Animate 3 Nodes
      nodeRigs.forEach((rig, idx) => {
        const nState = s.nodeStates[idx];
        const isHovered = s.hoveredNode === idx;
        const isNodeAlert = nState === "compromised" || nState === "critical";
        const isNodeLocked = nState === "locked";
        const isNodeActive = idx === s.activeNodeIndex;

        const targetColor = isNodeLocked
          ? emeraldHex
          : isNodeAlert
            ? alertHex
            : safeHex;

        rig.coreMat.color.setHex(targetColor);
        rig.coreMat.opacity = isNodeAlert
          ? 0.24 + Math.sin(elapsed * 5.2 + idx) * 0.09
          : isNodeLocked
            ? 0.22
            : isNodeActive
              ? 0.2
              : 0.11;

        rig.wireMat.color.setHex(targetColor);
        rig.wireMat.opacity = isNodeAlert || isNodeLocked || isNodeActive ? 0.96 : 0.62;

        rig.orbitMat.color.setHex(isNodeLocked ? slateHex : targetColor);
        rig.orbitMat.opacity = isNodeAlert || isNodeLocked || isNodeActive ? 0.72 : 0.3;

        // Vertical Sightline telemetry
        sightlineMats[idx].color.setHex(
          isNodeAlert ? alertHex : isNodeLocked ? emeraldHex : dark ? 0xeab308 : 0x2563eb
        );
        sightlineMats[idx].opacity = dark
          ? isNodeAlert || isNodeLocked || isNodeActive
            ? 0.62
            : 0.22
          : isNodeAlert || isNodeLocked
            ? 0.35
            : 0.12;

        // Smooth scale & buoyancy
        const targetScale = isHovered
          ? 1.12
          : nState === "critical"
            ? 1.1 + Math.sin(elapsed * 4.5) * 0.04
            : isNodeActive || isNodeLocked
              ? 1.06
              : 0.94;
        rig.currentScale +=
          (targetScale - rig.currentScale) * Math.min(1, delta * 7);
        rig.group.scale.setScalar(rig.currentScale);

        const floatY = reducedMotion ? 0 : Math.sin(elapsed * 1.4 + idx * 1.6) * 0.06;
        rig.group.position.set(rig.basePos.x, rig.basePos.y + floatY, 0);

        if (!reducedMotion) {
          const rotSpeed = isNodeAlert ? 1.15 : isNodeLocked ? 0.22 : 0.42;
          rig.coreMesh.rotation.y += delta * rotSpeed;
          rig.coreMesh.rotation.x += delta * rotSpeed * 0.6;
          rig.wireLines.rotation.y -= delta * rotSpeed * 0.65;
          rig.wireLines.rotation.z += delta * rotSpeed * 0.3;
          rig.orbitRing.rotation.z += delta * (isNodeAlert ? 1.4 : 0.45);
        }

        // Pulsing Crimson Shockwave Ring
        if (isNodeAlert && (isNodeActive || nState === "critical")) {
          const wave = (elapsed * (nState === "critical" ? 1.2 : 0.85) + idx * 0.33) % 1;
          rig.shockRing.visible = true;
          rig.shockRing.scale.setScalar(0.95 + wave * 0.95);
          rig.shockMat.color.setHex(alertHex);
          rig.shockMat.opacity = (1 - wave) * 0.55;
        } else {
          rig.shockRing.visible = false;
          rig.shockMat.opacity = 0;
        }

        // LOCKED DOWN Emerald + Slate Containment Shield Ring snapping around target node
        if (isNodeLocked) {
          rig.shieldGroup.visible = true;
          rig.shieldScale += (1.0 - rig.shieldScale) * Math.min(1, delta * 10);
          rig.shieldGroup.scale.setScalar(rig.shieldScale);
          rig.shieldEmeraldMat.color.setHex(emeraldHex);
          rig.shieldSlateMat.color.setHex(slateHex);
          rig.shieldAuraMat.color.setHex(emeraldHex);
          rig.shieldAuraMat.opacity = 0.09 + Math.sin(elapsed * 2.4) * 0.03;
          if (!reducedMotion) {
            rig.shieldGroup.rotation.z = elapsed * 0.35;
          }
        } else {
          rig.shieldGroup.visible = false;
          rig.shieldScale = 1.65;
        }
      });

      // Animate 2 Connecting Vector Edges
      edgeRigs.forEach((edge, eIdx) => {
        const eState: EdgeVisualState = s.edgeStates[eIdx];
        const totalLen = edge.endX - edge.startX;

        edge.baseLineMat.color.setHex(
          eState === "severed"
            ? slateHex
            : eState === "attack" || eState === "residual"
              ? alertHex
              : safeHex
        );
        edge.baseLineMat.opacity =
          eState === "severed" ? 0.25 : eState === "idle" ? (dark ? 0.35 : 0.28) : 0.45;

        if (eState === "attack" || eState === "residual") {
          const isPrimary = eState === "attack";
          const fillRatio = isPrimary
            ? Math.max(0.28, Math.min(1, 0.28 + s.segmentProgress * 0.72))
            : 1;
          const beamLen = totalLen * fillRatio;

          edge.attackBeam.visible = true;
          edge.attackBeam.position.set(edge.startX + beamLen / 2, NODE_Y_BASE, 0);
          const pulseThick = isPrimary
            ? 1.15 + Math.sin(elapsed * 8.5) * 0.35
            : 0.75;
          edge.attackBeam.scale.set(beamLen, pulseThick, pulseThick);
          edge.attackBeamMat.color.setHex(alertHex);
          edge.attackBeamMat.opacity = isPrimary ? 0.92 : 0.42;

          edge.packetMat.color.setHex(dark ? 0xfca5a5 : alertHex);
          edge.packetMat.opacity = isPrimary ? 0.98 : 0.45;

          edge.packets.forEach((pkt, pIdx) => {
            pkt.visible = true;
            const speed = isPrimary ? 0.95 : 0.42;
            const t = reducedMotion
              ? (pIdx + 1) / 4
              : (elapsed * speed + pIdx / edge.packets.length) % 1;
            const clampedT = Math.min(fillRatio, t);
            pkt.position.set(
              edge.startX + clampedT * totalLen,
              NODE_Y_BASE + Math.sin(t * Math.PI * 2) * (isPrimary ? 0.04 : 0),
              0.08
            );
            pkt.rotation.y = elapsed * 3.5 + pIdx;
            pkt.rotation.z = elapsed * 2.5;
            pkt.scale.setScalar(isPrimary ? 1.15 : 0.72);
          });

          edge.severGate.visible = false;
          edge.gateScale = 0.05;
          edge.severStub.visible = false;
        } else if (eState === "severed" && isLockedStage) {
          edge.attackBeam.visible = false;
          edge.packets.forEach((p) => {
            p.visible = false;
          });

          // Containment Gate snaps closed, severing the crimson beam
          edge.severGate.visible = true;
          edge.gateScale += (1.0 - edge.gateScale) * Math.min(1, delta * 11);
          edge.severGate.scale.setScalar(edge.gateScale);
          edge.severGateRingMat.color.setHex(emeraldHex);
          edge.severGateSlateMat.color.setHex(slateHex);
          if (!reducedMotion) {
            edge.severGate.rotation.x = elapsed * 0.65 * (eIdx === 0 ? 1 : -1);
          }

          // Faded severed crimson stub stopped short of the containment gate
          edge.severStub.visible = true;
          edge.severStubMat.color.setHex(alertHex);
          edge.severStubMat.opacity = 0.24;
        } else {
          // Calm SECURE baseline flow packet (cobalt in light, gold in dark)
          edge.attackBeam.visible = false;
          edge.severGate.visible = false;
          edge.gateScale = 0.05;
          edge.severStub.visible = false;

          edge.packetMat.color.setHex(safeHex);
          edge.packetMat.opacity = dark ? 0.62 : 0.45;
          edge.packets.forEach((pkt, pIdx) => {
            pkt.visible = pIdx === 0;
            if (pIdx === 0) {
              const t = reducedMotion ? 0.5 : (elapsed * 0.28 + eIdx * 0.5) % 1;
              pkt.position.set(edge.startX + t * totalLen, NODE_Y_BASE, 0.04);
              pkt.scale.setScalar(0.62);
              pkt.rotation.y = elapsed * 1.4;
            }
          });
        }
      });

      renderer.render(scene, camera);

      // Project 3D node positions to 2D DOM overlay coordinates for crisp floating labels
      nodeRigs.forEach((rig, idx) => {
        const el = labelRefs.current[idx];
        if (!el) return;
        projVec.set(rig.basePos.x, rig.basePos.y - 1.15, 0);
        projVec.applyMatrix4(root.matrixWorld);
        projVec.project(camera);
        const px = (projVec.x * 0.5 + 0.5) * width;
        const py = (-projVec.y * 0.5 + 0.5) * height;
        el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, 0)`;
      });

      edgeRigs.forEach((edge, eIdx) => {
        const el = edgeTagRefs.current[eIdx];
        if (!el) return;
        projVec.set((edge.startX + edge.endX) / 2, NODE_Y_BASE + 0.58, 0);
        projVec.applyMatrix4(root.matrixWorld);
        projVec.project(camera);
        const px = (projVec.x * 0.5 + 0.5) * width;
        const py = (-projVec.y * 0.5 + 0.5) * height;
        el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%)`;
      });
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  const isAlert = step.status === "COMPROMISED" || step.status === "CRITICAL";
  const isLocked = step.status === "LOCKED DOWN";

  const statusPillClass = isLocked
    ? "border-[var(--contained)] bg-[var(--contained-soft)] text-[var(--contained)]"
    : isAlert
      ? "border-[var(--alert)] bg-[var(--alert-soft)] text-[var(--alert)]"
      : "border-[var(--interactive)] bg-[var(--interactive-soft)] text-[var(--interactive)]";

  return (
    <div
      ref={stageRef}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        stateRef.current.pointer = {
          x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
          y: ((e.clientY - rect.top) / rect.height) * 2 - 1,
        };
      }}
      onPointerLeave={() => {
        stateRef.current.pointer = { x: 0, y: 0 };
      }}
      className={`relative w-full overflow-hidden select-none ${
        compact ? "min-h-[300px] sm:min-h-[340px]" : "min-h-[340px] sm:min-h-[420px]"
      }`}
    >
      {/* Open-Space Atmospheric Backdrop (Zero Heavy Box Borders) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 gallery-halftone opacity-55 [mask-image:radial-gradient(ellipse_78%_74%_at_50%_48%,black_40%,transparent_100%)]"
      />

      {/* Subtle Radial State Halo floating behind the 3D nodes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          background: isLocked
            ? isXray
              ? "radial-gradient(ellipse 56% 52% at 72% 46%, rgba(16,185,129,0.14), transparent 72%)"
              : "radial-gradient(ellipse 56% 52% at 72% 46%, rgba(5,150,105,0.11), transparent 72%)"
            : isAlert
              ? isXray
                ? "radial-gradient(ellipse 62% 55% at 50% 46%, rgba(239,68,68,0.16), transparent 72%)"
                : "radial-gradient(ellipse 62% 55% at 50% 46%, rgba(225,29,72,0.10), transparent 72%)"
              : isXray
                ? "radial-gradient(ellipse 60% 52% at 50% 46%, rgba(234,179,8,0.11), transparent 72%)"
                : "radial-gradient(ellipse 60% 52% at 50% 46%, rgba(37,99,235,0.09), transparent 72%)",
        }}
      />

      {/* Open-Space Floating Corner Registration Ticks (X-Ray Sightlines in Dark Mode) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-1 sm:px-2 py-1 font-mono text-[10px] tracking-[0.12em] uppercase ${
          isXray ? "text-[var(--accent)]/85" : "text-[var(--muted)]"
        }`}
      >
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5">
            <span
              className={`h-2 w-2 rounded-full ${
                isLocked
                  ? "bg-[var(--contained)]"
                  : isAlert
                    ? "bg-[var(--alert)] pulse-beacon"
                    : "bg-[var(--interactive)]"
              }`}
            />
            <span className="font-bold text-[var(--ink)]">{step.time}</span>
          </span>
          <span className="opacity-40">/</span>
          <span className="font-semibold">{step.phase}</span>
          <span
            className={`inline-flex items-center gap-1 rounded-[2px] border px-2 py-0.5 text-[9.5px] font-bold tracking-[0.1em] ${statusPillClass}`}
          >
            {isLocked ? (
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
            ) : isAlert ? (
              <ShieldAlert className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Radio className="h-3 w-3" aria-hidden="true" />
            )}
            <span>{step.status}</span>
          </span>
        </div>

        <div className="hidden sm:flex items-center gap-3 text-[9.5px]">
          <span>
            {isXray
              ? isAlert
                ? "X-RAY TELEMETRY // ACTIVE VECTOR LOCK"
                : isLocked
                  ? "X-RAY TELEMETRY // VECTOR SEVERED"
                  : "X-RAY TELEMETRY // NOMINAL BASELINE"
              : campaign.framework}
          </span>
          {step.attackEdge && (
            <span
              className={`font-bold ${
                isLocked ? "text-[var(--contained)]" : "text-[var(--alert)]"
              }`}
            >
              EDGE: {step.attackEdge.toUpperCase()}
            </span>
          )}
        </div>
      </div>

      {/* Three.js WebGL 3D Canvas OR Graceful SVG Fallback */}
      {webglReady ? (
        <div
          ref={canvasHostRef}
          className="absolute inset-0 w-full h-full"
          role="img"
          aria-label={`3D spatial attack chain for ${campaign.title} at ${step.time} (${step.phase} - ${step.status}): ${campaign.nodes.map((n) => n.label).join(" to ")}`}
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center px-6 py-12">
          <svg
            viewBox="0 0 860 220"
            className="w-full max-w-[780px] h-auto"
            role="img"
            aria-label={`Spatial attack chain for ${campaign.title}: ${campaign.nodes.map((n) => n.label).join(" to ")}`}
          >
            {[0, 1].map((edgeIdx) => {
              const x1 = edgeIdx === 0 ? 195 : 495;
              const x2 = edgeIdx === 0 ? 365 : 665;
              const eState = topology.edgeStates[edgeIdx];
              const stroke =
                eState === "attack" || eState === "residual"
                  ? isXray
                    ? "#EF4444"
                    : "#E11D48"
                  : eState === "severed"
                    ? "#10B981"
                    : isXray
                      ? "#EAB308"
                      : "#2563EB";
              return (
                <g key={edgeIdx}>
                  <line
                    x1={x1}
                    y1="100"
                    x2={x2}
                    y2="100"
                    stroke={stroke}
                    strokeWidth={eState === "attack" ? "4" : "2"}
                    strokeDasharray={eState === "severed" ? "5 5" : undefined}
                  />
                  {eState === "severed" && (
                    <rect
                      x={(x1 + x2) / 2 - 4}
                      y="74"
                      width="8"
                      height="52"
                      fill="#10B981"
                    />
                  )}
                </g>
              );
            })}
            {campaign.nodes.map((node, idx) => {
              const cx = 130 + idx * 300;
              const nState = topology.nodeStates[idx];
              const stroke =
                nState === "locked"
                  ? "#10B981"
                  : nState === "compromised" || nState === "critical"
                    ? isXray
                      ? "#EF4444"
                      : "#E11D48"
                    : isXray
                      ? "#EAB308"
                      : "#2563EB";
              return (
                <g key={node.id} transform={`translate(${cx} 100)`}>
                  {nState === "locked" && (
                    <circle
                      r="58"
                      fill="none"
                      stroke="#10B981"
                      strokeWidth="3"
                      strokeDasharray="8 4"
                    />
                  )}
                  <polygon
                    points="0,-44 44,0 0,44 -44,0"
                    fill="none"
                    stroke={stroke}
                    strokeWidth="2.5"
                  />
                </g>
              );
            })}
          </svg>
        </div>
      )}

      {/* Floating Edge Telemetry Micro-Pills (projected over the 2 connecting vectors) */}
      {[0, 1].map((eIdx) => {
        const eState = topology.edgeStates[eIdx];
        const visible = eState === "attack" || eState === "severed";
        return (
          <div
            key={`edge-tag-${eIdx}`}
            ref={(el) => {
              edgeTagRefs.current[eIdx] = el;
            }}
            style={{
              left: 0,
              top: 0,
              transform: `translate3d(${eIdx === 0 ? "34%" : "66%"}, 34%, 0) translate(-50%, -50%)`,
            }}
            className={`pointer-events-none absolute z-10 transition-opacity duration-200 ${
              visible ? "opacity-100" : "opacity-0"
            }`}
          >
            <span
              className={`inline-flex items-center gap-1 rounded-[2px] px-2 py-0.5 font-mono text-[9px] font-bold tracking-[0.1em] uppercase backdrop-blur-sm ${
                eState === "severed"
                  ? "bg-[var(--contained-soft)] text-[var(--contained)] border border-[var(--contained)]/50"
                  : "bg-[var(--alert)] text-white shadow-[0_0_16px_rgba(225,29,72,0.35)]"
              }`}
            >
              {eState === "severed" ? (
                <>
                  <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                  <span>SEVERED</span>
                </>
              ) : (
                <span>
                  {step.phase} ▸
                </span>
              )}
            </span>
          </div>
        );
      })}

      {/* Floating 3D-Projected Node Placards (Zero Heavy Box Borders) */}
      {campaign.nodes.map((node, idx) => {
        const nState = topology.nodeStates[idx];
        const isNodeAlert = nState === "compromised" || nState === "critical";
        const isNodeLocked = nState === "locked";
        const isNodeActive = idx === topology.activeNodeIndex;

        const accentText = isNodeLocked
          ? "text-[var(--contained)]"
          : isNodeAlert
            ? "text-[var(--alert)]"
            : isNodeActive
              ? "text-[var(--interactive)]"
              : "text-[var(--muted)]";

        return (
          <button
            key={node.id}
            ref={(el) => {
              labelRefs.current[idx] = el;
            }}
            type="button"
            onClick={() => onSelectNode?.(idx)}
            onMouseEnter={() => setHoveredNode(idx)}
            onMouseLeave={() => setHoveredNode(null)}
            style={{
              left: 0,
              top: 0,
              transform: `translate3d(${idx === 0 ? "18%" : idx === 1 ? "50%" : "82%"}, 74%, 0) translate(-50%, 0)`,
            }}
            className="group absolute z-10 flex flex-col items-center text-center px-2 py-1 rounded-[2px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--interactive)]"
          >
            <div className="inline-flex items-center gap-1.5 font-mono text-[9.5px] font-bold tracking-[0.11em] uppercase">
              <NodeIcon
                id={node.id}
                type={node.type}
                className={`h-3 w-3 ${accentText}`}
              />
              <span className={accentText}>
                0{idx + 1} · {getNodeStatusCopy(nState)}
              </span>
            </div>
            <span
              className={`mt-0.5 font-display text-[11px] sm:text-[15px] font-bold tracking-[-0.02em] leading-tight max-w-[110px] sm:max-w-[190px] transition-colors ${
                isNodeAlert || isNodeLocked || isNodeActive
                  ? "text-[var(--ink)]"
                  : "text-[var(--muted)] group-hover:text-[var(--ink)]"
              }`}
            >
              {node.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
