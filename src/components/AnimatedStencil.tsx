"use client";

import React from "react";
import Image from "next/image";

export type StencilVariant = "glassbox" | "shadowvet" | "nightwatch";

interface AnimatedStencilProps {
  variant: StencilVariant;
  src: string;
  alt?: string;
  priority?: boolean;
  compact?: boolean;
  className?: string;
}

/**
 * Clean, accessible editorial spot illustration.
 * Purely visual (not a fake focusable button), adapts cleanly across Light & Dark themes,
 * and avoids continuous distracting motion for cognitive/vestibular accessibility.
 */
export function AnimatedStencil({
  src,
  alt = "",
  priority = false,
  compact = false,
  className = "",
}: AnimatedStencilProps) {
  return (
    <div
      aria-hidden={alt === "" ? "true" : undefined}
      className={`relative select-none transition-transform duration-300 ease-out group-hover:scale-[1.03] ${className}`}
    >
      <Image
        src={src}
        alt={alt}
        width={compact ? 128 : 440}
        height={compact ? 128 : 440}
        priority={priority}
        sizes={compact ? "64px" : "(max-width: 768px) 160px, 220px"}
        className="h-full w-full object-contain stencil-adaptive"
      />
    </div>
  );
}
