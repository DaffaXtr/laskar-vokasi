"use client";

import { useAuthStore } from "@/store/authStore";
import React from "react";

export default function AdminDashboardPage() {
  const { user } = useAuthStore();

  const mockStats = [
    { label: "Total Mahasiswa", value: "850", trend: "+12% dari minggu lalu", color: "text-brand-orange" },
    { label: "Tugas Aktif", value: "6", trend: "2 tugas berakhir hari ini", color: "text-brand-gold" },
    { label: "Rasio Pengumpulan", value: "84.2%", trend: "715 submisi sukses", color: "text-green-400" },
    { label: "Pending Siber", value: "48", trend: "Butuh validasi segera", color: "text-yellow-400" },
  ];

  const recentActivities = [
    { id: 1, nim: "23/456781/SV/12345", name: "Ahmad Dani", task: "Esai Gagasan Kreatif", time: "5 menit yang lalu", status: "Selesai" },
    { id: 2, nim: "23/456782/SV/12346", name: "Budi Santoso", task: "Video Profil Diri", time: "12 menit yang lalu", status: "Pending" },
    { id: 3, nim: "23/456783/SV/12347", name: "Citra Lestari", task: "Esai Gagasan Kreatif", time: "18 menit yang lalu", status: "Revisi" },
    { id: 4, nim: "23/456784/SV/12348", name: "Dina Kartika", task: "Foto Atribut Ospek", time: "24 menit yang lalu", status: "Selesai" },
  ];

  return (
    <div className="space-y-8 animate-fade-in">

      {/* Greetings banner */}
      <div className="border border-brand-sand/15 bg-neutral-900/50 p-6 md:p-8 rounded-2xl backdrop-blur-md">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-brand-gold">
          Panel Administrator SIMO
        </h1>
        <p className="text-neutral-400 text-sm mt-1.5 max-w-xl">
          Selamat datang, {user?.nama || "Admin"}. Kelola kelancaran data ospek, mahasiswa, kelompok, dan verifikasi berkas secara sentralisasi.
        </p>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {mockStats.map((stat, idx) => (
          <div key={idx} className="border border-white/5 bg-neutral-900/30 p-5 rounded-xl space-y-2">
            <span className="text-neutral-400 text-xs font-semibold uppercase tracking-wider block">{stat.label}</span>
            <div className="flex items-baseline justify-between">
              <span className={`text-2xl font-black ${stat.color}`}>{stat.value}</span>
            </div>
            <span className="text-[10px] text-neutral-500 font-medium block">{stat.trend}</span>
          </div>
        ))}
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

        {/* Left Side: Custom Chart (3/5 width) */}
        <div className="lg:col-span-3 border border-white/5 bg-neutral-900/20 p-6 rounded-xl space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="h-2.5 w-2.5 bg-brand-gold rounded-full"></span>
              Statistik Kepatuhan Pengumpulan
            </h2>
            <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider bg-neutral-900 px-3 py-1 rounded-md border border-white/5">
              Live Tracker
            </span>
          </div>

          {/* Simple custom CSS Bar chart */}
          <div className="space-y-4 pt-2">
            {[
              { label: "Tugas 1: Esai Gagasan", percentage: "94.5%", color: "bg-brand-gold", count: "803/850" },
              { label: "Tugas 2: Video Profil", percentage: "81.2%", color: "bg-brand-orange", count: "690/850" },
              { label: "Tugas 3: Atribut Khas", percentage: "64.8%", color: "bg-brand-yellow-light", count: "551/850" },
              { label: "Tugas 4: Form Administrasi", percentage: "96.4%", color: "bg-green-500", count: "819/850" },
            ].map((chart, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-neutral-300">{chart.label}</span>
                  <span className="text-neutral-400">{chart.count} ({chart.percentage})</span>
                </div>
                <div className="w-full bg-neutral-900 rounded-full h-2.5 overflow-hidden border border-white/5">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${chart.color}`}
                    style={{ width: chart.percentage }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Recent submissions activities (2/5 width) */}
        <div className="lg:col-span-2 border border-white/5 bg-neutral-900/20 p-6 rounded-xl space-y-5">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span className="h-2.5 w-2.5 bg-brand-orange rounded-full"></span>
            Aktivitas Terkini
          </h2>

          <div className="space-y-3">
            {recentActivities.map((act) => (
              <div key={act.id} className="p-3 bg-neutral-950/40 border border-white/5 hover:border-brand-sand/15 rounded-lg flex items-center justify-between text-xs transition">
                <div className="space-y-1 min-w-0">
                  <span className="font-semibold text-neutral-200 block truncate">{act.name}</span>
                  <span className="text-[10px] text-neutral-400 block truncate">{act.task}</span>
                </div>
                <div className="text-right shrink-0 space-y-1">
                  <span className={`inline-block text-[9px] font-extrabold px-2 py-0.5 rounded-full border ${act.status === "Selesai" ? "bg-green-500/10 border-green-500/30 text-green-400" :
                      act.status === "Revisi" ? "bg-orange-500/10 border-orange-500/20 text-orange-400" :
                        "bg-yellow-500/10 border-yellow-500/20 text-yellow-400"
                    }`}>{act.status}</span>
                  <span className="text-[9px] text-neutral-500 block">{act.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
