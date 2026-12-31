"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePortfolio } from "./PortfolioContext";

const SVG_W = 440;
const SVG_H = 350;
const CAM_PIVOT_X = 112;
const CAM_PIVOT_Y = 122;
const MARKER_X = 48;
const MARKER_Y = 304;
const LOUPE_R = 86;

export function StencilArtwork() {
  const { theme, lens, discoveredEggs, discoverEgg } = usePortfolio();
  const frameRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const isXrayMode = theme === "dark";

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

  // Subtle floating balloon buoyancy physics drift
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

      // Real-time CCTV gimbal tracking toward cursor
      const dx = clampedX - CAM_PIVOT_X;
      const dy = clampedY - CAM_PIVOT_Y;
      const deg = (Math.atan2(dy, Math.max(24, dx)) * 180) / Math.PI;
      setCamAngle(Math.max(-22, Math.min(36, deg)));

      // Subtle 3D perspective tilt
      const fRect = frame.getBoundingClientRect();
      const nx = (clientX - fRect.left) / fRect.width - 0.5;
      const ny = (clientY - fRect.top) / fRect.height - 0.5;
      setTilt({
        rx: +(-ny * 5.5).toFixed(2),
        ry: +(nx * 6.5).toFixed(2),
      });

      // Easter Egg #2: Sweeping the X-Ray loupe over the corner grid marker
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

  const bgShiftX = -tilt.ry * 0.9;
  const bgShiftY = tilt.rx * 0.9;
  const balloonShiftX = tilt.ry * 2.1 + balloonOffset.x;
  const balloonShiftY = -tilt.rx * 2.1 + balloonOffset.y;

  const rad = (camAngle * Math.PI) / 180;
  const lensTipX = 132 + Math.cos(rad) * 80 - Math.sin(rad) * 12;
  const lensTipY = 118 + Math.sin(rad) * 80 + Math.cos(rad) * 12;

  const bx = 314 + balloonShiftX;
  const by = 124 + balloonShiftY;

  /**
   * Reusable Obsidian & Gold X-Ray schematic layer:
   * - In Light Mode: concealed under the street-art stencil and revealed ONLY inside the circular hover Loupe.
   * - In Dark Mode (Obsidian X-Ray): physically illuminates across the entire artwork canvas!
   */
  const renderXraySchematic = (keyPrefix: string, highlightCrimson: boolean) => (
    <g key={keyPrefix} pointerEvents="none">
      {/* Precision Tactical Gold coordinate grid */}
      <g stroke="#EAB308" strokeOpacity="0.16" strokeWidth="0.75">
        {[44, 88, 132, 176, 220, 264, 308, 352, 396].map((x) => (
          <line key={`${keyPrefix}-gx-${x}`} x1={x} y1="0" x2={x} y2={SVG_H} />
        ))}
        {[44, 88, 132, 176, 220, 264, 308].map((y) => (
          <line key={`${keyPrefix}-gy-${y}`} x1="0" y1={y} x2={SVG_W} y2={y} />
        ))}
      </g>

      {/* Spatial Coordinate Axis Readouts (Concealed in Light Mode) */}
      <g
        fontFamily="var(--font-mono), monospace"
        fontSize="8"
        fill="#EAB308"
        opacity="0.72"
      >
        <text x="14" y="20">
          GRID // 35.2271°N 80.8431°W
        </text>
        <text x="352" y="20">
          AZM: {Math.round(camAngle)}°
        </text>
      </g>

      {/* Camera Internal Tactical Gold Wireframe & Optical Axis */}
      <g
        transform={`translate(132 118) rotate(${camAngle.toFixed(1)})`}
        fill="none"
        stroke="#EAB308"
        strokeWidth="1.35"
      >
        <path d="M-48 -28 L70 -28 L88 -12 L-42 -12 Z" />
        <path d="M-44 -7 L68 -7 L62 32 L-44 28 Z" />
        <rect x="-18" y="0" width="44" height="22" stroke="#EF4444" strokeWidth="1.2" />
        <circle cx="44" cy="11" r="8" stroke="#EAB308" />
        <line
          x1="-40"
          y1="11"
          x2="84"
          y2="11"
          stroke="#EF4444"
          strokeDasharray="3 3"
        />
        <circle cx="80" cy="12" r="4.2" fill="#EF4444" />
      </g>

      {/* Tactical Gold Optical Laser Sightlines + Signal Crimson Breach Vector */}
      <polygon
        points={`${lensTipX},${lensTipY} ${bx + 76},${by - 62} ${bx + 76},${by + 84}`}
        fill="#EAB308"
        fillOpacity={highlightCrimson ? "0.08" : "0.05"}
      />
      <line
        x1={lensTipX}
        y1={lensTipY}
        x2={bx + 72}
        y2={by - 58}
        stroke="#EAB308"
        strokeOpacity="0.65"
        strokeWidth="1.1"
        strokeDasharray="5 4"
      />
      <line
        x1={lensTipX}
        y1={lensTipY}
        x2={bx + 72}
        y2={by + 78}
        stroke="#EAB308"
        strokeOpacity="0.65"
        strokeWidth="1.1"
        strokeDasharray="5 4"
      />
      <line
        x1={lensTipX}
        y1={lensTipY}
        x2={bx}
        y2={by}
        stroke="#EF4444"
        strokeWidth={highlightCrimson ? "2" : "1.5"}
        strokeDasharray="4 3"
      />

      {/* Balloon Tactical Gold Geodesic Wireframe + Crimson Threat Core */}
      <g transform={`translate(${balloonShiftX.toFixed(1)} ${balloonShiftY.toFixed(1)})`}>
        <circle
          cx="314"
          cy="124"
          r="52"
          fill={highlightCrimson ? "#EF4444" : "none"}
          fillOpacity={highlightCrimson ? "0.1" : "0"}
          stroke="#EAB308"
          strokeWidth="1.5"
        />
        <ellipse
          cx="314"
          cy="124"
          rx="25"
          ry="52"
          fill="none"
          stroke="#EAB308"
          strokeOpacity="0.7"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        <ellipse
          cx="314"
          cy="124"
          rx="52"
          ry="19"
          fill="none"
          stroke="#EF4444"
          strokeOpacity="0.8"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        <circle cx="314" cy="124" r="5" fill="#EF4444" />

        {/* Gold Reticle Brackets */}
        <g stroke="#EAB308" strokeWidth="1.6" fill="none">
          <path d="M250 72 L250 60 L262 60" />
          <path d="M366 60 L378 60 L378 72" />
          <path d="M250 176 L250 188 L262 188" />
          <path d="M366 188 L378 188 L378 176" />
        </g>

        {/* Padlock X-Ray Wireframe */}
        <g transform="translate(303 260)" fill="none" stroke="#EAB308" strokeWidth="1.4">
          <path d="M7 12 L7 6 A8 8 0 0 1 23 6 L23 12" />
          <rect x="2" y="12" width="26" height="22" />
          <line x1="2" y1="23" x2="28" y2="23" stroke="#EF4444" strokeDasharray="2 2" />
        </g>

        {/* Telemetry Callout */}
        <text
          x="248"
          y="48"
          fill={highlightCrimson ? "#EF4444" : "#EAB308"}
          fontFamily="var(--font-mono), monospace"
          fontSize="9"
          fontWeight="700"
          letterSpacing="0.08em"
        >
          {lens === "executive"
            ? "VECTOR // AI AGENT ACCESS"
            : "SP-AGENT // OAUTH2 SCOPE"}
        </text>
        <text
          x="338"
          y="282"
          fill="#F4F4F5"
          fontFamily="var(--font-mono), monospace"
          fontSize="8.5"
          fontWeight="600"
        >
          VAULT: SEALED
        </text>
      </g>

      {/* Hidden Corner Grid Marker Telemetry (Easter Egg #2) */}
      <g transform={`translate(${bgShiftX.toFixed(1)} ${bgShiftY.toFixed(1)})`}>
        <circle
          cx={MARKER_X}
          cy={MARKER_Y}
          r="14"
          fill="#EAB308"
          fillOpacity="0.16"
          stroke="#EAB308"
          strokeWidth="1.4"
        />
        <circle cx={MARKER_X} cy={MARKER_Y} r="3" fill="#EF4444" />
        <text
          x={MARKER_X + 20}
          y={MARKER_Y + 3}
          fill="#EAB308"
          fontFamily="var(--font-mono), monospace"
          fontSize="8.5"
          fontWeight="700"
          letterSpacing="0.08em"
        >
          {markerFound ? "SIGNAL 02 // FOUND" : "GRID MARKER // 02"}
        </text>
      </g>
    </g>
  );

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
      className="spatial-card relative rounded-[2px] border-[1.5px] border-[var(--tag-border)] shadow-[6px_6px_0_0_var(--frame-shadow)] overflow-hidden flex flex-col justify-between select-none"
    >
      {/* Top Minimal Gallery Placard */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] px-4 py-2.5 font-mono text-[10px] tracking-[0.11em] uppercase text-[var(--muted)]">
        <span className="inline-flex items-center gap-2 text-[var(--ink)] font-semibold">
          <span
            className={`h-2 w-2 shrink-0 ${
              lensFlash
                ? "bg-[var(--alert)]"
                : isXrayMode
                  ? "bg-[var(--accent)]"
                  : "bg-[var(--interactive)]"
            }`}
            aria-hidden="true"
          />
          <span>FIG. 01 // WATCHING THE MACHINE</span>
        </span>
        <span className="text-[var(--accent)] font-semibold">
          {lensFlash
            ? "REC ● CAPTURED"
            : isXrayMode
              ? "OBSIDIAN X-RAY LIVE"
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
          aria-label="Interactive stencil artwork of a cursor-tracking CCTV camera watching a floating crimson balloon tethered to a padlock, transforming into an Obsidian Gold X-Ray schematic in dark mode or inside the hover loupe"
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
                fillOpacity="0.18"
              />
            </pattern>
            <radialGradient id="crimsonSpray" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#E11D48" stopOpacity="0.28" />
              <stop offset="68%" stopColor="#E11D48" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#E11D48" stopOpacity="0" />
            </radialGradient>
            <clipPath id="xrayLoupeClip">
              <circle
                cx={loupePos.x}
                cy={loupePos.y}
                r={isHovering ? LOUPE_R : 0}
                style={{ transition: "r 180ms ease-out" }}
              />
            </clipPath>
          </defs>

          {/* === MODE-SHIFT: IN DARK MODE, FULL OBSIDIAN GOLD X-RAY SCHEMATIC ILLUMINATES === */}
          {isXrayMode && renderXraySchematic("dark-full", false)}

          {/* === Z-LAYER 0 (BACK): PARALLAX WALL & CORNER MARKER === */}
          <g transform={`translate(${bgShiftX.toFixed(1)} ${bgShiftY.toFixed(1)})`}>
            {!isXrayMode && (
              <rect
                x="24"
                y="80"
                width="156"
                height="144"
                fill="url(#stencilHalftone)"
                opacity="0.72"
              />
            )}
            {/* Subtle Corner Grid Registration Marker (Easter Egg #2 target) */}
            <g
              onClick={handleMarkerClick}
              className="cursor-pointer"
              aria-label="Hidden corner grid marker"
            >
              <circle cx={MARKER_X} cy={MARKER_Y} r="16" fill="transparent" />
              <line
                x1={MARKER_X - 7}
                y1={MARKER_Y}
                x2={MARKER_X + 7}
                y2={MARKER_Y}
                stroke={
                  markerFound
                    ? "var(--alert)"
                    : isXrayMode
                      ? "#EAB308"
                      : "var(--muted)"
                }
                strokeWidth="1.4"
                opacity={markerFound || isXrayMode ? 0.95 : 0.45}
              />
              <line
                x1={MARKER_X}
                y1={MARKER_Y - 7}
                x2={MARKER_X}
                y2={MARKER_Y + 7}
                stroke={
                  markerFound
                    ? "var(--alert)"
                    : isXrayMode
                      ? "#EAB308"
                      : "var(--muted)"
                }
                strokeWidth="1.4"
                opacity={markerFound || isXrayMode ? 0.95 : 0.45}
              />
              {markerFound && (
                <circle
                  cx={MARKER_X}
                  cy={MARKER_Y}
                  r="11"
                  fill="none"
                  stroke="var(--alert)"
                  strokeWidth="1.2"
                  strokeDasharray="3 2"
                />
              )}
            </g>
          </g>

          {/* === Z-LAYER 1 (MID): CURSOR-TRACKING STENCIL CCTV CAMERA === */}
          <g
            opacity={isXrayMode ? 0.34 : 1}
            style={{ transition: "opacity 280ms ease" }}
          >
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
              stroke={isXrayMode ? "#EAB308" : "#2563EB"}
              strokeWidth="3.5"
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
              <path d="M72 -6 L86 -3 L82 28 L66 30 Z" fill="var(--ink)" />
            </g>
          </g>

          {/* Clickable Crimson Camera Lens Target (always crisp in both modes — Easter Egg #1) */}
          <g
            transform={`translate(132 118) rotate(${camAngle.toFixed(1)})`}
            style={{
              transition: isHovering ? "none" : "transform 420ms ease-out",
            }}
          >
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
                fill={isXrayMode ? "#EF4444" : "#E11D48"}
              />
            </g>
          </g>

          {/* === Z-LAYER 2 (FRONT): FLOATING CRIMSON BALLOON & LOCK === */}
          <g
            transform={`translate(${balloonShiftX.toFixed(1)} ${balloonShiftY.toFixed(1)})`}
            opacity={isXrayMode ? 0.36 : 1}
            style={{ transition: "opacity 280ms ease" }}
          >
            <circle cx="314" cy="124" r="78" fill="url(#crimsonSpray)" />

            <g fill="#E11D48" opacity="0.68">
              <circle cx="255" cy="94" r="1.4" />
              <circle cx="248" cy="116" r="1" />
              <circle cx="366" cy="86" r="1.5" />
              <circle cx="378" cy="112" r="1.1" />
              <circle cx="362" cy="160" r="1.3" />
              <circle cx="272" cy="172" r="1.1" />
              <circle cx="312" cy="52" r="1.2" />
              <circle cx="344" cy="64" r="1.6" />
            </g>

            {/* Cobalt interactive tether line in Light Mode, Gold in Dark Mode */}
            <path
              d="M314 174 C310 210, 330 230, 318 260"
              fill="none"
              stroke={isXrayMode ? "#EAB308" : "#2563EB"}
              strokeWidth="1.9"
              strokeLinecap="round"
            />

            <path
              d="M314 70 C345 70, 366 94, 366 124 C366 152, 344 172, 314 174 C284 172, 262 152, 262 124 C262 94, 283 70, 314 70 Z"
              fill={isXrayMode ? "#EF4444" : "#E11D48"}
            />
            <polygon
              points="310,173 318,173 315.5,180 312.5,180"
              fill={isXrayMode ? "#EF4444" : "#E11D48"}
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

          {/* === LIVE CIRCULAR X-RAY SPOTLIGHT LOUPE LAYER === */}
          <g clipPath="url(#xrayLoupeClip)" pointerEvents="none">
            <rect x="0" y="0" width={SVG_W} height={SVG_H} fill="#0B0B0E" />
            {renderXraySchematic("loupe", true)}
          </g>

          {/* Crisp Circular Loupe Rim following cursor */}
          {isHovering && (
            <g pointerEvents="none">
              <circle
                cx={loupePos.x}
                cy={loupePos.y}
                r={LOUPE_R}
                fill="none"
                stroke={isXrayMode ? "#EF4444" : "#EAB308"}
                strokeWidth="1.8"
              />
              <circle
                cx={loupePos.x}
                cy={loupePos.y}
                r={LOUPE_R + 4}
                fill="none"
                stroke={isXrayMode ? "#EAB308" : "#2563EB"}
                strokeOpacity="0.45"
                strokeWidth="1"
                strokeDasharray="6 6"
              />
              <line
                x1={loupePos.x - 7}
                y1={loupePos.y}
                x2={loupePos.x + 7}
                y2={loupePos.y}
                stroke={isXrayMode ? "#EF4444" : "#EAB308"}
                strokeWidth="1"
              />
              <line
                x1={loupePos.x}
                y1={loupePos.y - 7}
                x2={loupePos.x}
                y2={loupePos.y + 7}
                stroke={isXrayMode ? "#EF4444" : "#EAB308"}
                strokeWidth="1"
              />
            </g>
          )}
        </svg>
      </div>

      {/* Minimal Gallery Caption Strip */}
      <div className="flex items-center justify-between gap-2 border-t border-[var(--border)] bg-[var(--surface)] px-4 py-2 font-mono text-[10px] tracking-[0.08em] uppercase text-[var(--muted)]">
        <span>
          {isXrayMode
            ? "TACTICAL GOLD SCHEMATIC // HOVER TO MAGNIFY"
            : "MOVE CURSOR TO TRACK & X-RAY · TRY DARK MODE"}
        </span>
        <span className="text-[var(--ink)] font-semibold shrink-0">
          {lensFound ? "LENS ●" : "ANGLE"} {Math.round(camAngle)}°
        </span>
      </div>
    </div>
  );
}
