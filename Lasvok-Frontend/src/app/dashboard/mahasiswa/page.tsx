"use client";

export default function StudentDashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-brand-gold">Dashboard Mahasiswa</h1>
      <p className="text-brand-sand/70 text-sm">Halaman utama informasi ospek, timeline kegiatan, dan daftar pengumuman untuk mahasiswa baru.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border border-brand-sand/15 bg-black/20 p-6 rounded-xl">
          <h2 className="text-lg font-semibold text-brand-orange mb-3">Timeline Ospek</h2>
          <p className="text-xs text-brand-sand/50">Placeholder timeline kegiatan ospek mahasiswa baru...</p>
        </div>
        
        <div className="border border-brand-sand/15 bg-black/20 p-6 rounded-xl">
          <h2 className="text-lg font-semibold text-brand-orange mb-3">Pengumuman Terbaru</h2>
          <p className="text-xs text-brand-sand/50">Placeholder daftar pengumuman penting...</p>
        </div>
      </div>
    </div>
  );
}
