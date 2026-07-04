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
  theme: "dark", // default theme
  isReducedMotion: false,
  performanceMode: "high-end",

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  
  setSidebar: (open) => set({ sidebarOpen: open }),

  toggleTheme: () =>
    set((state) => {
      const nextTheme = state.theme === "light" ? "dark" : "light";
      if (typeof window !== "undefined") {
        document.documentElement.classList.toggle("dark", nextTheme === "dark");
      }
      return { theme: nextTheme };
    }),

  setTheme: (theme) =>
    set(() => {
      if (typeof window !== "undefined") {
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

    // Detect system dark mode preference jika belum diubah user
    const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const systemTheme = darkQuery.matches ? "dark" : "light";
    set({ theme: systemTheme });
    document.documentElement.classList.toggle("dark", systemTheme === "dark");

    const darkListener = (e: MediaQueryListEvent) => {
      const currentStoredTheme = localStorage.getItem("theme");
      if (!currentStoredTheme) {
        const nextTheme = e.matches ? "dark" : "light";
        set({ theme: nextTheme });
        document.documentElement.classList.toggle("dark", nextTheme === "dark");
      }
    };
    darkQuery.addEventListener("change", darkListener);
  },
}));
