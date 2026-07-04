import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

// Helpers untuk token localStorage (client-side only)
export const getAccessToken = (): string | null => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("access_token");
  }
  return null;
};

export const getRefreshToken = (): string | null => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("refresh_token");
  }
  return null;
};

export const setTokens = (accessToken: string, refreshToken: string): void => {
  if (typeof window !== "undefined") {
    localStorage.setItem("access_token", accessToken);
    localStorage.setItem("refresh_token", refreshToken);
  }
};

export const clearTokens = (): void => {
  if (typeof window !== "undefined") {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
  }
};

// Buat instance Axios
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request Interceptor: Menambahkan JWT ke header Authorization secara otomatis
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getAccessToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Antrean untuk menampung request yang gagal saat refresh token sedang diproses
interface FailedRequest {
  resolve: (token: string) => void;
  reject: (err: any) => void;
}

let isRefreshing = false;
let failedQueue: FailedRequest[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (token) {
      prom.resolve(token);
    } else {
      prom.reject(error);
    }
  });
  failedQueue = [];
};

// Response Interceptor: Menangani error 401 dan melakukan rotasi JWT token secara dinamis
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // Jika error bukan 401, atau request sudah pernah dicoba ulang (retry)
    if (!error.response || error.response.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

    // Tandai request ini sudah melalui proses retry
    originalRequest._retry = true;

    // Jika endpoint refresh itu sendiri yang gagal, langsung logout
    if (originalRequest.url?.includes("/auth/refresh")) {
      clearTokens();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("auth-logout"));
        window.location.href = "/login";
      }
      return Promise.reject(error);
    }

    if (isRefreshing) {
      // Jika refresh token sedang berjalan, masukkan request ke antrean
      return new Promise((resolve, reject) => {
        failedQueue.push({
          resolve: (token: string) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            }
            resolve(apiClient(originalRequest));
          },
          reject: (err: any) => {
            reject(err);
          },
        });
      });
    }

    isRefreshing = true;
    const refreshToken = getRefreshToken();

    if (!refreshToken) {
      clearTokens();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("auth-logout"));
        window.location.href = "/login";
      }
      return Promise.reject(new Error("Refresh token tidak ditemukan. Sesi berakhir."));
    }

    try {
      // Panggil endpoint refresh token
      const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
        refresh_token: refreshToken,
      });

      const { token: newAccessToken, refresh_token: newRefreshToken } = response.data.data;

      // Simpan token baru
      setTokens(newAccessToken, newRefreshToken);
      
      // Kirim event agar state store (Zustand) diperbarui jika mendengarkan
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("auth-tokens-refreshed", {
            detail: { accessToken: newAccessToken, refreshToken: newRefreshToken },
          })
        );
      }

      // Jalankan seluruh request dalam antrean dengan token baru
      processQueue(null, newAccessToken);

      // Jalankan request original yang gagal
      if (originalRequest.headers) {
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      }
      return apiClient(originalRequest);
    } catch (refreshError) {
      // Jika refresh token gagal/kedaluwarsa, hapus token dan alihkan ke login
      processQueue(refreshError, null);
      clearTokens();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("auth-logout"));
        window.location.href = "/login";
      }
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);
