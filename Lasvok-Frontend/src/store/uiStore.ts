import { create } from "zustand";

interface UiState {
  sidebarOpen: boolean;
  theme: "light" | "dark";
  isReducedMotion: boolean;
  performanceMode: "low-end" | "high-end";

  // Actions
  toggleSidebar: () => void;
  setSidebar: (open: boolean) => void;
  toggleTheme: () => void;
  setTheme: (theme: "light" | "dark") => void;
  setReducedMotion: (reduced: boolean) => void;
  setPerformanceMode: (mode: "low-end" | "high-end") => void;
  detectSystemPreferences: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  sidebarOpen: false,
  theme: "light", // default theme
  isReducedMotion: false,
  performanceMode: "high-end",

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  setSidebar: (open) => set({ sidebarOpen: open }),

  toggleTheme: () =>
    set((state) => {
      const nextTheme = state.theme === "light" ? "dark" : "light";
      if (typeof window !== "undefined") {
        localStorage.setItem("theme", nextTheme);
        document.documentElement.classList.toggle("dark", nextTheme === "dark");
      }
      return { theme: nextTheme };
    }),

  setTheme: (theme) =>
    set(() => {
      if (typeof window !== "undefined") {
        localStorage.setItem("theme", theme);
        document.documentElement.classList.toggle("dark", theme === "dark");
      }
      return { theme };
    }),

  setReducedMotion: (reduced) =>
    set((state) => ({
      isReducedMotion: reduced,
      // Jika user meminta reduced motion, matikan juga efek-efek grafis berat
      performanceMode: reduced ? "low-end" : state.performanceMode,
    })),

  setPerformanceMode: (mode) => set({ performanceMode: mode }),

  detectSystemPreferences: () => {
    if (typeof window === "undefined") return;

    // Detect prefers-reduced-motion
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    set((state) => ({
      isReducedMotion: motionQuery.matches,
      performanceMode: motionQuery.matches ? "low-end" : state.performanceMode,
    }));

    // Listener jika preferensi motion system berubah
    const motionListener = (e: MediaQueryListEvent) => {
      set((state) => ({
        isReducedMotion: e.matches,
        performanceMode: e.matches ? "low-end" : state.performanceMode,
      }));
    };
    motionQuery.addEventListener("change", motionListener);

    // Dapatkan preferensi tersimpan atau gunakan default 'light'
    const storedTheme = localStorage.getItem("theme");
    const activeTheme = storedTheme === "dark" || storedTheme === "light" ? storedTheme : "light";
    set({ theme: activeTheme });
    document.documentElement.classList.toggle("dark", activeTheme === "dark");

    const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const darkListener = (e: MediaQueryListEvent) => {
      const currentStoredTheme = localStorage.getItem("theme");
      if (!currentStoredTheme) {
        // Enforce default white mode, ignore auto dark system theme changes unless manually toggled
        set({ theme: "light" });
        document.documentElement.classList.remove("dark");
      }
    };
    darkQuery.addEventListener("change", darkListener);
  },
}));
