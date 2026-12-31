import React from "react";

interface SectionCrosshairsProps {
  top?: boolean;
  bottom?: boolean;
}

/**
 * Architectural `+` registration crosshairs placed cleanly at section grid intersections.
 */
export function SectionCrosshairs({
  top = true,
  bottom = false,
}: SectionCrosshairsProps) {
  return (
    <>
      {top && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none select-none absolute -top-[9px] left-2 sm:left-4 lg:left-6 font-mono text-[13px] leading-none text-[var(--border-strong)] z-10"
          >
            +
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none select-none absolute -top-[9px] right-2 sm:right-4 lg:right-6 font-mono text-[13px] leading-none text-[var(--border-strong)] z-10"
          >
            +
          </span>
        </>
      )}
      {bottom && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none select-none absolute -bottom-[9px] left-2 sm:left-4 lg:left-6 font-mono text-[13px] leading-none text-[var(--border-strong)] z-10"
          >
            +
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none select-none absolute -bottom-[9px] right-2 sm:right-4 lg:right-6 font-mono text-[13px] leading-none text-[var(--border-strong)] z-10"
          >
            +
          </span>
        </>
      )}
    </>
  );
}
