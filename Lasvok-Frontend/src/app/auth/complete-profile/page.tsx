"use client";

import { useAuthStore } from "@/store/authStore";

export default function CompleteProfilePage() {
  const { user } = useAuthStore();

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-olive/10 text-white p-4">
      <div className="w-full max-w-lg rounded-2xl border border-brand-orange/30 bg-black/60 p-8 backdrop-blur-md">
        <h1 className="text-2xl font-bold text-brand-orange text-center mb-2">Lengkapi Profil</h1>
        <p className="text-brand-sand/60 text-center text-sm mb-6">
          Langkah terakhir onboarding untuk NIM: {user?.nim}
        </p>

        <div className="p-4 border border-dashed border-brand-orange/30 rounded-lg bg-brand-orange/5 text-center text-xs text-brand-yellow-light/80 mb-4">
          Status: Mohon lengkapi No. WhatsApp dan Pas Foto untuk melanjutkan ke Dashboard.
        </div>

        <div className="p-4 border border-dashed border-brand-sand/30 rounded-lg bg-white/5 text-center text-xs text-brand-sand/80">
          Placeholder Form Data Diri & S3 File Upload (Pas Foto)
        </div>
      </div>
    </div>
  );
}
