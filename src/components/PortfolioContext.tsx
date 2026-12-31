"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import type { AudienceLens, SurfaceTheme } from "@/data/portfolio";

interface PortfolioContextValue {
  theme: SurfaceTheme;
  lens: AudienceLens;
  setLens: (lens: AudienceLens) => void;
  pulseScrub: number;
  setPulseScrub: React.Dispatch<React.SetStateAction<number>>;
  contactOpen: boolean;
  openContact: () => void;
  closeContact: () => void;
  /** No-op preserved for interactive project sub-views (UI click audio disabled) */
  triggerClick: (kind?: "toggle" | "tick" | "drawer") => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [lens, setLensState] = useState<AudienceLens>("executive");
  const [pulseScrub, setPulseScrub] = useState<number>(50);
  const [contactOpen, setContactOpen] = useState<boolean>(false);

  const setLens = useCallback((next: AudienceLens) => {
    setLensState((prev) => (prev === next ? prev : next));
  }, []);

  const openContact = useCallback(() => {
    setContactOpen(true);
  }, []);

  const closeContact = useCallback(() => {
    setContactOpen(false);
  }, []);

  const triggerClick = useCallback(() => {
    // Intentionally silent — no unexpected browser audio on recruiter workstations.
  }, []);

  return (
    <PortfolioContext.Provider
      value={{
        theme: "light",
        lens,
        setLens,
        pulseScrub,
        setPulseScrub,
        contactOpen,
        openContact,
        closeContact,
        triggerClick,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error("usePortfolio must be used within a PortfolioProvider");
  }
  return ctx;
}
