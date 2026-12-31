"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type {
  AudienceLens,
  SurfaceTheme,
  ThemePreference,
} from "@/data/portfolio";

interface PortfolioContextValue {
  theme: SurfaceTheme;
  themePreference: ThemePreference;
  toggleTheme: () => void;
  setThemePreference: (pref: ThemePreference) => void;
  lens: AudienceLens;
  setLens: (lens: AudienceLens) => void;
  pulseScrub: number;
  setPulseScrub: React.Dispatch<React.SetStateAction<number>>;
  contactOpen: boolean;
  openContact: () => void;
  closeContact: () => void;
  triggerClick: (kind?: "toggle" | "tick" | "drawer") => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

const LENS_STORAGE_KEY = "portfolio-reading-lens";
const THEME_STORAGE_KEY = "color-scheme";

function getSystemTheme(): SurfaceTheme {
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

function applyThemeToDocument(pref: ThemePreference) {
  if (typeof document === "undefined") return;
  const resolved = pref === "system" ? getSystemTheme() : pref;
  document.documentElement.dataset.theme = resolved;
  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="color-scheme"]'
  );
  if (meta) {
    meta.content = pref === "system" ? "dark light" : pref;
  }
}

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [lens, setLensState] = useState<AudienceLens>("plain");
  const [themePreference, setThemePrefState] =
    useState<ThemePreference>("system");
  const [resolvedTheme, setResolvedTheme] = useState<SurfaceTheme>("dark");
  const [pulseScrub, setPulseScrub] = useState<number>(50);
  const [contactOpen, setContactOpen] = useState<boolean>(false);

  // Hydrate persisted reading mode & theme preference without blocking SSR
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      try {
        const savedLens = window.localStorage.getItem(LENS_STORAGE_KEY);
        if (savedLens === "plain" || savedLens === "technical") {
          setLensState(savedLens);
        }

        const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
        const initialPref: ThemePreference =
          savedTheme === "light" || savedTheme === "dark" ? savedTheme : "system";
        setThemePrefState(initialPref);
        const initialResolved =
          initialPref === "system" ? getSystemTheme() : initialPref;
        setResolvedTheme(initialResolved);
        applyThemeToDocument(initialPref);
      } catch {
        const sys = getSystemTheme();
        setResolvedTheme(sys);
        applyThemeToDocument("system");
      }
    });

    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const onSystemChange = () => {
      setThemePrefState((currentPref) => {
        if (currentPref === "system") {
          const next = getSystemTheme();
          setResolvedTheme(next);
          applyThemeToDocument("system");
        }
        return currentPref;
      });
    };
    mq.addEventListener("change", onSystemChange);

    const onStorage = (e: StorageEvent) => {
      if (e.key === THEME_STORAGE_KEY) {
        const nextPref: ThemePreference =
          e.newValue === "light" || e.newValue === "dark"
            ? e.newValue
            : "system";
        setThemePrefState(nextPref);
        setResolvedTheme(nextPref === "system" ? getSystemTheme() : nextPref);
        applyThemeToDocument(nextPref);
      }
      if (
        e.key === LENS_STORAGE_KEY &&
        (e.newValue === "plain" || e.newValue === "technical")
      ) {
        setLensState(e.newValue);
      }
    };
    window.addEventListener("storage", onStorage);

    return () => {
      window.cancelAnimationFrame(raf);
      mq.removeEventListener("change", onSystemChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const setLens = useCallback((next: AudienceLens) => {
    setLensState((prev) => (prev === next ? prev : next));
    try {
      window.localStorage.setItem(LENS_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors in private browsing
    }
  }, []);

  const setThemePreference = useCallback((pref: ThemePreference) => {
    setThemePrefState(pref);
    const nextResolved = pref === "system" ? getSystemTheme() : pref;
    setResolvedTheme(nextResolved);
    applyThemeToDocument(pref);
    try {
      if (pref === "system") {
        window.localStorage.removeItem(THEME_STORAGE_KEY);
      } else {
        window.localStorage.setItem(THEME_STORAGE_KEY, pref);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleTheme = useCallback(() => {
    const target: SurfaceTheme = resolvedTheme === "dark" ? "light" : "dark";
    const sys = getSystemTheme();
    const nextPref: ThemePreference = target === sys ? "system" : target;
    setThemePreference(nextPref);
  }, [resolvedTheme, setThemePreference]);

  const openContact = useCallback(() => {
    setContactOpen(true);
  }, []);

  const closeContact = useCallback(() => {
    setContactOpen(false);
  }, []);

  const triggerClick = useCallback(() => {
    // Intentionally silent — no unexpected browser audio.
  }, []);

  return (
    <PortfolioContext.Provider
      value={{
        theme: resolvedTheme,
        themePreference,
        toggleTheme,
        setThemePreference,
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
