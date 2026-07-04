"use client";

export default function AdminManageTasksPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-brand-gold">Kelola Tugas</h1>
          <p className="text-brand-sand/70 text-sm">Pembuatan & penyuntingan tugas ospek beserta lampiran berkas.</p>
        </div>
        <button className="py-2 px-4 bg-brand-gold hover:bg-brand-yellow-light text-black text-sm font-semibold rounded-lg transition">
          Buat Tugas Baru
        </button>
      </div>

      <div className="border border-brand-sand/15 bg-black/20 p-6 rounded-xl">
        <h2 className="text-lg font-semibold text-brand-orange mb-3">Daftar Tugas Aktif</h2>
        <div className="p-8 border border-dashed border-brand-sand/20 rounded-lg text-center text-xs text-brand-sand/50">
          Placeholder Daftar Tugas Admin (Judul, Tenggat, Lampiran Brief, Aksi Edit/Delete)
        </div>
      </div>
    </div>
  );
}
