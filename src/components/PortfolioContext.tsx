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

export type EasterEggId = "cctv-lens" | "xray-marker" | "footer-stencil";

interface PortfolioContextValue {
  theme: SurfaceTheme;
  setTheme: (theme: SurfaceTheme) => void;
  toggleTheme: () => void;
  lens: AudienceLens;
  setLens: (lens: AudienceLens) => void;
  pulseScrub: number;
  setPulseScrub: React.Dispatch<React.SetStateAction<number>>;
  soundEnabled: boolean;
  toggleSound: () => void;
  contactOpen: boolean;
  openContact: () => void;
  closeContact: () => void;
  discoveredEggs: EasterEggId[];
  lastDiscovered: EasterEggId | null;
  discoverEgg: (id: EasterEggId) => void;
  resetEggs: () => void;
  labVaultOpen: boolean;
  openLabVault: () => void;
  closeLabVault: () => void;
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
  if (attr === "dark" || attr === "light") return attr;
  try {
    const saved = localStorage.getItem("bd-gallery-theme");
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    // ignore storage errors
  }
  return "light";
}

function getThemeServerSnapshot(): SurfaceTheme {
  return "light";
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
  const [pulseScrub, setPulseScrub] = useState<number>(50);
  const [contactOpen, setContactOpen] = useState<boolean>(false);
  const [discoveredEggs, setDiscoveredEggs] = useState<EasterEggId[]>([]);
  const [lastDiscovered, setLastDiscovered] = useState<EasterEggId | null>(null);
  const [labVaultOpen, setLabVaultOpen] = useState<boolean>(false);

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
        localStorage.setItem("bd-gallery-theme", next);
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
    setTheme(theme === "light" ? "dark" : "light");
  }, [theme, setTheme]);

  const setLens = useCallback(
    (next: AudienceLens) => {
      if (next === lens) return;
      setLensState(next);
      if (soundEnabled) {
        playMechanicalClick("toggle");
      }
    },
    [lens, soundEnabled]
  );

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

  const openContact = useCallback(() => {
    if (soundEnabled) playMechanicalClick("drawer");
    setContactOpen(true);
  }, [soundEnabled]);

  const closeContact = useCallback(() => {
    setContactOpen(false);
  }, []);

  const discoverEgg = useCallback(
    (id: EasterEggId) => {
      setDiscoveredEggs((prev) => {
        if (prev.includes(id)) return prev;
        if (soundEnabled) playMechanicalClick("toggle");
        setLastDiscovered(id);
        return [...prev, id];
      });
    },
    [soundEnabled]
  );

  const resetEggs = useCallback(() => {
    if (soundEnabled) playMechanicalClick("tick");
    setDiscoveredEggs([]);
    setLastDiscovered(null);
    setLabVaultOpen(false);
  }, [soundEnabled]);

  const openLabVault = useCallback(() => {
    if (soundEnabled) playMechanicalClick("drawer");
    setLabVaultOpen(true);
  }, [soundEnabled]);

  const closeLabVault = useCallback(() => {
    setLabVaultOpen(false);
  }, []);

  return (
    <PortfolioContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        lens,
        setLens,
        pulseScrub,
        setPulseScrub,
        soundEnabled,
        toggleSound,
        contactOpen,
        openContact,
        closeContact,
        discoveredEggs,
        lastDiscovered,
        discoverEgg,
        resetEggs,
        labVaultOpen,
        openLabVault,
        closeLabVault,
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
