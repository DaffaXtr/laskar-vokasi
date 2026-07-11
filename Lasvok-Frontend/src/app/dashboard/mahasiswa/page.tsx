"use client";

import { useAuthStore } from "@/store/authStore";
import Link from "next/link";
import React from "react";

export default function StudentDashboardPage() {
  const { user } = useAuthStore();

  const mockStats = [
    { label: "Tugas Terkumpul", value: "3", color: "text-green-400" },
    { label: "Menunggu Penilaian", value: "1", color: "text-yellow-400" },
    { label: "Harus Diperbaiki", value: "0", color: "text-red-400" },
  ];

  const mockAnnouncements = [
    {
      id: 1,
      title: "Tata Tertib Hari-1 Ospek Laskar Vokasi 2026",
      content: "Mahasiswa diwajibkan menggunakan pakaian kemeja putih lengan panjang dengan dasi hitam instan, celana bahan hitam, dan kaos kaki putih.",
      date: "11 Juli 2026",
      className: "border-brand-gold/20 bg-brand-gold/5",
    },
    {
      id: 2,
      title: "Pengumpulan Berkas Pas Foto & Profil",
      content: "Batas akhir sinkronisasi profil wajib dan upload pas foto latar belakang merah maksimal tanggal 13 Juli 2026 pukul 23:59 WIB.",
      date: "10 Juli 2026",
      className: "border-brand-orange/20 bg-brand-orange/5",
    },
  ];

  const mockTimeline = [
    { title: "Opening Ceremony Ospek", date: "15 Juli 2026, 07:00 WIB", status: "Upcoming" },
    { title: "Pengumpulan Esai Gagasan Kreatif", date: "16 Juli 2026, 23:59 WIB", status: "Active" },
    { title: "Materi Pengenalan Fakultas", date: "17 Juli 2026, 08:00 WIB", status: "Upcoming" },
    { title: "Materi Kewirausahaan & Vokasi", date: "18 Juli 2026, 10:00 WIB", status: "Upcoming" },
  ];

  return (
    <div className="space-y-8 animate-fade-in">

      {/* Header Profile Greeting */}
      <div className="rounded-2xl border border-brand-sand/15 bg-neutral-900/50 p-6 md:p-8 backdrop-blur-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-brand-gold">
              Halo, {user?.nama || "Mahasiswa"}!
            </h1>
            <p className="text-neutral-400 text-sm mt-1.5 max-w-xl">
              Selamat datang di SIMO Laskar Vokasi. Pantau tugas, pengumuman, dan ikuti rangkaian acara ospek secara tertib.
            </p>
          </div>
          {user?.nama_kelompok && (
            <div className="bg-brand-orange/10 border border-brand-orange/20 px-4 py-2 rounded-xl text-left md:text-right shrink-0">
              <span className="block text-xs text-neutral-400 uppercase font-semibold">Kelompok Anda</span>
              <span className="font-bold text-brand-orange text-sm">{user.nama_kelompok}</span>
            </div>
          )}
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {mockStats.map((stat, idx) => (
          <div key={idx} className="border border-white/5 bg-neutral-900/30 p-5 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-neutral-400 text-xs font-medium block">{stat.label}</span>
              <span className={`text-2xl font-black ${stat.color} block mt-1`}>{stat.value}</span>
            </div>
            <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-neutral-900/50 text-neutral-500">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
          </div>
        ))}
      </div>

      {/* Main Containers */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

        {/* Left Side: Timeline (3/5 width) */}
        <div className="lg:col-span-3 border border-white/5 bg-neutral-900/20 p-6 rounded-xl flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
              <span className="h-2.5 w-2.5 bg-brand-orange rounded-full"></span>
              Timeline Rangkaian Ospek
            </h2>

            <div className="relative border-l border-white/10 ml-3 space-y-6">
              {mockTimeline.map((time, idx) => {
                const isActive = time.status === "Active";
                return (
                  <div key={idx} className="relative pl-6">
                    {/* Circle hook */}
                    <span className={`absolute left-0 top-1.5 -translate-x-1/2 rounded-full h-4 w-4 border-2 transition-all ${isActive ? "bg-brand-orange border-neutral-950 scale-125" : "bg-neutral-900 border-white/20"
                      }`} />
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className={`font-semibold text-sm ${isActive ? "text-brand-orange" : "text-neutral-200"}`}>
                          {time.title}
                        </h3>
                        {isActive && (
                          <span className="text-[10px] uppercase tracking-wider font-extrabold bg-brand-orange/20 text-brand-orange px-2 py-0.5 rounded-full border border-brand-orange/20">
                            Aktif
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-neutral-400 block mt-1">{time.date}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-white/5">
            <Link
              href="/tasks"
              className="inline-flex w-full justify-center py-2.5 px-4 bg-brand-gold hover:bg-brand-gold/90 text-black text-xs font-bold rounded-lg transition"
            >
              Lihat Detail Semua Tugas
            </Link>
          </div>
        </div>

        {/* Right Side: Announcements (2/5 width) */}
        <div className="lg:col-span-2 border border-white/5 bg-neutral-900/20 p-6 rounded-xl space-y-5">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span className="h-2.5 w-2.5 bg-brand-gold rounded-full"></span>
            Pengumuman Terbaru
          </h2>

          <div className="space-y-4">
            {mockAnnouncements.map((ann, idx) => (
              <div key={idx} className={`p-4 border rounded-xl space-y-2 ${ann.className}`}>
                <h3 className="font-semibold text-sm text-neutral-200">{ann.title}</h3>
                <p className="text-xs text-neutral-400 leading-relaxed">{ann.content}</p>
                <div className="flex justify-between items-center pt-2 text-[10px] text-neutral-500 font-medium">
                  <span>Panitia Ospek</span>
                  <span>{ann.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
