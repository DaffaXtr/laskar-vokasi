"use client";

import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import React, { useState } from "react";

export default function ResetPasswordPage() {
  const { user, updateUser } = useAuthStore();
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(true);

  // Password strength checks
  const hasMinLength = password.length >= 8;
  const hasNumber = /\D*\d/.test(password);
  const hasUppercase = /[A-Z]/.test(password);

  const getStrengthPercent = () => {
    let count = 0;
    if (password.length > 0) count += 10; // typed
    if (hasMinLength) count += 30;
    if (hasNumber) count += 30;
    if (hasUppercase) count += 30;
    return count;
  };

  const getStrengthLabel = (pct: number) => {
    if (pct === 0) return { text: "Sandi kosong", color: "text-neutral-500", bar: "bg-neutral-800" };
    if (pct < 40) return { text: "Sangat Lemah", color: "text-red-400", bar: "bg-red-500" };
    if (pct < 70) return { text: "Sedang", color: "text-yellow-400", bar: "bg-yellow-500" };
    return { text: "Kuat & Aman", color: "text-green-400", bar: "bg-green-500" };
  };

  const pct = getStrengthPercent();
  const strength = getStrengthLabel(pct);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    if (!hasMinLength || !hasNumber || !hasUppercase) {
      setIsSuccess(false);
      setStatusMessage("Sandi harus memenuhi semua kriteria keamanan.");
      return;
    }

    if (password !== confirmPassword) {
      setIsSuccess(false);
      setStatusMessage("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setStatusMessage("Menyimpan kata sandi baru...");
    setIsSuccess(true);

    setTimeout(() => {
      // Update key authStore check
      updateUser({ is_first_login: false });

      setStatusMessage("Sandi berhasil diperbarui! Mengalihkan ke onboarding profil...");

      setTimeout(() => {
        router.push("/auth/complete-profile");
      }, 1000);
    }, 1500);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-neutral-900 via-neutral-950 to-black text-white p-4 select-none relative overflow-hidden">

      {/* Background grid overlays */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px] pointer-events-none" />

      <div className="w-full max-w-lg rounded-2xl border border-brand-sand/15 bg-neutral-900/40 p-8 backdrop-blur-xl space-y-6 shadow-2xl relative z-10 animate-fade-in">

        <div className="text-center space-y-1">
          <span className="text-[10px] tracking-[0.2em] font-extrabold text-brand-orange uppercase">KEAMANAN AKUN</span>
          <h1 className="text-2xl font-black tracking-tight text-white">UBAH PASSWORD WAJIB</h1>
          <p className="text-xs text-neutral-400">Harap reset kata sandi default awal Anda sebelum melanjutkan.</p>
        </div>

        {/* Read only metadata */}
        <div className="p-4 bg-neutral-950/40 border border-white/5 rounded-xl space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-neutral-500 font-bold block text-[9px] uppercase">NAMA LOGGED-IN</span>
            <span className="text-neutral-300 font-semibold">{user?.nama || "Ahmad Dani"}</span>
          </div>
          <div className="flex justify-between pt-1 border-t border-white/5">
            <span className="text-neutral-500 font-bold block text-[9px] uppercase">NIM MAHASISWA</span>
            <span className="text-neutral-400 font-mono">{user?.nim || "23/456781/SV/12345"}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold text-neutral-400 block tracking-wider">Kata Sandi Baru</label>
              <input
                type="password"
                required
                placeholder="Buat sandi baru..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 rounded-xl border border-brand-sand/10 bg-neutral-950/30 px-4 text-xs text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-brand-gold transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold text-neutral-400 block tracking-wider">Konfirmasi Sandi Baru</label>
              <input
                type="password"
                required
                placeholder="Ketik ulang sandi..."
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full h-11 rounded-xl border border-brand-sand/10 bg-neutral-950/30 px-4 text-xs text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-brand-gold transition"
              />
            </div>
          </div>

          {/* Matches alert check */}
          {password && confirmPassword && (
            <div className="flex justify-between items-center text-[10px] font-bold">
              <span className="text-neutral-400 uppercase">Apakah Sandi Cocok?</span>
              {password === confirmPassword ? (
                <span className="text-green-400">✓ Cocok</span>
              ) : (
                <span className="text-red-400">✗ Belum Cocok</span>
              )}
            </div>
          )}

          {/* Realtime strength indicator */}
          <div className="space-y-2 pt-1">
            <div className="flex justify-between items-center text-[10px] font-bold">
              <span className="text-neutral-400 uppercase">Kekuatan Sandi</span>
              <span className={`font-extrabold uppercase ${strength.color}`}>{strength.text}</span>
            </div>

            <div className="w-full h-1.5 bg-neutral-950 rounded-full overflow-hidden border border-white/5">
              <div
                className={`h-full transition-all duration-300 ${strength.bar}`}
                style={{ width: `${pct}%` }}
              />
            </div>

            {/* Validation indicators */}
            <div className="grid grid-cols-3 gap-2 pt-1 text-[9px] font-bold">
              <div className={`p-1.5 border rounded-lg text-center ${hasMinLength ? "bg-green-500/10 border-green-500/30 text-green-400" : "bg-neutral-900 border-white/5 text-neutral-400"}`}>
                Min. 8 Karakter
              </div>
              <div className={`p-1.5 border rounded-lg text-center ${hasNumber ? "bg-green-500/10 border-green-500/30 text-green-400" : "bg-neutral-900 border-white/5 text-neutral-400"}`}>
                Ada Angka (0-9)
              </div>
              <div className={`p-1.5 border rounded-lg text-center ${hasUppercase ? "bg-green-500/10 border-green-500/30 text-green-400" : "bg-neutral-900 border-white/5 text-neutral-400"}`}>
                Huruf Kapital
              </div>
            </div>
          </div>

          {statusMessage && (
            <div className={`p-3 rounded-xl border text-[11px] font-bold leading-relaxed ${isSuccess ? "bg-green-500/10 border-green-500/30 text-green-400" : "bg-red-500/10 border-red-500/20 text-red-400"
              }`}>
              {statusMessage}
            </div>
          )}

          <button
            type="submit"
            className="w-full h-11 bg-brand-gold hover:bg-brand-gold/90 text-black text-xs font-bold rounded-xl transition"
          >
            Ubah Kata Sandi Sekarang
          </button>
        </form>

      </div>
    </div>
  );
}
