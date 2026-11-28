"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { LanguageId } from "@/lib/dictionary-data";

export type DictionaryView = "explore" | "saved" | "recent" | "categories";
type DictionaryContextValue = {
  view: DictionaryView;
  setView: (view: DictionaryView) => void;
  language: LanguageId | "all";
  setLanguage: (language: LanguageId | "all") => void;
  savedIds: string[];
  toggleSaved: (id: string) => void;
  recentSearches: string[];
  addRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  notice: string;
  announce: (message: string) => void;
};

const DictionaryContext = createContext<DictionaryContextValue | null>(null);
const SAVED_KEY = "vocablese-dictionary-saved-v1";
const RECENT_KEY = "vocablese-dictionary-recent-v1";

function readStringArray(key: string): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string").slice(0, 500) : [];
  } catch { return []; }
}

export function DictionaryProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<DictionaryView>("explore");
  const [language, setLanguage] = useState<LanguageId | "all">("all");
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSavedIds(readStringArray(SAVED_KEY));
    setRecentSearches(readStringArray(RECENT_KEY).slice(0, 8));
    setReady(true);
    function sync(event: StorageEvent) {
      if (event.key === SAVED_KEY || event.key === null) setSavedIds(readStringArray(SAVED_KEY));
      if (event.key === RECENT_KEY || event.key === null) setRecentSearches(readStringArray(RECENT_KEY).slice(0, 8));
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(savedIds));
      localStorage.setItem(RECENT_KEY, JSON.stringify(recentSearches));
    } catch { setNotice("Your browser could not save changes. They will remain available for this visit."); }
  }, [savedIds, recentSearches, ready]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 5000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function toggleSaved(id: string) {
    setSavedIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  return (
    <DictionaryContext.Provider value={{ view, setView, language, setLanguage, savedIds, toggleSaved, recentSearches,
      addRecentSearch: (query) => {
        const clean = query.trim().slice(0, 100);
        if (clean) setRecentSearches((current) => [clean, ...current.filter((item) => item.toLocaleLowerCase() !== clean.toLocaleLowerCase())].slice(0, 8));
      },
      clearRecentSearches: () => setRecentSearches([]), mobileMenuOpen, setMobileMenuOpen, notice, announce: setNotice,
    }}>{children}</DictionaryContext.Provider>
  );
}

export function useDictionary() {
  const context = useContext(DictionaryContext);
  if (!context) throw new Error("Dictionary components must be inside DictionaryProvider.");
  return context;
}
