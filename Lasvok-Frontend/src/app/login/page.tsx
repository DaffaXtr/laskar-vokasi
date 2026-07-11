"use client";

import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import Link from "next/link";

export default function LoginPage() {
  const { isAuthenticated, user, login, isLoading, error: apiError, clearError } = useAuthStore();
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
      let dest = "/dashboard/mahasiswa";
      if (user.role === "Admin") {
        dest = "/dashboard/admin";
      } else if (user.role === "Siber") {
        dest = "/dashboard/siber";
      } else if (user.role === "PK") {
        dest = "/dashboard/pk";
      } else if (user.role === "Mhs") {
        if (user.is_first_login) {
          dest = "/auth/reset-password";
        } else if (!user.is_profile_complete) {
          dest = "/auth/complete-profile";
        }
      }
      router.push(dest);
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
      const res = await login(nim.trim(), password);
      // Jika login API sukses, redirect menggunakan window.location agar refresh total state
      let dest = "/dashboard/mahasiswa";
      if (res.user.role === "Admin") {
        dest = "/dashboard/admin";
      } else if (res.user.role === "Siber") {
        dest = "/dashboard/siber";
      } else if (res.user.role === "PK") {
        dest = "/dashboard/pk";
      } else if (res.user.role === "Mhs") {
        if (res.user.is_first_login) {
          dest = "/auth/reset-password";
        } else if (!res.user.is_profile_complete) {
          dest = "/auth/complete-profile";
        }
      }
      window.location.href = dest;
    } catch (err: any) {
      console.warn("API Error:", err.message);
    } finally {
      setIsLocalLoading(false);
    }
  };

  // Helper bypass login offline untuk mempermudah review
  const handleBypass = (role: "Mhs-First" | "Mhs-Incomplete" | "Mhs-Done" | "Admin" | "Siber" | "PK") => {
    setIsLocalLoading(true);

    // Set user data mocks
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

    let dest = "/dashboard/mahasiswa";
    if (mockUser.role === "Admin") {
      dest = "/dashboard/admin";
    } else if (mockUser.role === "Siber") {
      dest = "/dashboard/siber";
    } else if (mockUser.role === "PK") {
      dest = "/dashboard/pk";
    } else if (mockUser.role === "Mhs") {
      if (mockUser.is_first_login) {
        dest = "/auth/reset-password";
      } else if (!mockUser.is_profile_complete) {
        dest = "/auth/complete-profile";
      }
    }

    // Ganti ke redirection window.location.href agar router cache tidak menahan render
    setTimeout(() => {
      setIsLocalLoading(false);
      window.location.href = dest;
    }, 300);
  };

  return (
    <div className="flex min-h-screen bg-neutral-950 text-white font-sans overflow-hidden">

      {/* Left side: Sign In Form (Split-screen 50%) */}
      <div className="flex flex-col flex-1 lg:w-1/2 w-full p-8 sm:p-12 justify-between">

        {/* Back Link */}
        <div className="w-full max-w-md mx-auto">
          <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-400 hover:text-brand-gold transition duration-200">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Kembali ke Landing
          </Link>
        </div>

        {/* Form Container */}
        <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto my-auto space-y-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-white to-neutral-400 bg-clip-text text-transparent">
              Masuk Akun
            </h1>
            <p className="text-xs text-neutral-450 mt-1">
              Masukkan NIM dan kata sandi untuk masuk ke sistem SIMO.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold text-neutral-500 block tracking-wider">NIM / Nomor Identitas</label>
              <input
                type="text"
                placeholder="cth: 23/499999/SV/22222"
                value={nim}
                onChange={(e) => setNim(e.target.value)}
                disabled={isLoading || isLocalLoading}
                className="w-full h-11 rounded-xl border border-brand-sand/10 bg-neutral-900/30 px-4 text-xs text-white placeholder-neutral-600 focus:outline-none focus:ring-1 focus:ring-brand-gold transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold text-neutral-500 block tracking-wider">Kata Sandi</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Masukkan kata sandi..."
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading || isLocalLoading}
                  className="w-full h-11 rounded-xl border border-brand-sand/10 bg-neutral-900/30 pl-4 pr-10 text-xs text-white placeholder-neutral-600 focus:outline-none focus:ring-1 focus:ring-brand-gold transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white"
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
              <div className="text-[11px] font-bold text-red-450 bg-red-500/10 border border-red-500/20 p-3 rounded-xl">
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

          {/* Dev bypass option */}
          <div className="pt-4 border-t border-white/5 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-extrabold">Dev Mode Helper</span>
              <button
                type="button"
                onClick={() => setShowBypassTray(!showBypassTray)}
                className="text-[10px] text-brand-orange hover:text-brand-orange/80 font-bold transition underline decoration-dashed"
              >
                {showBypassTray ? "Tutup Panel Bypass" : "Pilih Akun Penguji"}
              </button>
            </div>

            {showBypassTray && (
              <div className="grid grid-cols-2 gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => handleBypass("Mhs-First")}
                  className="py-2.5 px-2 bg-neutral-900 border border-white/5 hover:border-brand-sand/15 rounded-xl text-[10px] font-bold text-left transition flex items-center gap-1.5"
                >
                  🔑 Mhs: Login Awal
                </button>
                <button
                  type="button"
                  onClick={() => handleBypass("Mhs-Incomplete")}
                  className="py-2.5 px-2 bg-neutral-900 border border-white/5 hover:border-brand-sand/15 rounded-xl text-[10px] font-bold text-left transition flex items-center gap-1.5"
                >
                  📝 Mhs: Isi Profil
                </button>
                <button
                  type="button"
                  onClick={() => handleBypass("Mhs-Done")}
                  className="py-2.5 px-2 bg-neutral-900 border border-white/5 hover:border-brand-sand/15 rounded-xl text-[10px] font-bold text-left transition flex items-center gap-1.5"
                >
                  🎓 Mhs: Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => handleBypass("Admin")}
                  className="py-2.5 px-2 bg-neutral-900 border border-white/5 hover:border-brand-sand/15 rounded-xl text-[10px] font-bold text-left transition flex items-center gap-1.5"
                >
                  🛡️ BPI / Admin
                </button>
                <button
                  type="button"
                  onClick={() => handleBypass("Siber")}
                  className="py-2.5 px-2 bg-neutral-900 border border-white/5 hover:border-brand-sand/15 rounded-xl text-[10px] font-bold text-left transition flex items-center gap-1.5"
                >
                  🔎 Siber Evaluator
                </button>
                <button
                  type="button"
                  onClick={() => handleBypass("PK")}
                  className="py-2.5 px-2 bg-neutral-900 border border-white/5 hover:border-brand-sand/15 rounded-xl text-[10px] font-bold text-left transition flex items-center gap-1.5"
                >
                  🤝 Pendamping PK
                </button>
              </div>
            )}
          </div>

        </div>

        {/* Footer */}
        <div className="w-full max-w-md mx-auto text-center lg:text-left text-[10px] text-neutral-600">
          &copy; {new Date().getFullYear()} Laskar Vokasi UGM. Hak Cipta Dilindungi.
        </div>

      </div>

      {/* Right side: Branding/Visual block (Split-screen) */}
      <div className="hidden lg:flex lg:w-1/2 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-neutral-900 via-neutral-950 to-black items-center justify-center p-12 border-l border-white/5 relative overflow-hidden select-none">

        {/* Background grids */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808005_1px,transparent_1px),linear-gradient(to_bottom,#80808005_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-brand-gold/5 rounded-full filter blur-3xl opacity-50 animate-pulse" />

        {/* Content banner */}
        <div className="text-center max-w-xs space-y-4 relative z-10">
          <div className="h-16 w-16 bg-gradient-to-tr from-brand-gold to-brand-orange rounded-2xl mx-auto flex items-center justify-center shadow-lg shadow-brand-gold/15 rotate-3 mb-6">
            <span className="text-2xl font-black text-black font-mono">LV</span>
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-widest text-[#EAB308] uppercase">SIMO LASKAR VOKASI</h2>
            <p className="text-[9px] uppercase tracking-widest text-neutral-400 font-extrabold mt-1">KREATIF · UNGGUL · KOMPETEN</p>
          </div>
          <p className="text-xs text-neutral-500 leading-relaxed">
            Platform Sistem Informasi Manajemen Ospek Fakultas Vokasi Universitas Gadjah Mada.
          </p>
        </div>

      </div>

    </div>
  );
}
