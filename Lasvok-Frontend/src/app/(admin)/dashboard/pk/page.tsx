"use client";

import React, { useState } from "react";
import GroupProgressCard from "@/components/dashboard/pk/GroupProgressCard";
import GroupProgressTable from "@/components/dashboard/pk/GroupProgressTable";

interface StudentProgress {
    id: string;
    nim: string;
    nama: string;
    whatsapp: string;
    tasksCompleted: number;
    totalTasks: number;
    submissions: {
        taskTitle: string;
        status: string;
        score?: number;
    }[];
}

const STATUS_CLASS: Record<string, string> = {
    Approved: "bg-success-50 border-success-200 text-success-700 dark:bg-success-500/10 dark:border-success-500/30 dark:text-success-400",
    Pending: "bg-warning-50 border-warning-200 text-warning-700 dark:bg-warning-500/10 dark:border-warning-500/30 dark:text-warning-400",
    Rejected: "bg-error-50 border-error-200 text-error-700 dark:bg-error-500/10 dark:border-error-500/30 dark:text-error-400",
    Revisi: "bg-warning-50 border-warning-200 text-warning-700 dark:bg-warning-500/10 dark:border-warning-500/30 dark:text-warning-400",
    "Belum Mengumpulkan": "bg-gray-100 border-gray-200 text-gray-500 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400",
};

export default function PkDashboardPage() {
    const [students] = useState<StudentProgress[]>([
        {
            id: "std-1", nim: "23/412345/SV/10203", nama: "Daffa Xandro", whatsapp: "6281234567890",
            tasksCompleted: 3, totalTasks: 4,
            submissions: [
                { taskTitle: "Esai Gagasan Kreatif Laskar Vokasi", status: "Approved", score: 92 },
                { taskTitle: "Video Profil Diri Mahasiswa Baru", status: "Approved", score: 85 },
                { taskTitle: "Foto Atribut Ospek", status: "Pending" },
                { taskTitle: "Form Administrasi", status: "Belum Mengumpulkan" },
            ],
        },
        {
            id: "std-2", nim: "23/419875/SV/10999", nama: "Stevano Christian", whatsapp: "6282234567891",
            tasksCompleted: 2, totalTasks: 4,
            submissions: [
                { taskTitle: "Esai Gagasan Kreatif Laskar Vokasi", status: "Approved", score: 88 },
                { taskTitle: "Video Profil Diri Mahasiswa Baru", status: "Revisi" },
                { taskTitle: "Foto Atribut Ospek", status: "Belum Mengumpulkan" },
                { taskTitle: "Form Administrasi", status: "Belum Mengumpulkan" },
            ],
        },
        {
            id: "std-3", nim: "23/415551/SV/10432", nama: "Rizky Ramadhan", whatsapp: "6283123456789",
            tasksCompleted: 4, totalTasks: 4,
            submissions: [
                { taskTitle: "Esai Gagasan Kreatif Laskar Vokasi", status: "Approved", score: 95 },
                { taskTitle: "Video Profil Diri Mahasiswa Baru", status: "Approved", score: 90 },
                { taskTitle: "Foto Atribut Ospek", status: "Approved", score: 85 },
                { taskTitle: "Form Administrasi", status: "Approved", score: 92 },
            ],
        },
    ]);

    const groupStats = {
        groupName: "Mendut 3",
        totalMembers: students.length,
        completedAll: students.filter((s) => s.tasksCompleted === s.totalTasks).length,
        pendingTask: students.filter((s) => s.tasksCompleted < s.totalTasks).length,
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-4">
                <div>
                    <h1 className="text-title-sm font-semibold text-gray-800 dark:text-white/90">Pemantauan Progres Bimbingan (PK)</h1>
                    <p className="text-gray-500 dark:text-gray-400 text-theme-sm mt-1">Monitoring penugasan kelompok dan hubungi mahasiswa bimbingan.</p>
                </div>
                <div className="bg-brand-50 dark:bg-brand-500/10 border border-brand-100 dark:border-brand-500/20 px-4 py-2 rounded-xl shrink-0">
                    <span className="block text-theme-xs text-gray-500 dark:text-gray-400 uppercase font-medium">Kelompok Bimbingan</span>
                    <span className="font-semibold text-brand-500 dark:text-brand-400 text-theme-sm">Kelompok {groupStats.groupName}</span>
                </div>
            </div>

            {/* Group Stats */}
            <GroupProgressCard stats={groupStats} />

            {/* Table */}
            <GroupProgressTable students={students} statusClasses={STATUS_CLASS} />
        </div>
    );
}
