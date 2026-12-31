"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePortfolio } from "./PortfolioContext";

const SVG_W = 440;
const SVG_H = 350;
// CCTV pivot coordinates in SVG space
const CAM_PIVOT_X = 112;
const CAM_PIVOT_Y = 122;
// Easter Egg #2 corner grid marker coordinates in SVG space
const MARKER_X = 48;
const MARKER_Y = 304;
const LOUPE_R = 84;

export function StencilArtwork() {
  const { lens, discoveredEggs, discoverEgg } = usePortfolio();
  const frameRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const [isHovering, setIsHovering] = useState<boolean>(false);
  const [loupePos, setLoupePos] = useState<{ x: number; y: number }>({
    x: 278,
    y: 146,
  });
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({
    rx: 0,
    ry: 0,
  });
  const [camAngle, setCamAngle] = useState<number>(11);
  const [balloonOffset, setBalloonOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [lensFlash, setLensFlash] = useState<boolean>(false);

  const lensFound = discoveredEggs.includes("cctv-lens");
  const markerFound = discoveredEggs.includes("xray-marker");

  // Subtle ambient balloon buoyancy physics drift (respects reduced motion)
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const t = (now - start) / 1000;
      setBalloonOffset({
        x: Math.sin(t * 0.9) * 3.8,
        y: Math.cos(t * 1.25) * 5.2,
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const updatePointerInSvg = useCallback(
    (clientX: number, clientY: number) => {
      const svg = svgRef.current;
      const frame = frameRef.current;
      if (!svg || !frame) return;

      const svgRect = svg.getBoundingClientRect();
      const sx = ((clientX - svgRect.left) / svgRect.width) * SVG_W;
      const sy = ((clientY - svgRect.top) / svgRect.height) * SVG_H;
      const clampedX = Math.max(0, Math.min(SVG_W, sx));
      const clampedY = Math.max(0, Math.min(SVG_H, sy));

      setLoupePos({ x: clampedX, y: clampedY });

      // Real-time CCTV gimbal tracking toward cursor (clamped to natural mechanical limits)
      const dx = clampedX - CAM_PIVOT_X;
      const dy = clampedY - CAM_PIVOT_Y;
      const deg = (Math.atan2(dy, Math.max(24, dx)) * 180) / Math.PI;
      setCamAngle(Math.max(-22, Math.min(36, deg)));

      // Subtle 3D frame tilt
      const fRect = frame.getBoundingClientRect();
      const nx = (clientX - fRect.left) / fRect.width - 0.5;
      const ny = (clientY - fRect.top) / fRect.height - 0.5;
      setTilt({
        rx: +(-ny * 5.5).toFixed(2),
        ry: +(nx * 6.5).toFixed(2),
      });

      // Easter Egg #2: Sweeping the live X-Ray Spotlight Loupe over the corner grid marker
      const distToMarker = Math.hypot(
        clampedX - MARKER_X,
        clampedY - MARKER_Y
      );
      if (distToMarker <= LOUPE_R * 0.72) {
        discoverEgg("xray-marker");
      }
    },
    [discoverEgg]
  );

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsHovering(true);
    updatePointerInSvg(e.clientX, e.clientY);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsHovering(true);
    updatePointerInSvg(e.clientX, e.clientY);
  };

  const handlePointerLeave = () => {
    setIsHovering(false);
    setTilt({ rx: 0, ry: 0 });
    setCamAngle(11);
  };

  // Easter Egg #1: Clicking the CCTV camera lens
  const handleLensClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    discoverEgg("cctv-lens");
    setLensFlash(true);
    setTimeout(() => setLensFlash(false), 900);
  };

  const handleMarkerClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsHovering(true);
    setLoupePos({ x: MARKER_X, y: MARKER_Y });
    discoverEgg("xray-marker");
  };

  // Parallax shifts per Z-layer
  const bgShiftX = -tilt.ry * 0.9;
  const bgShiftY = tilt.rx * 0.9;
  const balloonShiftX = tilt.ry * 2.1 + balloonOffset.x;
  const balloonShiftY = -tilt.rx * 2.1 + balloonOffset.y;

  // Approximate lens tip in SVG space for dynamic FOV beam origin
  const rad = (camAngle * Math.PI) / 180;
  const lensTipX = 132 + Math.cos(rad) * 80 - Math.sin(rad) * 12;
  const lensTipY = 118 + Math.sin(rad) * 80 + Math.cos(rad) * 12;

  const bx = 314 + balloonShiftX;
  const by = 124 + balloonShiftY;

  return (
    <div
      ref={frameRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerLeave={handlePointerLeave}
      style={{
        transform: `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: isHovering
          ? "transform 90ms ease-out"
          : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className="relative rounded-[2px] border-[1.5px] border-[var(--tag-border)] bg-[var(--card)] shadow-[6px_6px_0_0_var(--frame-shadow)] overflow-hidden flex flex-col justify-between select-none"
    >
      {/* Top Minimal Gallery Placard */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] px-4 py-2.5 font-mono text-[10px] tracking-[0.11em] uppercase text-[var(--muted)]">
        <span className="inline-flex items-center gap-2 text-[var(--ink)] font-semibold">
          <span
            className={`h-2 w-2 shrink-0 ${
              lensFlash ? "bg-[var(--ink)]" : "bg-[var(--accent)]"
            }`}
            aria-hidden="true"
          />
          <span>FIG. 01 // WATCHING THE MACHINE</span>
        </span>
        <span className="text-[var(--accent)] font-semibold">
          {lensFlash
            ? "REC ● CAPTURED"
            : isHovering
              ? "X-RAY LOUPE LIVE"
              : "HOVER FOR X-RAY"}
        </span>
      </div>

      {/* Multi-Layered 3D Parallax Stencil Stage */}
      <div className="relative gallery-halftone flex-1 min-h-[300px] sm:min-h-[350px] flex items-center justify-center p-3 sm:p-4 overflow-hidden cursor-crosshair">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="w-full h-full max-w-[440px] overflow-visible"
          role="img"
          aria-label="Interactive stencil artwork of a cursor-tracking CCTV camera watching a floating crimson balloon tethered to a padlock, with a live X-Ray spotlight loupe"
        >
          <defs>
            <pattern
              id="stencilHalftone"
              width="7"
              height="7"
              patternUnits="userSpaceOnUse"
            >
              <circle
                cx="2.5"
                cy="2.5"
                r="1.3"
                fill="var(--ink)"
                fillOpacity="0.2"
              />
            </pattern>
            <radialGradient id="crimsonSpray" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#E11D48" stopOpacity="0.28" />
              <stop offset="68%" stopColor="#E11D48" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#E11D48" stopOpacity="0" />
            </radialGradient>
            {/* Circular X-Ray Spotlight Loupe ClipPath tied to cursor */}
            <clipPath id="xrayLoupeClip">
              <circle
                cx={loupePos.x}
                cy={loupePos.y}
                r={isHovering ? LOUPE_R : 0}
                style={{ transition: "r 180ms ease-out" }}
              />
            </clipPath>
          </defs>

          {/* === Z-LAYER 0 (BACK): PARALLAX HALFTONE WALL & CORNER MARKER === */}
          <g transform={`translate(${bgShiftX.toFixed(1)} ${bgShiftY.toFixed(1)})`}>
            <rect
              x="24"
              y="80"
              width="156"
              height="144"
              fill="url(#stencilHalftone)"
              opacity="0.72"
            />
            {/* Subtle Gallery Corner Grid Registration Marker (Easter Egg #2 target) */}
            <g
              onClick={handleMarkerClick}
              className="cursor-pointer"
              aria-label="Hidden corner grid marker"
            >
              <circle
                cx={MARKER_X}
                cy={MARKER_Y}
                r="16"
                fill="transparent"
              />
              <line
                x1={MARKER_X - 7}
                y1={MARKER_Y}
                x2={MARKER_X + 7}
                y2={MARKER_Y}
                stroke={markerFound ? "#E11D48" : "var(--muted)"}
                strokeWidth="1.4"
                opacity={markerFound ? 0.95 : 0.45}
              />
              <line
                x1={MARKER_X}
                y1={MARKER_Y - 7}
                x2={MARKER_X}
                y2={MARKER_Y + 7}
                stroke={markerFound ? "#E11D48" : "var(--muted)"}
                strokeWidth="1.4"
                opacity={markerFound ? 0.95 : 0.45}
              />
              {markerFound && (
                <circle
                  cx={MARKER_X}
                  cy={MARKER_Y}
                  r="11"
                  fill="none"
                  stroke="#E11D48"
                  strokeWidth="1.2"
                  strokeDasharray="3 2"
                />
              )}
            </g>
          </g>

          {/* === Z-LAYER 1 (MID): CURSOR-TRACKING STENCIL CCTV CAMERA === */}
          <g>
            {/* Fixed wall plate & mount */}
            <rect x="26" y="138" width="22" height="78" fill="var(--ink)" />
            <circle cx="37" cy="152" r="3" fill="var(--card)" />
            <circle cx="37" cy="202" r="3" fill="var(--card)" />
            <path d="M52 164 L96 156 L99 170 L52 182 Z" fill="var(--ink)" />
            <circle cx="102" cy="161" r="8" fill="var(--ink)" />
            <circle cx="102" cy="161" r="3" fill="var(--card)" />
            <path d="M97 151 L106 122 L117 125 L108 153 Z" fill="var(--ink)" />
            <path
              d="M48 184 C68 232, 118 226, 132 164"
              fill="none"
              stroke="var(--ink)"
              strokeWidth="4.5"
              strokeLinecap="round"
            />

            {/* Pivoting Camera Head tracking cursor in real time */}
            <g
              transform={`translate(132 118) rotate(${camAngle.toFixed(1)})`}
              style={{
                transition: isHovering ? "none" : "transform 420ms ease-out",
              }}
            >
              <path
                d="M-48 -28 L70 -28 L88 -12 L-42 -12 Z"
                fill="var(--ink)"
              />
              <path
                d="M-44 -7 L68 -7 L62 32 L-44 28 Z"
                fill="var(--ink)"
              />
              <rect x="-26" y="3" width="24" height="4.5" fill="var(--card)" />
              <rect x="-26" y="12" width="18" height="4.5" fill="var(--card)" />

              {/* Front lens bezel + Clickable Crimson Eye (Easter Egg #1) */}
              <path d="M72 -6 L86 -3 L82 28 L66 30 Z" fill="var(--ink)" />
              <g
                onClick={handleLensClick}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label="Inspect CCTV camera lens"
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    discoverEgg("cctv-lens");
                  }
                }}
              >
                {/* Generous hit target */}
                <circle cx="80" cy="12" r="18" fill="transparent" />
                <ellipse
                  cx="79"
                  cy="12"
                  rx="4.6"
                  ry="11.5"
                  fill="var(--card)"
                />
                <ellipse
                  cx="80.5"
                  cy="12"
                  rx={lensFound || lensFlash ? "3.2" : "2.3"}
                  ry={lensFound || lensFlash ? "7.5" : "6"}
                  fill="#E11D48"
                />
              </g>
            </g>
          </g>

          {/* === Z-LAYER 2 (FRONT, HIGHER Z-INDEX): FLOATING CRIMSON BALLOON & LOCK === */}
          <g transform={`translate(${balloonShiftX.toFixed(1)} ${balloonShiftY.toFixed(1)})`}>
            <circle cx="314" cy="124" r="78" fill="url(#crimsonSpray)" />

            {/* Spray mist stipple */}
            <g fill="#E11D48" opacity="0.65">
              <circle cx="255" cy="94" r="1.4" />
              <circle cx="248" cy="116" r="1" />
              <circle cx="366" cy="86" r="1.5" />
              <circle cx="378" cy="112" r="1.1" />
              <circle cx="362" cy="160" r="1.3" />
              <circle cx="272" cy="172" r="1.1" />
              <circle cx="312" cy="52" r="1.2" />
              <circle cx="344" cy="64" r="1.6" />
            </g>

            {/* Balloon string curving down to stenciled padlock */}
            <path
              d="M314 174 C310 210, 330 230, 318 260"
              fill="none"
              stroke="var(--ink)"
              strokeWidth="1.8"
              strokeLinecap="round"
            />

            {/* Crimson Balloon */}
            <path
              d="M314 70 C345 70, 366 94, 366 124 C366 152, 344 172, 314 174 C284 172, 262 152, 262 124 C262 94, 283 70, 314 70 Z"
              fill="#E11D48"
            />
            <polygon
              points="310,173 318,173 315.5,180 312.5,180"
              fill="#E11D48"
            />
            <path
              d="M286 94 C294 85, 306 82, 314 83"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3.5"
              strokeLinecap="round"
              opacity="0.88"
            />

            {/* Stenciled Padlock */}
            <g transform="translate(303 260)">
              <path
                d="M7 12 L7 6 A8 8 0 0 1 23 6 L23 12"
                fill="none"
                stroke="var(--ink)"
                strokeWidth="3.2"
                strokeLinecap="square"
              />
              <rect x="2" y="12" width="26" height="22" fill="var(--ink)" />
              <circle cx="15" cy="21" r="2.6" fill="var(--card)" />
              <rect x="13.7" y="22" width="2.6" height="6" fill="var(--card)" />
            </g>
          </g>

          {/* === LIVE CIRCULAR X-RAY SPOTLIGHT LOUPE LAYER (REVEALED UNDER CURSOR) === */}
          <g clipPath="url(#xrayLoupeClip)" pointerEvents="none">
            {/* High-contrast dark blueprint X-Ray backing inside the spotlight circle */}
            <rect x="0" y="0" width={SVG_W} height={SVG_H} fill="#0D0E11" />

            {/* Precision X-Ray coordinate grid */}
            <g stroke="#E11D48" strokeOpacity="0.18" strokeWidth="0.75">
              {[44, 88, 132, 176, 220, 264, 308, 352, 396].map((x) => (
                <line key={`gx-${x}`} x1={x} y1="0" x2={x} y2={SVG_H} />
              ))}
              {[44, 88, 132, 176, 220, 264, 308].map((y) => (
                <line key={`gy-${y}`} x1="0" y1={y} x2={SVG_W} y2={y} />
              ))}
            </g>

            {/* X-Ray Internal Camera Blueprint (synced to live tracking angle) */}
            <g
              transform={`translate(132 118) rotate(${camAngle.toFixed(1)})`}
              fill="none"
              stroke="#F5F6F8"
              strokeWidth="1.25"
            >
              <path d="M-48 -28 L70 -28 L88 -12 L-42 -12 Z" />
              <path d="M-44 -7 L68 -7 L62 32 L-44 28 Z" />
              <rect x="-18" y="0" width="44" height="22" stroke="#E11D48" />
              <circle cx="44" cy="11" r="8" stroke="#E11D48" />
              <line
                x1="-40"
                y1="11"
                x2="84"
                y2="11"
                stroke="#E11D48"
                strokeDasharray="3 3"
              />
              <circle cx="80" cy="12" r="4" fill="#E11D48" />
            </g>

            {/* Dynamic Crimson Sightline from Camera Lens to Floating Balloon */}
            <line
              x1={lensTipX}
              y1={lensTipY}
              x2={bx}
              y2={by}
              stroke="#E11D48"
              strokeWidth="1.4"
              strokeDasharray="4 3"
            />
            <line
              x1={lensTipX}
              y1={lensTipY}
              x2={bx + 68}
              y2={by - 56}
              stroke="#E11D48"
              strokeOpacity="0.45"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <line
              x1={lensTipX}
              y1={lensTipY}
              x2={bx + 68}
              y2={by + 74}
              stroke="#E11D48"
              strokeOpacity="0.45"
              strokeWidth="1"
              strokeDasharray="4 4"
            />

            {/* Balloon Geodesic Wireframe + Target Reticle */}
            <g transform={`translate(${balloonShiftX.toFixed(1)} ${balloonShiftY.toFixed(1)})`}>
              <circle
                cx="314"
                cy="124"
                r="52"
                fill="none"
                stroke="#E11D48"
                strokeWidth="1.5"
              />
              <ellipse
                cx="314"
                cy="124"
                rx="25"
                ry="52"
                fill="none"
                stroke="#E11D48"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <ellipse
                cx="314"
                cy="124"
                rx="52"
                ry="19"
                fill="none"
                stroke="#F5F6F8"
                strokeOpacity="0.7"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <circle cx="314" cy="124" r="4.5" fill="#E11D48" />
              <g stroke="#F5F6F8" strokeWidth="1.5" fill="none">
                <path d="M250 72 L250 60 L262 60" />
                <path d="M366 60 L378 60 L378 72" />
                <path d="M250 176 L250 188 L262 188" />
                <path d="M366 188 L378 188 L378 176" />
              </g>
              {/* Padlock Wireframe */}
              <g transform="translate(303 260)" fill="none" stroke="#E11D48" strokeWidth="1.4">
                <path d="M7 12 L7 6 A8 8 0 0 1 23 6 L23 12" />
                <rect x="2" y="12" width="26" height="22" />
                <line x1="2" y1="23" x2="28" y2="23" strokeDasharray="2 2" />
              </g>
              {/* Balloon X-Ray Telemetry Label */}
              <text
                x="252"
                y="48"
                fill="#E11D48"
                fontFamily="var(--font-mono), monospace"
                fontSize="9.5"
                fontWeight="700"
                letterSpacing="0.08em"
              >
                {lens === "executive"
                  ? "NODE // AI AGENT ACCESS"
                  : "SP-AGENT // OAUTH2 SCOPE"}
              </text>
              <text
                x="338"
                y="282"
                fill="#F5F6F8"
                fontFamily="var(--font-mono), monospace"
                fontSize="9"
                fontWeight="600"
              >
                VAULT: LOCKED
              </text>
            </g>

            {/* Hidden Corner Grid Marker X-Ray Reveal (Easter Egg #2) */}
            <g transform={`translate(${bgShiftX.toFixed(1)} ${bgShiftY.toFixed(1)})`}>
              <circle
                cx={MARKER_X}
                cy={MARKER_Y}
                r="14"
                fill="#E11D48"
                fillOpacity="0.2"
                stroke="#E11D48"
                strokeWidth="1.5"
              />
              <circle cx={MARKER_X} cy={MARKER_Y} r="3" fill="#E11D48" />
              <text
                x={MARKER_X + 20}
                y={MARKER_Y + 3}
                fill="#F5F6F8"
                fontFamily="var(--font-mono), monospace"
                fontSize="9"
                fontWeight="700"
                letterSpacing="0.08em"
              >
                SIGNAL 02 // UNLOCKED
              </text>
            </g>
          </g>

          {/* Crisp Circular Loupe Rim + Reticle Ticks following cursor */}
          {isHovering && (
            <g pointerEvents="none">
              <circle
                cx={loupePos.x}
                cy={loupePos.y}
                r={LOUPE_R}
                fill="none"
                stroke="#E11D48"
                strokeWidth="1.75"
              />
              <circle
                cx={loupePos.x}
                cy={loupePos.y}
                r={LOUPE_R + 4}
                fill="none"
                stroke="var(--ink)"
                strokeOpacity="0.35"
                strokeWidth="1"
                strokeDasharray="6 6"
              />
              <line
                x1={loupePos.x - 7}
                y1={loupePos.y}
                x2={loupePos.x + 7}
                y2={loupePos.y}
                stroke="#E11D48"
                strokeWidth="1"
              />
              <line
                x1={loupePos.x}
                y1={loupePos.y - 7}
                x2={loupePos.x}
                y2={loupePos.y + 7}
                stroke="#E11D48"
                strokeWidth="1"
              />
            </g>
          )}
        </svg>
      </div>

      {/* Minimal Gallery Caption Strip */}
      <div className="flex items-center justify-between gap-2 border-t border-[var(--border)] bg-[var(--surface)] px-4 py-2 font-mono text-[10px] tracking-[0.08em] uppercase text-[var(--muted)]">
        <span>MOVE CURSOR TO TRACK &amp; X-RAY</span>
        <span className="text-[var(--ink)] font-semibold">
          {lensFound ? "LENS ●" : "ANGLE"}{" "}
          {Math.round(camAngle)}°
        </span>
      </div>
    </div>
  );
}
