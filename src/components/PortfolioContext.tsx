"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useState,
  useSyncExternalStore,
} from "react";
import type { AudienceLens, SurfaceTheme } from "@/data/portfolio";
import { playMechanicalClick, type ClickKind } from "@/lib/audio";

interface PortfolioContextValue {
  theme: SurfaceTheme;
  setTheme: (theme: SurfaceTheme) => void;
  toggleTheme: () => void;
  lens: AudienceLens;
  lensGeneration: number;
  setLens: (lens: AudienceLens) => void;
  declassifiedAll: boolean;
  toggleDeclassifiedAll: () => void;
  soundEnabled: boolean;
  toggleSound: () => void;
  dossierOpen: boolean;
  openDossier: () => void;
  closeDossier: () => void;
  triggerClick: (kind?: ClickKind) => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

const listeners = new Set<() => void>();

function subscribePrefs(callback: () => void): () => void {
  listeners.add(callback);
  const onStorage = () => callback();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function notifyPrefs(): void {
  listeners.forEach((cb) => cb());
}

function getThemeSnapshot(): SurfaceTheme {
  const attr = document.documentElement.dataset.theme;
  if (attr === "night" || attr === "daylight") return attr;
  try {
    const saved = localStorage.getItem("bd-dossier-theme");
    if (saved === "night" || saved === "daylight") return saved;
  } catch {
    // ignore storage errors
  }
  return "daylight";
}

function getThemeServerSnapshot(): SurfaceTheme {
  return "daylight";
}

function getSoundSnapshot(): boolean {
  try {
    return localStorage.getItem("bd-switch-audio") !== "muted";
  } catch {
    return true;
  }
}

function getSoundServerSnapshot(): boolean {
  return true;
}

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(
    subscribePrefs,
    getThemeSnapshot,
    getThemeServerSnapshot
  );
  const soundEnabled = useSyncExternalStore(
    subscribePrefs,
    getSoundSnapshot,
    getSoundServerSnapshot
  );

  const [lens, setLensState] = useState<AudienceLens>("executive");
  const [lensGeneration, setLensGeneration] = useState<number>(0);
  const [declassifiedAll, setDeclassifiedAll] = useState<boolean>(false);
  const [dossierOpen, setDossierOpen] = useState<boolean>(false);

  const triggerClick = useCallback(
    (kind: ClickKind = "toggle") => {
      if (soundEnabled) {
        playMechanicalClick(kind);
      }
    },
    [soundEnabled]
  );

  const setTheme = useCallback(
    (next: SurfaceTheme) => {
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem("bd-dossier-theme", next);
      } catch {
        // ignore storage errors
      }
      notifyPrefs();
      if (soundEnabled) {
        playMechanicalClick("toggle");
      }
    },
    [soundEnabled]
  );

  const toggleTheme = useCallback(() => {
    setTheme(theme === "daylight" ? "night" : "daylight");
  }, [theme, setTheme]);

  const setLens = useCallback(
    (next: AudienceLens) => {
      if (next === lens) return;
      setLensState(next);
      setLensGeneration((g) => g + 1);
      if (soundEnabled) {
        playMechanicalClick("toggle");
      }
    },
    [lens, soundEnabled]
  );

  const toggleDeclassifiedAll = useCallback(() => {
    setDeclassifiedAll((prev) => !prev);
    if (soundEnabled) {
      playMechanicalClick("toggle");
    }
  }, [soundEnabled]);

  const toggleSound = useCallback(() => {
    const next = !soundEnabled;
    try {
      localStorage.setItem("bd-switch-audio", next ? "on" : "muted");
    } catch {
      // ignore storage errors
    }
    notifyPrefs();
    if (next) {
      playMechanicalClick("tick");
    }
  }, [soundEnabled]);

  const openDossier = useCallback(() => {
    if (soundEnabled) playMechanicalClick("drawer");
    setDossierOpen(true);
  }, [soundEnabled]);

  const closeDossier = useCallback(() => {
    setDossierOpen(false);
  }, []);

  return (
    <PortfolioContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        lens,
        lensGeneration,
        setLens,
        declassifiedAll,
        toggleDeclassifiedAll,
        soundEnabled,
        toggleSound,
        dossierOpen,
        openDossier,
        closeDossier,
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
