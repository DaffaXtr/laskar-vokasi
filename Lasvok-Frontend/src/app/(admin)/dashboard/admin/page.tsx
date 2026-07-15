"use client";

import { useAuthStore } from "@/store/authStore";
import React from "react";
import AdminMetrics from "@/components/dashboard/admin/AdminMetrics";
import SubmissionTarget from "@/components/dashboard/admin/SubmissionTarget";
import SubmissionChart from "@/components/dashboard/admin/SubmissionChart";

export default function AdminDashboardPage() {
    const { user } = useAuthStore();
    const [mounted, setMounted] = React.useState(false);

    React.useEffect(() => {
        setMounted(true);
    }, []);

    const stats = {
        totalStudents: 850,
        activeTasks: 6,
        submissionRate: "84.2%",
        pendingSiber: 48,
    };

    const recentActivities = [
        { id: 1, nim: "23/456781/SV/12345", name: "Ahmad Dani", task: "Esai Gagasan Kreatif", time: "5 menit yang lalu", status: "Approved" },
        { id: 2, nim: "23/456782/SV/12346", name: "Budi Santoso", task: "Video Profil Diri", time: "12 menit yang lalu", status: "Pending" },
        { id: 3, nim: "23/456783/SV/12347", name: "Citra Lestari", task: "Esai Gagasan Kreatif", time: "18 menit yang lalu", status: "Revisi" },
        { id: 4, nim: "23/456784/SV/12348", name: "Dina Kartika", task: "Foto Atribut Ospek", time: "24 menit yang lalu", status: "Approved" },
    ];

    const STATUS_BADGE: Record<string, string> = {
        Approved: "bg-success-50 border-success-200 text-success-700 dark:bg-success-500/10 dark:border-success-500/20 dark:text-success-400",
        Pending: "bg-warning-50 border-warning-200 text-warning-700 dark:bg-warning-500/10 dark:border-warning-500/20 dark:text-warning-400",
        Rejected: "bg-error-50 border-error-200 text-error-700 dark:bg-error-500/10 dark:border-error-500/20 dark:text-error-400",
        Revisi: "bg-warning-50 border-warning-200 text-warning-700 dark:bg-warning-500/10 dark:border-warning-500/20 dark:text-warning-400",
    };

    if (!mounted) {
        return <div className="text-brand-500 text-theme-sm animate-pulse py-6">Memuat dashboard...</div>;
    }

    return (
        <div className="space-y-6">
            {/* Greetings banner */}
            <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-dark p-6 shadow-theme-xs">
                <h1 className="text-title-sm font-semibold text-gray-800 dark:text-white/90">
                    Panel Administrator SIMO
                </h1>
                <p className="text-gray-500 dark:text-gray-400 text-theme-sm mt-1 max-w-xl">
                    Selamat datang, {user?.nama || "Admin"}. Kelola data ospek, mahasiswa, kelompok, dan verifikasi berkas secara terpusat.
                </p>
            </div>

            {/* Stats Cards Grid */}
            <AdminMetrics stats={stats} />

            {/* Main Layout Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {/* Left Side: Chart (3/5 width) */}
                <div className="lg:col-span-3 space-y-6">
                    <SubmissionChart />
                    <SubmissionTarget />
                </div>

                {/* Right Side: Recent Activities (2/5 width) */}
                <div className="lg:col-span-2 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-dark p-6 shadow-theme-xs space-y-4">
                    <h2 className="text-theme-xl font-semibold text-gray-800 dark:text-white/90">Aktivitas Terkini</h2>
                    <div className="space-y-3">
                        {recentActivities.map((act) => (
                            <div key={act.id} className="p-3 border border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700 rounded-xl flex items-center justify-between text-theme-xs transition">
                                <div className="space-y-0.5 min-w-0">
                                    <span className="font-semibold text-gray-800 dark:text-white/90 block truncate">{act.name}</span>
                                    <span className="text-gray-400 dark:text-gray-500 block truncate">{act.task}</span>
                                </div>
                                <div className="text-right shrink-0 space-y-1">
                                    <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${STATUS_BADGE[act.status] || STATUS_BADGE.Pending}`}>
                                        {act.status}
                                    </span>
                                    <span className="text-[10px] text-gray-400 dark:text-gray-500 block">{act.time}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
