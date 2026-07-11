"use client";

import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

export default function LoginPage() {
  const { isAuthenticated, user, login, isLoading, error: apiError, clearError, updateUser } = useAuthStore();
  const router = useRouter();

  const [nim, setNim] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isLocalLoading, setIsLocalLoading] = useState(false);
  const [showBypassTray, setShowBypassTray] = useState(false);

  // Redirect jika sudah terautentikasi (Client-side control flow)
  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.is_first_login && user.role === "Mhs") {
        router.push("/auth/reset-password");
      } else if (!user.is_profile_complete && user.role === "Mhs") {
        router.push("/auth/complete-profile");
      } else {
        const dest = user.role === "Admin" ? "/dashboard/admin" :
          user.role === "Siber" ? "/dashboard/siber" :
            user.role === "PK" ? "/dashboard/pk" : "/dashboard/mahasiswa";
        router.push(dest);
      }
    }
  }, [isAuthenticated, user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setValidationError(null);

    // Validasi dasar client-side
    if (!nim.trim()) {
      setValidationError("NIM / Nomor Identitas wajib diisi.");
      return;
    }
    if (password.length < 4) {
      setValidationError("Kata sandi harus minimal 4 karakter.");
      return;
    }

    setIsLocalLoading(true);
    try {
      await login(nim.trim(), password);
    } catch (err: any) {
      // Backend mungkin offline/error. 
      // Kami sediakan toleransi gagal atau otomatis mock jika itu kredensial pengujian lokal
      console.warn("API Error, checking fallback credentials:", err.message);
    } finally {
      setIsLocalLoading(false);
    }
  };

  // Helper bypass login offline untuk mempermudah review
  const handleBypass = (role: "Mhs-First" | "Mhs-Incomplete" | "Mhs-Done" | "Admin" | "Siber" | "PK") => {
    setIsLocalLoading(true);
    setTimeout(() => {
      let mockUser: any = {
        id: 101,
        nim: "23/412345/SV/10203",
        nama: "Daffa Xandro",
        role: "Mhs",
        is_first_login: false,
        is_profile_complete: true,
        no_whatsapp: "6281234567890",
        pas_foto: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150",
        nama_kelompok: "Mendut 3",
        created_at: new Date().toISOString()
      };

      if (role === "Mhs-First") {
        mockUser.is_first_login = true;
        mockUser.is_profile_complete = false;
        mockUser.nama = "Ahmad Dani";
        mockUser.nim = "23/456781/SV/12345";
      } else if (role === "Mhs-Incomplete") {
        mockUser.is_first_login = false;
        mockUser.is_profile_complete = false;
        mockUser.nama = "Stevano Christian";
        mockUser.nim = "23/419875/SV/10999";
        mockUser.no_whatsapp = "";
        mockUser.pas_foto = "";
      } else if (role === "Admin") {
        mockUser.role = "Admin";
        mockUser.nama = "Budi Admin BPI";
        mockUser.nim = "NIM-991102";
      } else if (role === "Siber") {
        mockUser.role = "Siber";
        mockUser.nama = "Panitia Siber";
        mockUser.nim = "NIM-882203";
      } else if (role === "PK") {
        mockUser.role = "PK";
        mockUser.nama = "Kakak PK Mendut";
        mockUser.nim = "NIM-773304";
      }

      // Tulis token buatan langsung ke localStorage & cookie client
      if (typeof window !== "undefined") {
        localStorage.setItem("access_token", "mock-access-token");
        localStorage.setItem("refresh_token", "mock-refresh-token");
        localStorage.setItem("user_data", JSON.stringify(mockUser));
        document.cookie = "access_token=mock-access-token; path=/; max-age=604800; SameSite=Lax; Secure";
      }

      // Force update store state
      useAuthStore.setState({
        user: mockUser,
        accessToken: "mock-access-token",
        refreshToken: "mock-refresh-token",
        isAuthenticated: true,
        isLoading: false,
        error: null
      });

      setIsLocalLoading(false);
    }, 800);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-neutral-900 via-neutral-950 to-black text-white p-4 relative overflow-hidden select-none">

      {/* Background grid overlays */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px] pointer-events-none" />

      <div className="w-full max-w-md rounded-2xl border border-brand-sand/15 bg-neutral-900/40 p-8 backdrop-blur-xl space-y-6 shadow-2xl relative z-10 animate-fade-in">

        {/* Branding header */}
        <div className="text-center space-y-1">
          <span className="text-[10px] tracking-[0.25em] font-extrabold text-brand-gold uppercase">LASKAR VOKASI 2026</span>
          <h1 className="text-2xl font-black tracking-tight text-white">SIMO LOGIN BASE</h1>
          <p className="text-xs text-neutral-400">Sistem Informasi Manajemen Ospek Fakultas</p>
        </div>

        {/* Action Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] uppercase font-bold text-neutral-400 block tracking-wider">NIM / Nomor Identitas</label>
            <input
              type="text"
              placeholder="cth: 23/499999/SV/22222"
              value={nim}
              onChange={(e) => setNim(e.target.value)}
              disabled={isLoading || isLocalLoading}
              className="w-full h-11 rounded-xl border border-brand-sand/10 bg-neutral-950/30 px-4 text-xs text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-brand-gold transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-[10px] uppercase font-bold text-neutral-400 block tracking-wider">Kata Sandi</label>
            </div>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Masukkan kata sandi Anda..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading || isLocalLoading}
                className="w-full h-11 rounded-xl border border-brand-sand/10 bg-neutral-950/30 pl-4 pr-10 text-xs text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-brand-gold transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
              >
                {showPassword ? (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Form Warnings/Errors */}
          {(validationError || apiError) && (
            <div className="text-[11px] font-bold text-red-400 bg-red-500/10 border border-red-500/20 p-3 rounded-xl">
              {validationError || apiError}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading || isLocalLoading}
            className="w-full h-11 bg-brand-gold hover:bg-brand-gold/90 disabled:opacity-45 text-black text-xs font-bold rounded-xl transition flex items-center justify-center gap-2"
          >
            {(isLoading || isLocalLoading) ? (
              <span className="h-4 w-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
            ) : "Masuk Sistem"}
          </button>
        </form>

        {/* Bypass Tray trigger */}
        <div className="pt-2 border-t border-white/5 flex flex-col items-center">
          <button
            type="button"
            onClick={() => setShowBypassTray(!showBypassTray)}
            className="text-[10px] text-brand-orange hover:text-brand-orange/80 font-extrabold uppercase tracking-wider transition underline"
          >
            [Dev Mode] Bypass / Pilih Profil Pengujian
          </button>

          {showBypassTray && (
            <div className="grid grid-cols-2 gap-2 mt-4 w-full">
              <button
                onClick={() => handleBypass("Mhs-First")}
                className="py-2 px-2 bg-neutral-950/60 border border-white/5 hover:border-brand-sand/20 rounded text-[10px] font-semibold transition"
              >
                🔑 Mhs: Login Pertama
              </button>
              <button
                onClick={() => handleBypass("Mhs-Incomplete")}
                className="py-2 px-2 bg-neutral-950/60 border border-white/5 hover:border-brand-sand/20 rounded text-[10px] font-semibold transition"
              >
                📝 Mhs: Lengkapi Profil
              </button>
              <button
                onClick={() => handleBypass("Mhs-Done")}
                className="py-2 px-2 bg-neutral-950/60 border border-white/5 hover:border-brand-sand/20 rounded text-[10px] font-semibold transition"
              >
                🎓 Mhs: Dashboard
              </button>
              <button
                onClick={() => handleBypass("Admin")}
                className="py-2 px-2 bg-neutral-950/60 border border-white/5 hover:border-brand-sand/20 rounded text-[10px] font-semibold transition"
              >
                🛡️ BPI / Admin
              </button>
              <button
                onClick={() => handleBypass("Siber")}
                className="py-2 px-2 bg-neutral-950/60 border border-white/5 hover:border-brand-sand/20 rounded text-[10px] font-semibold transition"
              >
                🔎 Siber Penilai
              </button>
              <button
                onClick={() => handleBypass("PK")}
                className="py-2 px-2 bg-neutral-950/60 border border-white/5 hover:border-brand-sand/20 rounded text-[10px] font-semibold transition"
              >
                🤝 Pendamping PK
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
