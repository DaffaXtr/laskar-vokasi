"use client";

import { useAuthStore } from "@/store/authStore";

export default function ResetPasswordPage() {
  const { user } = useAuthStore();

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-olive/10 text-white p-4">
      <div className="w-full max-w-md rounded-2xl border border-brand-red-dark/30 bg-black/60 p-8 backdrop-blur-md">
        <h1 className="text-2xl font-bold text-brand-red text-center mb-2">Ubah Password Wajib</h1>
        <p className="text-brand-sand/60 text-center text-sm mb-6">
          NIM: {user?.nim || "Mahasiswa Baru"} - {user?.nama || "Nama Lengkap"}
        </p>
        
        <div className="p-4 border border-dashed border-brand-red/30 rounded-lg bg-brand-red/5 text-center text-xs text-brand-yellow-light/80 mb-4">
          Anda wajib mengubah password bawaan pada login pertama kali.
        </div>

        <div className="p-4 border border-dashed border-brand-sand/30 rounded-lg bg-white/5 text-center text-xs text-brand-sand/80">
          Placeholder Form Reset Password Baru + Konfirmasi
        </div>
      </div>
    </div>
  );
}
