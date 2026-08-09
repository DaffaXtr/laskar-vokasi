"use client";

import { useAuthStore } from "@/store/authStore";
import React from "react";
import AdminMetrics from "@/components/dashboard/admin/AdminMetrics";
import SubmissionTarget from "@/components/dashboard/admin/SubmissionTarget";
import SubmissionChart from "@/components/dashboard/admin/SubmissionChart";
import { getAdminStats, getSubmissions, type DashboardStats } from "@/lib/api/services";
import type { Submission } from "@/lib/api/types";
import { getStatusBadgeClass } from "@/lib/statusBadge";
import { formatSafeDate } from "@/lib/dateUtils";

export default function AdminDashboardPage() {
    const { user } = useAuthStore();
    const [mounted, setMounted] = React.useState(false);
    const [stats, setStats] = React.useState<DashboardStats | null>(null);
    const [recentSubmissions, setRecentSubmissions] = React.useState<Submission[]>([]);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
        setMounted(true);
        const fetchData = async () => {
            try {
                const [statsData, subsData] = await Promise.all([
                    getAdminStats(),
                    getSubmissions({ limit: 5 } as any),
                ]);
                setStats(statsData);
                setRecentSubmissions(subsData.data.slice(0, 5));
            } catch (err) {
                console.error("Failed to load dashboard data", err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const metricsStats = stats
        ? {
            totalStudents: stats.total_students,
            totalStudentsSubtext: `${stats.completed_profiles_count ?? 0} dari ${stats.total_students} profil lengkap`,
            activeTasks: stats.total_tasks,
            activeTasksSubtext: `${stats.tasks_ending_today ?? 0} tugas berakhir hari ini`,
            submissionRate: stats.total_students && stats.total_tasks
                ? (
                    Math.min(
                        100,
                        (stats.submissions.approved / (stats.total_students * stats.total_tasks)) * 100
                    )
                ).toFixed(1) + "%"
                : "0%",
            submissionRateSubtext: `${stats.submissions.approved} submisi disetujui`,
            pendingSiber: stats.submissions.pending,
            pendingSiberSubtext: stats.submissions.pending > 0
                ? `${stats.submissions.pending} submisi butuh validasi`
                : "Semua submisi bersih",
        }
        : {
            totalStudents: 0,
            totalStudentsSubtext: "0 dari 0 profil lengkap",
            activeTasks: 0,
            activeTasksSubtext: "0 tugas berakhir hari ini",
            submissionRate: "0%",
            submissionRateSubtext: "0 submisi disetujui",
            pendingSiber: 0,
            pendingSiberSubtext: "Semua submisi bersih",
        };

    if (!mounted) {
        return <div className="text-brand-500 text-theme-sm animate-pulse py-6">Memuat dashboard...</div>;
    }

    return (
        <div className="space-y-6">
            {/* Greetings banner */}
            <div className="relative overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-25 dark:bg-gray-dark p-6 shadow-theme-xs flex items-center justify-between">
                <div className="relative z-10 max-w-xl">
                    <h1 className="text-title-sm font-bold text-gray-800 dark:text-white/90 font-cinzel tracking-wide">
                        Panel Administrator
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 text-theme-sm mt-1">
                        Selamat datang, {user?.name || "Admin"}. Kelola data ospek, mahasiswa, kelompok, dan verifikasi berkas secara terpusat.
                    </p>
                </div>
            </div>

            {/* Stats Cards Grid */}
            <AdminMetrics stats={metricsStats} />

            {/* Main Layout Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {/* Left Side: Chart (3/5 width) */}
                <div className="lg:col-span-3 space-y-6">
                    <SubmissionChart
                        categories={stats?.weekly_trend?.categories}
                        uploaded={stats?.weekly_trend?.uploaded}
                        approved={stats?.weekly_trend?.approved}
                    />
                    <SubmissionTarget
                        ratio={stats?.submission_target?.ratio}
                        studentsSubmitted={stats?.submission_target?.students_submitted}
                        studentsPending={stats?.submission_target?.students_pending}
                    />
                </div>

                {/* Right Side: Recent Activities (2/5 width) */}
                <div className="lg:col-span-2 rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-25 dark:bg-gray-dark p-6 shadow-theme-xs space-y-4">
                    <h2 className="text-theme-xl font-semibold text-gray-800 dark:text-white/90">Aktivitas Terkini</h2>
                    {loading ? (
                        <div className="space-y-2">
                            {[...Array(4)].map((_, i) => (
                                <div key={i} className="h-12 bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse" />
                            ))}
                        </div>
                    ) : recentSubmissions.length === 0 ? (
                        <p className="text-theme-sm text-gray-400 dark:text-gray-500 text-center py-4">Belum ada aktivitas pengumpulan.</p>
                    ) : (
                        <div className="space-y-3">
                            {recentSubmissions.map((sub) => (
                                <div key={sub.id} className="p-3 border border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700 rounded-xl flex items-center justify-between text-theme-xs transition">
                                    <div className="space-y-0.5 min-w-0">
                                        <span className="font-semibold text-gray-800 dark:text-white/90 block truncate">
                                            {sub.user?.name ?? "Mahasiswa"}
                                        </span>
                                        <span className="text-gray-400 dark:text-gray-500 block truncate">
                                            {(sub as any).task?.title ?? `Submission #${sub.id}`}
                                        </span>
                                    </div>
                                    <div className="text-right shrink-0 space-y-1">
                                        <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${getStatusBadgeClass(sub.status)}`}>
                                            {sub.status}
                                        </span>
                                        <span className="text-[10px] text-gray-400 dark:text-gray-500 block">
                                            {formatSafeDate(sub.updated_at, { dateStyle: "short" })}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
