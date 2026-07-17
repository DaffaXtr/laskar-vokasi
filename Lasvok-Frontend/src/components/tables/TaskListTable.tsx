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
        <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-white/[0.03] shadow-theme-xs overflow-hidden">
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
                                    <td className="py-4 px-5 font-medium text-gray-600 dark:text-gray-300">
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
                                            className="inline-flex py-1.5 px-3 bg-brand-50 dark:bg-brand-500/10 border border-brand-100 dark:border-brand-500/20 hover:bg-brand-100 text-brand-600 dark:text-brand-400 rounded-lg text-[11px] font-medium transition"
                                        >
                                            {sub ? "Lihat Detail" : "Kerjakan Tugas"}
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
