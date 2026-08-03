import { create } from "zustand";
import { User, AuthResponse } from "@/lib/api/types";
import { apiClient, setTokens as saveTokensToStorage, clearTokens as removeTokensFromStorage } from "@/lib/api/client";

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;

  // Actions
  initAuth: () => void;
  login: (nim: string, password: string, captchaToken: string | null) => Promise<AuthResponse>;
  logout: () => Promise<void>;
  updateUser: (updatedUser: Partial<User>) => void;
  setRefreshedTokens: (accessToken: string, refreshToken: string) => void;
  clearError: () => void;
}

// Helper untuk mengatur cookie di sisi client agar terbaca oleh Next.js Middleware
const setClientCookie = (name: string, value: string, maxAgeInSeconds = 7 * 24 * 60 * 60) => {
  if (typeof window !== "undefined") {
    const isSecure = window.location.protocol === "https:";
    const secureFlag = isSecure ? "; Secure" : "";
    document.cookie = `${name}=${value}; path=/; max-age=${maxAgeInSeconds}; SameSite=Lax${secureFlag}`;
  }
};

const removeClientCookie = (name: string) => {
  if (typeof window !== "undefined") {
    const isSecure = window.location.protocol === "https:";
    const secureFlag = isSecure ? "; Secure" : "";
    document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT; SameSite=Lax${secureFlag}`;
  }
};

export const normalizeUser = (apiUser: any): User => {
  if (!apiUser) return null as any;
  let name = apiUser.name || apiUser.nama || "User";
  if (name.includes("SIMO")) {
    name = name.replace(/\bSIMO\b/g, "").replace(/\s+/g, " ").trim();
  }
  return {
    id: typeof apiUser.id === "string" ? parseInt(apiUser.id) : apiUser.id,
    nim: apiUser.nim,
    name: name,
    role_id: apiUser.role_id ?? apiUser.role?.id ?? 0,
    role: typeof apiUser.role === "object"
      ? apiUser.role
      : { id: apiUser.role_id ?? 0, name: apiUser.role === "Mhs" ? "Mahasiswa" : (apiUser.role ?? "Mahasiswa") },
    group_id: apiUser.group_id ?? undefined,
    group: apiUser.group ?? undefined,
    program_studi_id: apiUser.program_studi_id ?? undefined,
    program_studi: apiUser.program_studi ?? undefined,
    is_first_login: apiUser.is_first_login,
    is_profile_complete: apiUser.is_profile_complete,
    whatsapp: apiUser.whatsapp || apiUser.no_whatsapp,
    photo_url: apiUser.photo_url || apiUser.pas_foto,
    created_at: apiUser.created_at || new Date().toISOString(),
    updated_at: apiUser.updated_at || new Date().toISOString(),
  };
};

export const useAuthStore = create<AuthState>((set, get) => {
  // Dengarkan event rotasi token dari axios client
  if (typeof window !== "undefined") {
    window.addEventListener("auth-tokens-refreshed", (event: any) => {
      const { accessToken, refreshToken } = event.detail;
      set({ accessToken, refreshToken });
      setClientCookie("token", accessToken);
    });

    window.addEventListener("auth-logout", () => {
      set({
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
        isInitialized: true,
        error: null,
      });
      if (typeof window !== "undefined") {
        localStorage.removeItem("user_data");
      }
      removeClientCookie("token");
    });
  }

  return {
    user: null,
    accessToken: null,
    refreshToken: null,
    isAuthenticated: false,
    isLoading: false,
    isInitialized: false,
    error: null,

    initAuth: () => {
      if (get().isInitialized) return;
      if (typeof window !== "undefined") {
        const token = localStorage.getItem("token");
        const refreshToken = localStorage.getItem("refresh_token");
        const storedUser = localStorage.getItem("user_data");
        let user: User | null = null;
        if (storedUser) {
          try {
            user = JSON.parse(storedUser);
            if (user && user.name && user.name.includes("SIMO")) {
              user.name = user.name.replace(/\bSIMO\b/g, "").replace(/\s+/g, " ").trim();
              localStorage.setItem("user_data", JSON.stringify(user));
            }
          } catch {
            user = null;
          }
        }
        set({
          accessToken: token,
          refreshToken: refreshToken,
          user: user,
          isAuthenticated: !!token,
          isInitialized: true,
        });
      } else {
        set({ isInitialized: true });
      }
    },

    login: async (nim, password, captchaToken) => {
      set({ isLoading: true, error: null });
      try {
        const response = await apiClient.post<any>("/auth/login", { nim, password, captcha_token: captchaToken ?? "" });
        const { token, refresh_token, user: apiUser } = response.data;
        const normalizedUser = normalizeUser(apiUser);

        // Simpan access token & refresh token ke localStorage & cookie
        saveTokensToStorage(token, refresh_token || "");
        setClientCookie("token", token);

        if (typeof window !== "undefined") {
          localStorage.setItem("user_data", JSON.stringify(normalizedUser));
        }

        set({
          user: normalizedUser,
          accessToken: token,
          refreshToken: refresh_token || "",
          isAuthenticated: true,
          isLoading: false,
          isInitialized: true,
        });

        return { token, refresh_token: refresh_token || "", user: normalizedUser };
      } catch (err: any) {
        const errorMessage = err.response?.data?.message || "NIM atau password salah.";
        set({ error: errorMessage, isLoading: false, isInitialized: true });
        throw new Error(errorMessage);
      }
    },

    logout: async () => {
      set({ isLoading: true });
      try {
        const refreshToken = localStorage.getItem("refresh_token");
        // Kirim refresh_token ke backend agar dicabut dari Redis
        await apiClient.post("/auth/logout", { refresh_token: refreshToken || "" }).catch(() => { });
      } finally {
        removeTokensFromStorage();
        removeClientCookie("token");

        if (typeof window !== "undefined") {
          localStorage.removeItem("user_data");
        }

        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
          isLoading: false,
          isInitialized: true,
          error: null,
        });
      }
    },

    updateUser: (updatedUser) => {
      set((state) => {
        if (!state.user) return state;
        const newUser = { ...state.user, ...updatedUser };

        if (typeof window !== "undefined") {
          localStorage.setItem("user_data", JSON.stringify(newUser));
        }

        return { user: newUser };
      });
    },

    setRefreshedTokens: (accessToken, refreshToken) => {
      saveTokensToStorage(accessToken, refreshToken);
      setClientCookie("token", accessToken);
      set({ accessToken, refreshToken });
    },

    clearError: () => set({ error: null }),
  };
});
