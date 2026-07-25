"use client";
import React from "react";
import Link from "next/link";
import { Task, Submission } from "@/lib/api/types";
import { getStatusBadgeClass, getStatusLabel } from "@/lib/statusBadge";

interface TaskListTableProps {
    tasks: Task[];
    submissions: Record<string, Submission>;
}

export default function TaskListTable({ tasks, submissions }: TaskListTableProps) {
    return (
        <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-25 dark:bg-white/[0.03] shadow-theme-xs overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 text-theme-xs uppercase font-medium tracking-wider text-gray-400 dark:text-gray-500">
                            <th className="py-3.5 px-5">Informasi Tugas</th>
                            <th className="py-3.5 px-5">Tenggat Waktu</th>
                            <th className="py-3.5 px-5">Status Pengumpulan</th>
                            <th className="py-3.5 px-5 text-center">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-theme-xs text-gray-700 dark:text-gray-300">
                        {tasks.map((task) => {
                            const sub = submissions[task.id];
                            const status = sub ? sub.status : "Belum Mengumpulkan";
                            const percent = sub && sub.score !== undefined && sub.score !== null ? `${sub.score}/100` : "-";

                            // Dynamic action buttons config based on status
                            let actionLabel = "Kerjakan Tugas";
                            let actionClass = "inline-flex py-1.5 px-3 bg-brand-500 hover:bg-brand-600 text-white rounded-lg text-[11px] font-semibold shadow-theme-xs transition";

                            if (status === "Approved") {
                                actionLabel = "Lihat Detail";
                                actionClass = "inline-flex py-1.5 px-3 bg-gray-50 dark:bg-white/[0.04] border border-gray-200 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-white/[0.08] text-gray-700 dark:text-gray-300 rounded-lg text-[11px] font-medium transition";
                            } else if (status === "Pending") {
                                actionLabel = "Lihat Detail";
                                actionClass = "inline-flex py-1.5 px-3 bg-gray-50 dark:bg-white/[0.04] border border-gray-200 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-white/[0.08] text-gray-700 dark:text-gray-300 rounded-lg text-[11px] font-medium transition";
                            } else if (status === "Revisi") {
                                actionLabel = "Revisi Tugas";
                                actionClass = "inline-flex py-1.5 px-3 bg-warning-500 hover:bg-warning-600 text-white rounded-lg text-[11px] font-semibold shadow-theme-xs transition";
                            } else if (status === "Rejected") {
                                actionLabel = "Kirim Ulang";
                                actionClass = "inline-flex py-1.5 px-3 bg-error-500 hover:bg-error-600 text-white rounded-lg text-[11px] font-semibold shadow-theme-xs transition";
                            }

                            return (
                                <tr key={task.id} className="hover:bg-gray-50 dark:hover:bg-white/[0.02] transition">
                                    <td className="py-4 px-5">
                                        <span className="font-semibold text-gray-800 dark:text-white/90 block">
                                            {task.title}
                                        </span>
                                        <span className="text-gray-400 dark:text-gray-500 block mt-0.5 truncate max-w-xs md:max-w-md">
                                            {task.description}
                                        </span>
                                    </td>
                                    <td className="py-4 px-5 font-medium text-gray-650 dark:text-gray-300">
                                        {new Date(task.deadline).toLocaleString("id-ID", {
                                            dateStyle: "medium",
                                            timeStyle: "short",
                                        })}
                                    </td>
                                    <td className="py-4 px-5">
                                        <div className="flex flex-col gap-1 items-start">
                                            <span
                                                className={`inline-block font-medium text-[10px] px-2.5 py-0.5 rounded-full border ${getStatusBadgeClass(
                                                    status
                                                )}`}
                                            >
                                                {getStatusLabel(status)}
                                            </span>
                                            {sub && sub.score !== undefined && sub.score !== null && (
                                                <span className="text-[10px] text-brand-500 font-medium">
                                                    Nilai: {percent}
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="py-4 px-5 text-center">
                                        <Link
                                            href={`/tasks/${task.id}`}
                                            className={actionClass}
                                        >
                                            {actionLabel}
                                        </Link>
                                    </td>
                                </tr>
                            );
                        })}
                        {tasks.length === 0 && (
                            <tr>
                                <td colSpan={4} className="py-8 text-center text-gray-400 dark:text-gray-500 font-medium">
                                    Tidak ada tugas aktif saat ini.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
