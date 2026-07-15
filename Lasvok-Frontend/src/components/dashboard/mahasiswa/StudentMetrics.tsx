"use client";
import React from "react";
import { CheckCircleIcon, TimeIcon, AlertIcon } from "@/icons";

interface StudentMetricsProps {
    stats: {
        tasksCompleted: number;
        tasksPending: number;
        tasksRevision: number;
    };
}

export default function StudentMetrics({ stats }: StudentMetricsProps) {
    const metricItems = [
        {
            label: "Tugas Terkumpul",
            value: stats.tasksCompleted,
            color: "text-success-500",
            bgColor: "bg-success-50 dark:bg-success-550/10",
            icon: <CheckCircleIcon className="text-success-500 size-6" />,
        },
        {
            label: "Menunggu Penilaian",
            value: stats.tasksPending,
            color: "text-warning-500",
            bgColor: "bg-warning-50 dark:bg-warning-550/10",
            icon: <TimeIcon className="text-warning-500 size-6" />,
        },
        {
            label: "Harus Diperbaiki",
            value: stats.tasksRevision,
            color: "text-error-500",
            bgColor: "bg-error-50 dark:bg-error-550/10",
            icon: <AlertIcon className="text-error-500 size-6" />,
        },
    ];

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 md:gap-6">
            {metricItems.map((item, idx) => (
                <div
                    key={idx}
                    className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6 shadow-theme-xs flex items-center justify-between"
                >
                    <div>
                        <span className="text-sm font-medium text-gray-500 dark:text-gray-400 block">
                            {item.label}
                        </span>
                        <h4 className={`mt-2 font-bold text-title-md ${item.color}`}>
                            {item.value}
                        </h4>
                    </div>
                    <div className={`flex items-center justify-center w-12 h-12 rounded-xl ${item.bgColor}`}>
                        {item.icon}
                    </div>
                </div>
            ))}
        </div>
    );
}
