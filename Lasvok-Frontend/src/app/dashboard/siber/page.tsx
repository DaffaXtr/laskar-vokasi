"use client";

export default function SiberDashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-brand-gold">Penilaian Siber</h1>
      <p className="text-brand-sand/70 text-sm">Validasi pengumpulan berkas tugas mahasiswa baru & pemberian skor kelulusan.</p>
      
      <div className="border border-brand-sand/15 bg-black/20 p-6 rounded-xl">
        <h2 className="text-lg font-semibold text-brand-orange mb-3">Antrean Pengumpulan (Submissions)</h2>
        <div className="p-8 border border-dashed border-brand-sand/20 rounded-lg text-center text-xs text-brand-sand/50">
          Placeholder Antrean Penilaian Siber (NIM, Nama, Berkas S3, Status, Form Nilai & Feedback)
        </div>
      </div>
    </div>
  );
}
