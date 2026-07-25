"use client";
import React from "react";

interface TaskItem {
    id: string;
    title: string;
    description: string;
    deadline: string;
}

interface TaskManagementTableProps {
    tasks: TaskItem[];
    onDelete: (id: string) => void;
    onEdit: (task: TaskItem) => void;
}

export default function TaskManagementTable({
    tasks,
    onDelete,
    onEdit,
}: TaskManagementTableProps) {
    return (
        <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-25 dark:bg-white/[0.03] shadow-theme-xs overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 text-theme-xs uppercase font-medium tracking-wider text-gray-400 dark:text-gray-500">
                            <th className="py-3.5 px-5">Judul Tugas</th>
                            <th className="py-3.5 px-5">Deskripsi / Instruksi</th>
                            <th className="py-3.5 px-5">Tenggat Waktu</th>
                            <th className="py-3.5 px-5 text-center">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-theme-xs text-gray-700 dark:text-gray-300">
                        {tasks.map((task) => (
                            <tr key={task.id} className="hover:bg-gray-50 dark:hover:bg-white/[0.02] transition">
                                <td className="py-4 px-5 font-semibold text-gray-800 dark:text-white/90">
                                    {task.title}
                                </td>
                                <td className="py-4 px-5 truncate max-w-xs text-gray-450 dark:text-gray-400">
                                    {task.description}
                                </td>
                                <td className="py-4 px-5 font-medium text-warning-600 dark:text-warning-400">
                                    {new Date(task.deadline).toLocaleString("id-ID", {
                                        dateStyle: "medium",
                                        timeStyle: "short",
                                    })}
                                </td>
                                <td className="py-4 px-5">
                                    <div className="flex items-center justify-center gap-2">
                                        <button
                                            onClick={() => onEdit(task)}
                                            className="py-1 px-2.5 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-650 dark:text-gray-350 border border-gray-250 dark:border-gray-700 rounded-lg text-[10px] font-semibold transition"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => {
                                                if (confirm(`Apakah Anda yakin ingin menghapus tugas ${task.title}?`)) {
                                                    onDelete(task.id);
                                                }
                                            }}
                                            className="py-1 px-2.5 bg-error-50 dark:bg-error-500/10 hover:bg-error-105 border border-error-100 dark:border-error-500/20 text-error-600 dark:text-error-450 rounded-lg text-[10px] font-semibold transition"
                                        >
                                            Hapus
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {tasks.length === 0 && (
                            <tr>
                                <td colSpan={4} className="py-8 text-center text-gray-450 dark:text-gray-550 font-medium">
                                    Belum ada tugas yang dibuat.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
