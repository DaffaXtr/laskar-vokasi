"use client";
import React from "react";
import { GroupIcon, CheckCircleIcon, TimeIcon } from "@/icons";

interface GroupStats {
    groupName: string;
    totalMembers: number;
    completedAll: number;
    pendingTask: number;
}

interface GroupProgressCardProps {
    stats: GroupStats;
}

export default function GroupProgressCard({ stats }: GroupProgressCardProps) {
    const statCards = [
        {
            label: "Total Bimbingan",
            value: `${stats.totalMembers} Mahasiswa`,
            icon: <GroupIcon className="text-brand-500 size-6" />,
            bgColor: "bg-brand-50 dark:bg-brand-500/10",
            textColor: "text-gray-800 dark:text-white/90",
        },
        {
            label: "Selesai Semua Tugas",
            value: `${stats.completedAll} Mahasiswa`,
            icon: <CheckCircleIcon className="text-success-500 size-6" />,
            bgColor: "bg-success-50 dark:bg-success-500/10",
            textColor: "text-success-550 dark:text-success-400",
        },
        {
            label: "Belum Selesai",
            value: `${stats.pendingTask} Mahasiswa`,
            icon: <TimeIcon className="text-warning-500 size-6" />,
            bgColor: "bg-warning-50 dark:bg-warning-500/10",
            textColor: "text-warning-550 dark:text-warning-400",
        },
    ];

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 md:gap-6">
            {statCards.map((card, idx) => (
                <div
                    key={idx}
                    className="rounded-2xl border border-gray-200 bg-gray-25 p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6 shadow-theme-xs flex items-center justify-between"
                >
                    <div>
                        <span className="text-sm font-medium text-gray-500 dark:text-gray-400 block">
                            {card.label}
                        </span>
                        <h4 className={`mt-2 font-bold text-title-sm ${card.textColor}`}>
                            {card.value}
                        </h4>
                    </div>
                    <div className={`flex items-center justify-center w-12 h-12 rounded-xl ${card.bgColor}`}>
                        {card.icon}
                    </div>
                </div>
            ))}
        </div>
    );
}
