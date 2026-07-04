"use client";

export default function AdminManageUsersPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-brand-gold">Kelola Pengguna</h1>
          <p className="text-brand-sand/70 text-sm">CRUD Akun Panitia/Mahasiswa & Bulk Import data Excel.</p>
        </div>
        <button className="py-2 px-4 bg-brand-gold hover:bg-brand-yellow-light text-black text-sm font-semibold rounded-lg transition">
          Bulk Import Excel/CSV
        </button>
      </div>

      <div className="border border-brand-sand/15 bg-black/20 p-6 rounded-xl">
        <h2 className="text-lg font-semibold text-brand-orange mb-3">Tabel Pengguna</h2>
        <div className="p-8 border border-dashed border-brand-sand/20 rounded-lg text-center text-xs text-brand-sand/50">
          Placeholder Tabel Pengguna (Nama, NIM, Role, Status Onboarding, Aksi CRUD)
        </div>
      </div>
    </div>
  );
}
