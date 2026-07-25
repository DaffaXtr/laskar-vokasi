"use client";
import React from "react";
import { GroupIcon, BoxIconLine, CheckCircleIcon, TimeIcon } from "@/icons";

interface AdminMetricsProps {
    stats: {
        totalStudents: number;
        totalStudentsSubtext: string;
        activeTasks: number;
        activeTasksSubtext: string;
        submissionRate: string;
        submissionRateSubtext: string;
        pendingSiber: number;
        pendingSiberSubtext: string;
    };
}

export default function AdminMetrics({ stats }: AdminMetricsProps) {
    const metricItems = [
        {
            label: "Total Mahasiswa",
            value: stats.totalStudents,
            trend: stats.totalStudentsSubtext,
            color: "text-brand-500",
            bgColor: "bg-brand-50 dark:bg-brand-500/10",
            icon: <GroupIcon className="text-brand-500 size-6" />,
        },
        {
            label: "Tugas Aktif",
            value: stats.activeTasks,
            trend: stats.activeTasksSubtext,
            color: "text-warning-500",
            bgColor: "bg-warning-50 dark:bg-warning-500/10",
            icon: <BoxIconLine className="text-warning-500 size-6" />,
        },
        {
            label: "Rasio Pengumpulan",
            value: stats.submissionRate,
            trend: stats.submissionRateSubtext,
            color: "text-success-500",
            bgColor: "bg-success-50 dark:bg-success-500/10",
            icon: <CheckCircleIcon className="text-success-500 size-6" />,
        },
        {
            label: "Pending Siber",
            value: stats.pendingSiber,
            trend: stats.pendingSiberSubtext,
            color: "text-error-500",
            bgColor: "bg-error-50 dark:bg-error-500/10",
            icon: <TimeIcon className="text-error-500 size-6" />,
        },
    ];

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 md:gap-6">
            {metricItems.map((item, idx) => (
                <div
                    key={idx}
                    className="rounded-2xl border border-gray-200 bg-gray-25 p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6 shadow-theme-xs space-y-4"
                >
                    <div className="flex items-center justify-between">
                        <div className={`flex items-center justify-center w-12 h-12 rounded-xl ${item.bgColor}`}>
                            {item.icon}
                        </div>
                        <span className="text-theme-xs text-gray-400 dark:text-gray-500 font-medium">Live</span>
                    </div>

                    <div className="space-y-1">
                        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                            {item.label}
                        </span>
                        <h4 className={`text-title-sm font-bold ${item.color}`}>
                            {item.value}
                        </h4>
                        <span className="text-theme-xs text-gray-400 dark:text-gray-500 font-medium block">
                            {item.trend}
                        </span>
                    </div>
                </div>
            ))}
        </div>
    );
}
