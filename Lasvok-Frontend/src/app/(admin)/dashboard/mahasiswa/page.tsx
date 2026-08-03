"use client";

import { useAuthStore } from "@/store/authStore";
import Link from "next/link";
import React from "react";
import StudentMetrics from "@/components/dashboard/mahasiswa/StudentMetrics";
import AnnouncementList from "@/components/dashboard/mahasiswa/AnnouncementList";
import { getTasks, getAnnouncements } from "@/lib/api/services";
import type { Task, Announcement } from "@/lib/api/types";
import { formatSafeDate } from "@/lib/dateUtils";

export default function StudentDashboardPage() {
    const { user } = useAuthStore();
    const [mounted, setMounted] = React.useState(false);
    const [tasks, setTasks] = React.useState<any[]>([]);
    const [announcements, setAnnouncements] = React.useState<Announcement[]>([]);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
        setMounted(true);
        const fetchData = async () => {
            try {
                const [tasksData, announcementsData] = await Promise.all([
                    getTasks(),
                    getAnnouncements(),
                ]);
                setTasks(tasksData);
                setAnnouncements(announcementsData);
            } catch (err) {
                console.error("Failed to load student dashboard data", err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    // Calculate stats from tasks (each has .submission if Mahasiswa role)
    const stats = React.useMemo(() => {
        const completed = tasks.filter((t) => t.submission?.status === "Approved").length;
        const pending = tasks.filter((t) => t.submission?.status === "Pending").length;
        const revision = tasks.filter((t) => t.submission?.status === "Revisi").length;
        return { tasksCompleted: completed, tasksPending: pending, tasksRevision: revision };
    }, [tasks]);

    // Map announcements to the format expected by AnnouncementList
    const announcementItems = announcements.slice(0, 4).map((a, idx) => ({
        id: a.id,
        title: a.title,
        content: a.content,
        date: formatSafeDate(a.created_at, { day: "numeric", month: "long", year: "numeric" }),
        className: idx % 2 === 0
            ? "border-brand-100 bg-brand-50 dark:border-brand-500/20 dark:bg-brand-500/10"
            : "border-warning-100 bg-warning-50 dark:border-warning-500/20 dark:bg-warning-500/10",
    }));

    if (!mounted) {
        return <div className="text-brand-500 text-theme-sm animate-pulse py-6">Memuat dashboard...</div>;
    }

    return (
        <div className="space-y-6">
            {/* Header Profile Greeting */}
            <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-25 dark:bg-gray-dark p-6 shadow-theme-xs">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-title-sm font-bold text-gray-800 dark:text-white/90 font-cinzel tracking-wide">
                            Halo, {user?.name || "Mahasiswa"}!
                        </h1>
                        <p className="text-gray-500 dark:text-gray-400 text-theme-sm mt-1 max-w-xl">
                            Selamat datang di Laskar Vokasi. Pantau tugas, pengumuman, dan ikuti rangkaian acara PKKMB secara tertib.
                        </p>
                    </div>
                    {(user as any)?.group?.name && (
                        <div className="bg-brand-50 dark:bg-brand-500/10 border border-brand-100 dark:border-brand-500/20 px-4 py-2 rounded-xl text-left md:text-right shrink-0">
                            <span className="block text-theme-xs text-gray-500 dark:text-gray-400 uppercase font-medium">Kelompok Anda</span>
                            <span className="font-semibold text-brand-500 dark:text-brand-400 text-theme-sm">{(user as any).group.name}</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Stats Cards */}
            <StudentMetrics stats={stats} />

            {/* Main Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {/* Left: Task Timeline */}
                <div className="lg:col-span-3 rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-25 dark:bg-gray-dark p-6 shadow-theme-xs flex flex-col justify-between">
                    <div>
                        <h2 className="text-theme-xl font-semibold text-gray-800 dark:text-white/90 mb-5">Daftar Tugas</h2>
                        {loading ? (
                            <div className="space-y-3">
                                {[...Array(3)].map((_, i) => (
                                    <div key={i} className="h-10 bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse" />
                                ))}
                            </div>
                        ) : tasks.length === 0 ? (
                            <p className="text-theme-sm text-gray-400 dark:text-gray-500">Belum ada tugas yang diterbitkan.</p>
                        ) : (
                            <div className="relative border-l border-gray-200 dark:border-gray-700 ml-3 space-y-6">
                                {tasks.map((item: any) => {
                                    const isActive = new Date(item.deadline) > new Date();
                                    return (
                                        <div key={item.id} className="relative pl-6">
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
                                                <span className="text-theme-xs text-gray-400 dark:text-gray-500 block mt-0.5">
                                                    Tenggat: {new Date(item.deadline).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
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
                    {loading ? (
                        <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-25 dark:bg-gray-dark p-6 space-y-3">
                            {[...Array(3)].map((_, i) => (
                                <div key={i} className="h-16 bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse" />
                            ))}
                        </div>
                    ) : (
                        <AnnouncementList announcements={announcementItems} />
                    )}
                </div>
            </div>
        </div>
    );
}
