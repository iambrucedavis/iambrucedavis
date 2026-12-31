"use client";

import React, { useEffect, useRef, useState } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*-";

interface ScrambleTextProps {
  text: string;
  triggerKey: number | string;
  className?: string;
}

/**
 * Crisp monospace scramble-text "declassification" animation triggered on Audience Lens switches.
 */
export function ScrambleText({
  text,
  triggerKey,
  className,
}: ScrambleTextProps) {
  const [display, setDisplay] = useState<string>(text);
  const prevTriggerRef = useRef<number | string>(triggerKey);
  const prevTextRef = useRef<string>(text);

  useEffect(() => {
    const triggerChanged = prevTriggerRef.current !== triggerKey;
    const textChanged = prevTextRef.current !== text;
    prevTriggerRef.current = triggerKey;
    prevTextRef.current = text;

    if (!triggerChanged && !textChanged) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion) {
      const raf = requestAnimationFrame(() => setDisplay(text));
      return () => cancelAnimationFrame(raf);
    }

    let frame = 0;
    const totalFrames = Math.max(12, Math.min(20, text.length + 6));
    let rafId = 0;

    const tick = () => {
      frame += 1;
      const progress = frame / totalFrames;
      const revealedCount = Math.floor(progress * text.length);

      let next = "";
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch === " " || ch === "/" || ch === "·" || ch === ":") {
          next += ch;
        } else if (i < revealedCount) {
          next += ch;
        } else {
          const idx = (frame * 7 + i * 13) % GLYPHS.length;
          next += GLYPHS[idx];
        }
      }

      setDisplay(next);

      if (frame < totalFrames) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(text);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [text, triggerKey]);

  return (
    <span className={className} aria-label={text}>
      {display}
    </span>
  );
}
