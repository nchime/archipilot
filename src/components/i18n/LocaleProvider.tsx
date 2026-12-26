"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { Globe } from "lucide-react";
import {
  setActiveLocale,
  UI_TEXT,
  type Locale,
  type UiTextDict,
} from "@/lib/i18n";

const LOCALE_STORAGE_KEY = "archipilot_locale_v1";

interface LocaleContextValue {
  locale: Locale;
  t: UiTextDict;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: "ko",
  t: UI_TEXT.ko,
  setLocale: () => {},
  toggleLocale: () => {},
});

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("ko");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
      if (saved === "ko" || saved === "en") {
        setLocaleState(saved);
        setActiveLocale(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    setActiveLocale(next);
    if (typeof document !== "undefined") {
      document.documentElement.lang = next;
    }
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale(locale === "ko" ? "en" : "ko");
  }, [locale, setLocale]);

  return (
    <LocaleContext.Provider
      value={{ locale, t: UI_TEXT[locale], setLocale, toggleLocale }}
    >
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  return useContext(LocaleContext);
}

export function LocaleToggleButton({ className = "" }: { className?: string }) {
  const { locale, toggleLocale } = useLocale();
  const isKo = locale === "ko";

  return (
    <button
      type="button"
      onClick={toggleLocale}
      title={isKo ? "Switch to English" : "한국어로 전환"}
      aria-label={isKo ? "Switch to English" : "한국어로 전환"}
      className={`inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-slate-100 transition-colors hover:bg-white/20 ${className}`}
    >
      <Globe className="h-3.5 w-3.5 text-emerald-300" />
      <span className="font-mono text-[11px] font-bold tracking-wide">
        {isKo ? "EN" : "한"}
      </span>
    </button>
  );
}
