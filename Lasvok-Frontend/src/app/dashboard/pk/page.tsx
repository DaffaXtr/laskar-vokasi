"use client";

export default function PkDashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-brand-gold">Pemantauan Progres Kelompok (PK)</h1>
      <p className="text-brand-sand/70 text-sm">Monitoring daftar mahasiswa dalam kelompok bimbingan dan status pengumpulan tugasnya.</p>
      
      <div className="border border-brand-sand/15 bg-black/20 p-6 rounded-xl">
        <h2 className="text-lg font-semibold text-brand-orange mb-3">Daftar Anggota Kelompok</h2>
        <div className="p-8 border border-dashed border-brand-sand/20 rounded-lg text-center text-xs text-brand-sand/50">
          Placeholder Daftar Mahasiswa Kelompok (Nama, NIM, Detail Progres Tugas)
        </div>
      </div>
    </div>
  );
}
