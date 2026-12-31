"use client";

import React, { useRef, useState } from "react";
import { ScanEye } from "lucide-react";
import { usePortfolio } from "./PortfolioContext";

export function StencilArtwork() {
  const { lens, triggerClick } = usePortfolio();
  const [xrayLocked, setXrayLocked] = useState<boolean>(false);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({
    rx: 0,
    ry: 0,
  });
  const frameRef = useRef<HTMLDivElement>(null);

  const xrayActive = xrayLocked || isHovered;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: +(-py * 5).toFixed(2),
      ry: +(px * 6).toFixed(2),
    });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setTilt({ rx: 0, ry: 0 });
  };

  const toggleXray = () => {
    triggerClick("toggle");
    setXrayLocked((prev) => !prev);
  };

  return (
    <div
      ref={frameRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: isHovered
          ? "transform 110ms ease-out"
          : "transform 360ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className="rounded-[2px] border-[1.5px] border-[var(--tag-border)] bg-[var(--card)] shadow-[6px_6px_0_0_var(--frame-shadow)] overflow-hidden flex flex-col justify-between"
    >
      {/* Top Minimal Gallery Bar */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] px-4 py-2.5 font-mono text-[10px] tracking-[0.11em] uppercase text-[var(--muted)]">
        <span className="inline-flex items-center gap-2 text-[var(--ink)] font-semibold">
          <span
            className="h-2 w-2 bg-[var(--accent)] shrink-0"
            aria-hidden="true"
          />
          <span>FIG. 01 // WATCHING THE MACHINE</span>
        </span>
        <span className="text-[var(--accent)] font-semibold">
          {xrayActive ? "X-RAY SCAN" : "STENCIL PRINT"}
        </span>
      </div>

      {/* Main Stencil Artwork Canvas */}
      <div className="relative gallery-halftone flex-1 min-h-[290px] sm:min-h-[340px] flex items-center justify-center p-4 sm:p-5 overflow-hidden">
        <svg
          viewBox="0 0 440 350"
          className="w-full h-full max-w-[430px] overflow-visible"
          role="img"
          aria-label="Minimalist stencil illustration of a security CCTV camera watching a crimson balloon tethered to a padlock, with an interactive X-Ray threat wireframe overlay"
        >
          <defs>
            {/* Crisp halftone dot fill pattern for stencil shading */}
            <pattern
              id="stencilHalftone"
              width="7"
              height="7"
              patternUnits="userSpaceOnUse"
            >
              <circle
                cx="2.5"
                cy="2.5"
                r="1.35"
                fill="var(--ink)"
                fillOpacity="0.22"
              />
            </pattern>
            {/* Subtle crimson spray halo */}
            <radialGradient id="crimsonSpray" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#E11D48" stopOpacity="0.26" />
              <stop offset="68%" stopColor="#E11D48" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#E11D48" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Subtle Gallery Wall Stencil Shadow Patch */}
          <rect
            x="24"
            y="84"
            width="156"
            height="140"
            fill="url(#stencilHalftone)"
            opacity={xrayActive ? 0.25 : 0.75}
            style={{ transition: "opacity 280ms ease" }}
          />

          {/* === LAYER 1: TECHNO-BANKSY STENCIL CCTV CAMERA (LEFT) === */}
          <g
            style={{
              opacity: xrayActive ? 0.28 : 1,
              transition: "opacity 280ms ease",
            }}
          >
            {/* Wall mounting plate with stencil bolt cutouts */}
            <rect x="26" y="138" width="22" height="78" fill="var(--ink)" />
            <circle cx="37" cy="152" r="3" fill="var(--card)" />
            <circle cx="37" cy="202" r="3" fill="var(--card)" />

            {/* Articulated wall bracket arm (stencil bridge gap at joint) */}
            <path
              d="M52 164 L96 156 L99 170 L52 182 Z"
              fill="var(--ink)"
            />
            <circle cx="102" cy="161" r="8" fill="var(--ink)" />
            <circle cx="102" cy="161" r="3" fill="var(--card)" />

            {/* Vertical mount neck */}
            <path
              d="M97 151 L106 122 L117 125 L108 153 Z"
              fill="var(--ink)"
            />

            {/* Hanging stencil cable curve */}
            <path
              d="M48 184 C68 232, 118 226, 132 164"
              fill="none"
              stroke="var(--ink)"
              strokeWidth="4.5"
              strokeLinecap="round"
            />

            {/* Main CCTV Camera Housing (angled slightly down toward the balloon) */}
            <g transform="translate(132 118) rotate(13)">
              {/* Upper stencil sun-hood (separated by crisp stencil bridge gap) */}
              <path
                d="M-48 -28 L70 -28 L88 -12 L-42 -12 Z"
                fill="var(--ink)"
              />
              {/* Main camera body with crisp cutout stripe */}
              <path
                d="M-44 -7 L68 -7 L62 32 L-44 28 Z"
                fill="var(--ink)"
              />
              {/* Stencil air-vent cutouts on side of body */}
              <rect x="-26" y="3" width="24" height="4.5" fill="var(--card)" />
              <rect x="-26" y="12" width="18" height="4.5" fill="var(--card)" />

              {/* Front lens bezel + glass eye */}
              <path d="M72 -6 L86 -3 L82 28 L66 30 Z" fill="var(--ink)" />
              <ellipse
                cx="79"
                cy="12"
                rx="4.2"
                ry="11"
                fill="var(--card)"
              />
              <ellipse
                cx="80.5"
                cy="12"
                rx="2.2"
                ry="6"
                fill="#E11D48"
              />
            </g>
          </g>

          {/* === LAYER 2: CRIMSON SPRAY-ACCENTED BALLOON + HANGING LOCK (RIGHT) === */}
          <g>
            {/* Soft organic crimson spray-mist halo */}
            <circle cx="314" cy="126" r="76" fill="url(#crimsonSpray)" />

            {/* Subtle spray-paint mist stipple dots */}
            <g fill="#E11D48" opacity="0.65">
              <circle cx="255" cy="96" r="1.4" />
              <circle cx="248" cy="118" r="1" />
              <circle cx="366" cy="88" r="1.5" />
              <circle cx="378" cy="114" r="1.1" />
              <circle cx="362" cy="162" r="1.3" />
              <circle cx="272" cy="174" r="1.1" />
              <circle cx="312" cy="54" r="1.2" />
              <circle cx="344" cy="66" r="1.6" />
              <circle cx="278" cy="66" r="1.1" />
            </g>

            {/* Balloon string curving down to stenciled padlock */}
            <path
              d="M314 176 C310 212, 330 232, 318 262"
              fill="none"
              stroke="var(--ink)"
              strokeWidth="1.8"
              strokeLinecap="round"
            />

            {/* Crimson Balloon Silhouette (iconic slightly organic sphere/heart lift) */}
            <path
              d="M314 72 C345 72, 366 96, 366 126 C366 154, 344 174, 314 176 C284 174, 262 154, 262 126 C262 96, 283 72, 314 72 Z"
              fill="#E11D48"
              opacity={xrayActive ? 0.2 : 0.96}
              style={{ transition: "opacity 280ms ease" }}
            />
            {/* Balloon knot */}
            <polygon
              points="310,175 318,175 315.5,182 312.5,182"
              fill="#E11D48"
              opacity={xrayActive ? 0.35 : 0.96}
            />
            {/* Crisp stencil specular highlight cutout on balloon */}
            <path
              d="M286 96 C294 87, 306 84, 314 85"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3.5"
              strokeLinecap="round"
              opacity={xrayActive ? 0.2 : 0.85}
            />

            {/* Minimalist Stenciled Padlock dangling at end of string */}
            <g
              transform="translate(303 262)"
              opacity={xrayActive ? 0.35 : 1}
              style={{ transition: "opacity 280ms ease" }}
            >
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

          {/* === LAYER 3: INTERACTIVE X-RAY THREAT WIREFRAME OVERLAY === */}
          <g
            style={{
              opacity: xrayActive ? 1 : 0,
              transition: "opacity 260ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            pointerEvents="none"
          >
            {/* Camera internal X-Ray wireframe chassis & optical axis */}
            <g
              transform="translate(132 118) rotate(13)"
              fill="none"
              stroke="var(--ink)"
              strokeWidth="1.25"
            >
              <path d="M-48 -28 L70 -28 L88 -12 L-42 -12 Z" />
              <path d="M-44 -7 L68 -7 L62 32 L-44 28 Z" />
              <line
                x1="-38"
                y1="12"
                x2="82"
                y2="12"
                stroke="#E11D48"
                strokeDasharray="3 3"
              />
              <rect x="-12" y="1" width="38" height="22" stroke="#E11D48" />
              <circle cx="44" cy="12" r="7" stroke="#E11D48" />
              <circle cx="79" cy="12" r="3" fill="#E11D48" />
            </g>

            {/* Crimson FOV Scanning Cone from CCTV lens to Balloon & Padlock */}
            <polygon
              points="210,148 396,62 396,244"
              fill="#E11D48"
              fillOpacity="0.06"
            />
            <line
              x1="210"
              y1="148"
              x2="384"
              y2="72"
              stroke="#E11D48"
              strokeWidth="1.2"
              strokeDasharray="5 4"
            />
            <line
              x1="210"
              y1="148"
              x2="384"
              y2="232"
              stroke="#E11D48"
              strokeWidth="1.2"
              strokeDasharray="5 4"
            />
            <line
              x1="210"
              y1="148"
              x2="314"
              y2="126"
              stroke="#E11D48"
              strokeWidth="1.5"
            />

            {/* Balloon Wireframe Geodesic Core + Target Lock Reticle */}
            <circle
              cx="314"
              cy="126"
              r="52"
              fill="none"
              stroke="#E11D48"
              strokeWidth="1.5"
            />
            <ellipse
              cx="314"
              cy="126"
              rx="26"
              ry="52"
              fill="none"
              stroke="#E11D48"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <ellipse
              cx="314"
              cy="126"
              rx="52"
              ry="20"
              fill="none"
              stroke="#E11D48"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <circle cx="314" cy="126" r="5" fill="#E11D48" />

            {/* Reticle Corner Brackets around Target */}
            <g stroke="var(--ink)" strokeWidth="1.6" fill="none">
              <path d="M250 74 L250 62 L262 62" />
              <path d="M366 62 L378 62 L378 74" />
              <path d="M250 178 L250 190 L262 190" />
              <path d="M366 190 L378 190 L378 178" />
            </g>

            {/* Padlock X-Ray Wireframe + Network Trace */}
            <g
              transform="translate(303 262)"
              fill="none"
              stroke="#E11D48"
              strokeWidth="1.4"
            >
              <path d="M7 12 L7 6 A8 8 0 0 1 23 6 L23 12" />
              <rect x="2" y="12" width="26" height="22" />
              <line x1="2" y1="23" x2="28" y2="23" strokeDasharray="2 2" />
            </g>

            {/* Crisp Monospace X-Ray Telemetry Annotations */}
            <g
              fontFamily="var(--font-mono), monospace"
              fontSize="9.5"
              fontWeight="600"
              letterSpacing="0.08em"
            >
              <rect
                x="246"
                y="24"
                width="168"
                height="24"
                rx="2"
                fill="var(--card)"
                stroke="#E11D48"
                strokeWidth="1.2"
              />
              <text x="255" y="39" fill="#E11D48">
                {lens === "executive"
                  ? "TARGET: AI AGENT ACCESS"
                  : "ID: SP-AGENT // OAUTH2"}
              </text>

              <rect
                x="24"
                y="296"
                width="186"
                height="24"
                rx="2"
                fill="var(--card)"
                stroke="var(--ink)"
                strokeWidth="1.2"
              />
              <text x="33" y="311" fill="var(--ink)">
                {lens === "executive"
                  ? "STATUS: EXPOSURE MAPPED"
                  : "WIREFRAME: LEAST-PRIVILEGE"}
              </text>

              <text x="342" y="286" fill="var(--ink)" fontSize="8.5">
                LOCK: VERIFIED
              </text>
            </g>
          </g>
        </svg>
      </div>

      {/* Bottom Museum Exhibition Placard + X-Ray Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] bg-[var(--surface)] px-4 py-2.5">
        <span className="font-mono text-[10px] tracking-[0.08em] uppercase text-[var(--muted)]">
          HOVER ARTWORK OR TOGGLE X-RAY WIREFRAME
        </span>
        <button
          type="button"
          onClick={toggleXray}
          aria-pressed={xrayLocked}
          className={`gallery-control inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.09em] uppercase cursor-pointer ${
            xrayActive
              ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
              : "border-[var(--tag-border)] bg-[var(--card)] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
          }`}
        >
          <ScanEye className="h-3 w-3" aria-hidden="true" />
          <span>{xrayLocked ? "X-RAY: LOCKED" : "X-RAY VIEW"}</span>
        </button>
      </div>
    </div>
  );
}
