"use client";

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-brand-gold">Dashboard Admin</h1>
      <p className="text-brand-sand/70 text-sm">Panel kendali pusat BPI & Acara untuk manajemen data SIMO.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="border border-brand-sand/15 bg-black/20 p-6 rounded-xl text-center">
          <div className="text-3xl font-bold text-brand-orange mb-1">0</div>
          <div className="text-xs text-brand-sand/50">Total Mahasiswa</div>
        </div>
        <div className="border border-brand-sand/15 bg-black/20 p-6 rounded-xl text-center">
          <div className="text-3xl font-bold text-brand-yellow-light mb-1">0</div>
          <div className="text-xs text-brand-sand/50">Tugas Aktif</div>
        </div>
        <div className="border border-brand-sand/15 bg-black/20 p-6 rounded-xl text-center">
          <div className="text-3xl font-bold text-brand-gold mb-1">0%</div>
          <div className="text-xs text-brand-sand/50">Rasio Pengumpulan</div>
        </div>
      </div>
    </div>
  );
}
