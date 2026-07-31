"use client";

import React, { useState, useEffect } from "react";
import GroupProgressCard from "@/components/dashboard/pk/GroupProgressCard";
import GroupProgressTable from "@/components/dashboard/pk/GroupProgressTable";
import { getGroupProgress } from "@/lib/api/services";
import { useAuthStore } from "@/store/authStore";
import { StudentProgress } from "@/lib/api/types";

const STATUS_CLASS: Record<string, string> = {
    Approved: "bg-success-50 border-success-200 text-success-700 dark:bg-success-500/10 dark:border-success-500/30 dark:text-success-400",
    Pending: "bg-warning-50 border-warning-200 text-warning-700 dark:bg-warning-500/10 dark:border-warning-500/30 dark:text-warning-400",
    Rejected: "bg-error-50 border-error-200 text-error-700 dark:bg-error-500/10 dark:border-error-500/30 dark:text-error-400",
    Revisi: "bg-warning-50 border-warning-200 text-warning-700 dark:bg-warning-500/10 dark:border-warning-500/30 dark:text-warning-400",
    "Belum Mengumpulkan": "bg-gray-100 border-gray-200 text-gray-500 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400",
};

export default function PkDashboardPage() {
    const { user } = useAuthStore();
    const [students, setStudents] = useState<StudentProgress[]>([]);
    const [loading, setLoading] = useState(true);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        const fetchProgress = async () => {
            setLoading(true);
            try {
                const data = await getGroupProgress();
                setStudents(data);
            } catch (err) {
                console.error("Failed to fetch group progress", err);
            } finally {
                setLoading(false);
            }
        };
        fetchProgress();
    }, []);

    if (!mounted) {
        return null;
    }

    const groupName = user?.group?.name ?? "-";

    const groupStats = {
        groupName,
        totalMembers: students.length,
        completedAll: students.filter((s) => s.tasksCompleted === s.totalTasks).length,
        pendingTask: students.filter((s) => (s.tasksCompleted ?? 0) < (s.totalTasks ?? 0)).length,
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-4">
                <div>
                    <h1 className="text-title-sm font-bold text-gray-800 dark:text-white/90 font-cinzel tracking-wide">Pemantauan Progres Bimbingan (PK)</h1>
                    <p className="text-gray-500 dark:text-gray-400 text-theme-sm mt-1">Monitoring penugasan kelompok dan hubungi mahasiswa bimbingan.</p>
                </div>
                {groupName !== "-" && (
                    <div className="bg-brand-50 dark:bg-brand-500/10 border border-brand-100 dark:border-brand-500/20 px-4 py-2 rounded-xl shrink-0">
                        <span className="block text-theme-xs text-gray-500 dark:text-gray-400 uppercase font-medium">Kelompok Bimbingan</span>
                        <span className="font-semibold text-brand-500 dark:text-brand-400 text-theme-sm">{groupName}</span>
                    </div>
                )}
            </div>

            {/* Group Stats */}
            <GroupProgressCard stats={groupStats} />

            {/* Table */}
            {loading ? (
                <div className="space-y-2">
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="h-12 bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse" />
                    ))}
                </div>
            ) : students.length === 0 ? (
                <p className="text-theme-sm text-gray-400 dark:text-gray-500 text-center py-6">Belum ada data progres kelompok.</p>
            ) : (
                <GroupProgressTable students={students} statusClasses={STATUS_CLASS} />
            )}
        </div>
    );
}
