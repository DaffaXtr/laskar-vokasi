"use client";

import { useAuthStore } from "@/store/authStore";
import Link from "next/link";
import React from "react";
import StudentMetrics from "@/components/dashboard/mahasiswa/StudentMetrics";
import AnnouncementList from "@/components/dashboard/mahasiswa/AnnouncementList";

export default function StudentDashboardPage() {
    const { user } = useAuthStore();
    const [mounted, setMounted] = React.useState(false);

    React.useEffect(() => {
        setMounted(true);
    }, []);

    // Mock count based on user / system stats
    const stats = {
        tasksCompleted: 3,
        tasksPending: 1,
        tasksRevision: 0,
    };

    const mockAnnouncements = [
        {
            id: 1,
            title: "Tata Tertib Hari-1 Ospek Laskar Vokasi 2026",
            content: "Mahasiswa diwajibkan menggunakan pakaian kemeja putih lengan panjang dengan dasi hitam instan, celana bahan hitam, dan kaos kaki putih.",
            date: "11 Juli 2026",
            className: "border-brand-100 bg-brand-50 dark:border-brand-500/20 dark:bg-brand-500/10",
        },
        {
            id: 2,
            title: "Pengumpulan Berkas Pas Foto & Profil",
            content: "Batas akhir sinkronisasi profil wajib dan upload pas foto latar belakang merah maksimal tanggal 13 Juli 2026 pukul 23:59 WIB.",
            date: "10 Juli 2026",
            className: "border-warning-100 bg-warning-50 dark:border-warning-500/20 dark:bg-warning-500/10",
        },
    ];

    const mockTimeline = [
        { title: "Opening Ceremony Ospek", date: "15 Juli 2026, 07:00 WIB", status: "Upcoming" },
        { title: "Pengumpulan Esai Gagasan Kreatif", date: "16 Juli 2026, 23:59 WIB", status: "Active" },
        { title: "Materi Pengenalan Fakultas", date: "17 Juli 2026, 08:00 WIB", status: "Upcoming" },
        { title: "Materi Kewirausahaan & Vokasi", date: "18 Juli 2026, 10:00 WIB", status: "Upcoming" },
    ];

    if (!mounted) {
        return <div className="text-brand-500 text-theme-sm animate-pulse py-6">Memuat dashboard...</div>;
    }

    return (
        <div className="space-y-6">
            {/* Header Profile Greeting */}
            <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-dark p-6 shadow-theme-xs">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-title-sm font-semibold text-gray-800 dark:text-white/90">
                            Halo, {user?.nama || "Mahasiswa"}!
                        </h1>
                        <p className="text-gray-500 dark:text-gray-400 text-theme-sm mt-1 max-w-xl">
                            Selamat datang di SIMO Laskar Vokasi. Pantau tugas, pengumuman, dan ikuti rangkaian acara ospek secara tertib.
                        </p>
                    </div>
                    {user?.nama_kelompok && (
                        <div className="bg-brand-50 dark:bg-brand-500/10 border border-brand-100 dark:border-brand-500/20 px-4 py-2 rounded-xl text-left md:text-right shrink-0">
                            <span className="block text-theme-xs text-gray-500 dark:text-gray-400 uppercase font-medium">Kelompok Anda</span>
                            <span className="font-semibold text-brand-500 dark:text-brand-400 text-theme-sm">{user.nama_kelompok}</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Stats Cards */}
            <StudentMetrics stats={stats} />

            {/* Main Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {/* Left: Timeline */}
                <div className="lg:col-span-3 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-dark p-6 shadow-theme-xs flex flex-col justify-between">
                    <div>
                        <h2 className="text-theme-xl font-semibold text-gray-800 dark:text-white/90 mb-5">Timeline Ospek</h2>
                        <div className="relative border-l border-gray-200 dark:border-gray-700 ml-3 space-y-6">
                            {mockTimeline.map((item, idx) => {
                                const isActive = item.status === "Active";
                                return (
                                    <div key={idx} className="relative pl-6">
                                        <span className={`absolute left-0 top-1.5 -translate-x-1/2 rounded-full h-4 w-4 border-2 transition-all ${isActive ? "bg-brand-500 border-white dark:border-gray-dark scale-125" : "bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700"}`} />
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <h3 className={`font-medium text-theme-sm ${isActive ? "text-brand-500 dark:text-brand-400" : "text-gray-700 dark:text-gray-300"}`}>
                                                    {item.title}
                                                </h3>
                                                {isActive && (
                                                    <span className="text-[10px] uppercase tracking-wider font-bold bg-brand-50 dark:bg-brand-500/10 text-brand-500 dark:text-brand-400 px-2 py-0.5 rounded-full border border-brand-100 dark:border-brand-500/20">
                                                        Aktif
                                                    </span>
                                                )}
                                            </div>
                                            <span className="text-theme-xs text-gray-400 dark:text-gray-500 block mt-0.5">{item.date}</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                    <div className="mt-8 pt-4 border-t border-gray-100 dark:border-gray-800">
                        <Link
                            href="/tasks"
                            className="inline-flex w-full justify-center py-2.5 px-4 bg-brand-500 hover:bg-brand-600 text-white text-theme-sm font-medium rounded-xl transition"
                        >
                            Lihat Detail Semua Tugas
                        </Link>
                    </div>
                </div>

                {/* Right: Announcements */}
                <div className="lg:col-span-2">
                    <AnnouncementList announcements={mockAnnouncements} />
                </div>
            </div>
        </div>
    );
}
