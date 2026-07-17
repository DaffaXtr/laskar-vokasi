"use client";

import React, { useEffect, useState } from "react";
import { useUiStore } from "@/store/uiStore";

export default function ThemeTogglerTwo() {
  const { theme, toggleTheme } = useUiStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <button
      onClick={toggleTheme}
      aria-label="Ubah Tema"
      title={theme === "light" ? "Matikan Lampu (Tema Gelap)" : "Nyalakan Lampu (Tema Terang)"}
      className="inline-flex h-11 px-4 items-center justify-center gap-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-800 dark:bg-neutral-900 dark:hover:bg-neutral-800 dark:text-neutral-200 transition-colors border border-neutral-200 dark:border-white/5 font-semibold text-xs shadow-sm shadow-black/5"
    >
      {theme === "light" ? (
        <>
          <svg
            className="w-4 h-4 text-neutral-600"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
          </svg>
          <span>Tema Gelap</span>
        </>
      ) : (
        <>
          <svg
            className="w-4 h-4 text-amber-500 animate-pulse"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m12.728 12.728l-.707.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
          </svg>
          <span>Tema Terang</span>
        </>
      )}
    </button>
  );
}
