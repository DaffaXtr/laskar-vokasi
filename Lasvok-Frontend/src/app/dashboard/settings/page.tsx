"use client";

import { useAuthStore } from "@/store/authStore";
import React, { useState } from "react";
import Image from "next/image";

export default function SettingsProfilePage() {
  const { user, updateUser } = useAuthStore();
  const [waNumber, setWaNumber] = useState(user?.no_whatsapp || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profilePic, setProfilePic] = useState<string | null>(user?.pas_foto || null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(true);

  const handleUpdateContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!waNumber) return;

    setStatusMessage("Menyimpan info kontak...");
    setIsSuccess(true);

    // Simulate updating contact credentials in authStore
    setTimeout(() => {
      updateUser({ no_whatsapp: waNumber });
      setStatusMessage("Informasi kontak berhasil diperbarui!");
    }, 1500);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    if (newPassword !== confirmPassword) {
      setIsSuccess(false);
      setStatusMessage("Konfirmasi kata sandi baru tidak cocok.");
      return;
    }

    setStatusMessage("Mengubah kata sandi...");
    setIsSuccess(true);

    setTimeout(() => {
      setStatusMessage("Kata sandi berhasil diperbarui!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    }, 1500);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in max-w-5xl mx-auto items-start">

      {/* Left Column: Profile Card & Readonly Info (1 col) */}
      <div className="lg:col-span-1 space-y-6">

        {/* Profile Card Summary */}
        <div className="border border-brand-sand/15 bg-neutral-900/30 p-6 rounded-xl flex flex-col items-center text-center space-y-4">
          <div className="relative h-24 w-24 rounded-full overflow-hidden border border-brand-sand/20 bg-neutral-950 flex items-center justify-center shrink-0">
            <Image
              fill
              src={profilePic || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150"}
              alt={user?.nama || "User"}
              className="object-cover"
            />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white">{user?.nama}</h2>
            <p className="text-neutral-500 font-mono text-[10px] uppercase mt-0.5">NIM: {user?.nim}</p>
          </div>
          <span className="inline-block font-extrabold text-[10px] px-3 py-0.5 rounded-full border border-brand-gold/30 text-brand-gold bg-brand-gold/5">
            Role: {user?.role}
          </span>
        </div>

        {/* Read-Only Sys Details */}
        <div className="border border-brand-sand/15 bg-neutral-900/30 p-6 rounded-xl space-y-3">
          <h3 className="font-bold text-xs uppercase text-neutral-400">Informasi Sistem</h3>

          <div className="space-y-2 text-xs">
            <div>
              <span className="text-neutral-500 font-bold block text-[9px] uppercase">Terdaftar Pada</span>
              <span className="text-neutral-300 font-mono block mt-0.5">
                {user?.created_at ? new Date(user.created_at).toLocaleDateString("id-ID", { dateStyle: "long" }) : "11 Juli 2026"}
              </span>
            </div>
            {user?.nama_kelompok && (
              <div className="pt-2 border-t border-white/5">
                <span className="text-neutral-500 font-bold block text-[9px] uppercase">Kelompok</span>
                <span className="text-brand-orange font-bold block mt-0.5">{user.nama_kelompok}</span>
              </div>
            )}
            <div className="pt-2 border-t border-white/5">
              <span className="text-neutral-500 font-bold block text-[9px] uppercase">Status Integrasi</span>
              <span className="text-green-400 font-medium block mt-0.5">Profil sinkron & Aktif</span>
            </div>
          </div>
        </div>

      </div>

      {/* Right Column: Update Forms (2 cols) */}
      <div className="lg:col-span-2 space-y-6">

        {/* Contact Info Update */}
        <div className="border border-brand-sand/15 bg-neutral-900/30 p-6 rounded-xl space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-brand-orange" />
            Detail Kontak
          </h3>
          <p className="text-neutral-400 text-xs">Perbarui nomor telepon WhatsApp Anda agar panitia ospek dapat menghubungi Anda dengan mudah.</p>

          <form onSubmit={handleUpdateContact} className="space-y-4 max-w-md">
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-neutral-400 block">Nomor WhatsApp Aktif</label>
              <input
                type="text"
                required
                placeholder="cth: 08123456789"
                value={waNumber}
                onChange={(e) => setWaNumber(e.target.value)}
                className="w-full h-10 rounded-lg border border-brand-sand/10 bg-neutral-950/40 px-3 text-xs text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-brand-gold"
              />
            </div>
            <button
              type="submit"
              className="py-2.5 px-4 bg-brand-gold hover:bg-brand-gold/90 text-black text-xs font-bold rounded-lg transition"
            >
              Simpan Nomor WhatsApp
            </button>
          </form>
        </div>

        {/* Password Update */}
        <div className="border border-brand-sand/15 bg-neutral-900/30 p-6 rounded-xl space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-brand-gold" />
            Ganti Kata Sandi
          </h3>
          <p className="text-neutral-400 text-xs">Untuk menjaga keamanan akun, pastikan Anda menggunakan kata sandi yang kuat dan tidak dibagikan ke orang lain.</p>

          <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-neutral-400 block">Kata Sandi Saat Ini</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full h-10 rounded-lg border border-brand-sand/10 bg-neutral-950/40 px-3 text-xs text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-brand-gold"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-neutral-400 block">Kata Sandi Baru</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full h-10 rounded-lg border border-brand-sand/10 bg-neutral-950/40 px-3 text-xs text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-brand-gold"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-neutral-400 block">Konfirmasi Kata Sandi Baru</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full h-10 rounded-lg border border-brand-sand/10 bg-neutral-950/40 px-3 text-xs text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-brand-gold"
                />
              </div>
            </div>

            <button
              type="submit"
              className="py-2.5 px-4 bg-brand-orange hover:bg-brand-orange/90 text-black text-xs font-bold rounded-lg transition"
            >
              Simpan Kata Sandi Baru
            </button>
          </form>
        </div>

        {/* Global Action Feedbacks */}
        {statusMessage && (
          <div className={`p-4 rounded-xl border text-xs font-bold leading-relaxed transition ${isSuccess
              ? "bg-green-500/10 border-green-500/30 text-green-400"
              : "bg-red-500/10 border-red-500/30 text-red-400"
            }`}>
            {statusMessage}
          </div>
        )}

      </div>

    </div>
  );
}
