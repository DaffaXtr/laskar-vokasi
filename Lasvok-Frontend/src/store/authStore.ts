import { create } from "zustand";
import { User, AuthResponse } from "@/lib/api/types";
import { apiClient, setTokens as saveTokensToStorage, clearTokens as removeTokensFromStorage } from "@/lib/api/client";

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  login: (nim: string, password: string) => Promise<AuthResponse>;
  logout: () => Promise<void>;
  updateUser: (updatedUser: Partial<User>) => void;
  setRefreshedTokens: (accessToken: string, refreshToken: string) => void;
  clearError: () => void;
}

// Helper untuk mengatur cookie di sisi client agar terbaca oleh Next.js Middleware
const setClientCookie = (name: string, value: string, maxAgeInSeconds = 7 * 24 * 60 * 60) => {
  if (typeof window !== "undefined") {
    document.cookie = `${name}=${value}; path=/; max-age=${maxAgeInSeconds}; SameSite=Lax; Secure`;
  }
};

const removeClientCookie = (name: string) => {
  if (typeof window !== "undefined") {
    document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT; SameSite=Lax; Secure`;
  }
};

export const useAuthStore = create<AuthState>((set) => {
  // Inisialisasi state awal dengan memeriksa localStorage jika di browser
  let initialUser: User | null = null;
  let initialAccessToken: string | null = null;
  let initialRefreshToken: string | null = null;

  if (typeof window !== "undefined") {
    initialAccessToken = localStorage.getItem("access_token");
    initialRefreshToken = localStorage.getItem("refresh_token");
    const storedUser = localStorage.getItem("user_data");
    if (storedUser) {
      try {
        initialUser = JSON.parse(storedUser);
      } catch {
        initialUser = null;
      }
    }
  }

  // Dengarkan event rotasi token dari axios client
  if (typeof window !== "undefined") {
    window.addEventListener("auth-tokens-refreshed", (event: any) => {
      const { accessToken, refreshToken } = event.detail;
      set({ accessToken, refreshToken });
      setClientCookie("access_token", accessToken);
    });

    window.addEventListener("auth-logout", () => {
      set({
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
        error: null,
      });
      if (typeof window !== "undefined") {
        localStorage.removeItem("user_data");
      }
      removeClientCookie("access_token");
    });
  }

  return {
    user: initialUser,
    accessToken: initialAccessToken,
    refreshToken: initialRefreshToken,
    isAuthenticated: !!initialAccessToken,
    isLoading: false,
    error: null,

    login: async (nim, password) => {
      set({ isLoading: true, error: null });
      try {
        const response = await apiClient.post<any>("/auth/login", { nim, password });
        const { token, refresh_token, user } = response.data.data as AuthResponse;

        // Simpan token ke localStorage & cookie
        saveTokensToStorage(token, refresh_token);
        setClientCookie("access_token", token);
        
        if (typeof window !== "undefined") {
          localStorage.setItem("user_data", JSON.stringify(user));
        }

        set({
          user,
          accessToken: token,
          refreshToken: refresh_token,
          isAuthenticated: true,
          isLoading: false,
        });

        return { token, refresh_token, user };
      } catch (err: any) {
        const errorMessage = err.response?.data?.message || "NIM atau password salah.";
        set({ error: errorMessage, isLoading: false });
        throw new Error(errorMessage);
      }
    },

    logout: async () => {
      set({ isLoading: true });
      try {
        // Panggil endpoint logout di backend (opsional, mengabaikan error jika backend offline)
        await apiClient.post("/auth/logout").catch(() => {});
      } finally {
        removeTokensFromStorage();
        removeClientCookie("access_token");
        
        if (typeof window !== "undefined") {
          localStorage.removeItem("user_data");
        }

        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
          isLoading: false,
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
      setClientCookie("access_token", accessToken);
      set({ accessToken, refreshToken });
    },

    clearError: () => set({ error: null }),
  };
});
