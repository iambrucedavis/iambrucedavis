"use client";

import React, { useRef, useState } from "react";

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  disabled?: boolean;
}

/**
 * Subtle hardware 3D pointer-tilt hover physics on portfolio cards.
 */
export function TiltCard({
  children,
  className = "",
  maxTilt = 2.6,
  disabled = false,
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState<string>(
    "perspective(1200px) rotateX(0deg) rotateY(0deg)"
  );
  const [isHovering, setIsHovering] = useState<boolean>(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    // Do not tilt while interacting directly with the Signal-to-Noise slider or interactive inputs
    const target = e.target as HTMLElement | null;
    if (target?.closest("[data-no-tilt='true']")) {
      if (isHovering) {
        setIsHovering(false);
        setTransform("perspective(1200px) rotateX(0deg) rotateY(0deg)");
      }
      return;
    }

    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;

    const rotateY = +(px * maxTilt * 2).toFixed(2);
    const rotateX = +(-py * maxTilt * 2).toFixed(2);

    setIsHovering(true);
    setTransform(
      `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`
    );
  };

  const handleMouseLeave = () => {
    setIsHovering(false);
    setTransform("perspective(1200px) rotateX(0deg) rotateY(0deg)");
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform,
        transition: isHovering
          ? "transform 90ms ease-out"
          : "transform 340ms cubic-bezier(0.22, 1, 0.36, 1)",
        transformStyle: "preserve-3d",
      }}
      className={className}
    >
      {children}
    </div>
  );
}
