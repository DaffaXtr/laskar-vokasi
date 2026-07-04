"use client";

import { useAuthStore } from "@/store/authStore";

export default function SettingsProfilePage() {
  const { user } = useAuthStore();

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-3xl font-bold text-brand-gold">Pengaturan Profil</h1>
      <p className="text-brand-sand/70 text-sm">Kelola informasi kontak Anda dan tinjau profil sistem.</p>

      <div className="border border-brand-sand/15 bg-black/20 p-6 rounded-xl space-y-4">
        <h2 className="text-lg font-semibold text-brand-orange">Informasi Akun</h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <label className="block text-xs text-brand-sand/50 mb-1">Nama Lengkap</label>
            <div className="py-2 px-3 bg-white/5 rounded border border-brand-sand/10 text-brand-sand/80">{user?.nama}</div>
          </div>
          <div>
            <label className="block text-xs text-brand-sand/50 mb-1">NIM / Identitas</label>
            <div className="py-2 px-3 bg-white/5 rounded border border-brand-sand/10 text-brand-sand/80">{user?.nim}</div>
          </div>
          <div className="col-span-2">
            <label className="block text-xs text-brand-sand/50 mb-1">Peran Akses</label>
            <div className="py-2 px-3 bg-white/5 rounded border border-brand-sand/10 text-brand-gold/80">{user?.role}</div>
          </div>
        </div>
      </div>

      <div className="border border-brand-sand/15 bg-black/20 p-6 rounded-xl text-center">
        <div className="p-4 border border-dashed border-brand-sand/20 rounded-lg text-xs text-brand-sand/50">
          Placeholder Form Ubah Detail (No. WhatsApp, Ganti Password, dsb.)
        </div>
      </div>
    </div>
  );
}
