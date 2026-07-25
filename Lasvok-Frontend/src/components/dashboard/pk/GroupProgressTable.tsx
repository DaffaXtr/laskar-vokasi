"use client";
import React, { useState } from "react";

import { StudentProgress } from "@/lib/api/types";
import { formatWhatsAppUrl } from "@/lib/whatsapp";

interface GroupProgressTableProps {
    students: StudentProgress[];
    statusClasses: Record<string, string>;
}

export default function GroupProgressTable({
    students,
    statusClasses,
}: GroupProgressTableProps) {
    const [selectedStudent, setSelectedStudent] = useState<StudentProgress | null>(null);
    const [searchQuery, setSearchQuery] = useState("");

    const filteredStudents = React.useMemo(() => {
        return students.filter((std) => {
            const name = std.nama.toLowerCase();
            const nim = std.nim.toLowerCase();
            const query = searchQuery.toLowerCase();
            return name.includes(query) || nim.includes(query);
        });
    }, [students, searchQuery]);

    return (
        <div className="space-y-4">
            {/* Search Input Bar */}
            <div className="relative max-w-md bg-gray-25 dark:bg-white/3 border border-gray-200 dark:border-gray-800 p-3 rounded-2xl shadow-theme-xs">
                <span className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none text-gray-400 dark:text-gray-500">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </span>
                <input
                    type="text"
                    placeholder="Cari Nama / NIM..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-transparent pl-9 pr-4 py-2 w-full text-theme-xs text-gray-850 dark:text-white/80 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-500 focus:border-brand-500 placeholder-gray-400 dark:placeholder-gray-500"
                />
            </div>

            <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-25 dark:bg-white/3 shadow-theme-xs overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 text-theme-xs uppercase font-medium tracking-wider text-gray-400 dark:text-gray-500">
                                <th className="py-3.5 px-5">Nama Mahasiswa</th>
                                <th className="py-3.5 px-5">Program Studi</th>
                                <th className="py-3.5 px-5 text-center">Progres Tugas</th>
                                <th className="py-3.5 px-5 text-center">WhatsApp</th>
                                <th className="py-3.5 px-5 text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-theme-xs text-gray-700 dark:text-gray-300">
                            {filteredStudents.map((std) => {
                                const percent = std.totalTasks > 0 ? Math.round((std.tasksCompleted / std.totalTasks) * 100) : 0;
                                const waUrl = formatWhatsAppUrl(
                                    std.whatsapp,
                                    `Halo ${std.nama}, saya PK pendamping kelompok bimbingan kamu di LASVOK.`
                                );
                                return (
                                    <tr key={std.id} className="hover:bg-gray-50 dark:hover:bg-white/2 transition">
                                        <td className="py-4 px-5">
                                            <div className="flex items-center gap-3">
                                                {/* Profile Photo / Avatar placeholder with name initials */}
                                                {std.photo_url ? (
                                                    <img
                                                        src={std.photo_url}
                                                        alt={std.nama}
                                                        className="w-9 h-9 rounded-full object-cover shrink-0"
                                                    />
                                                ) : (
                                                    <div className="w-9 h-9 rounded-full bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400 flex items-center justify-center font-bold text-[13px] shrink-0">
                                                        {std.nama.charAt(0).toUpperCase()}
                                                    </div>
                                                )}
                                                <div>
                                                    <span className="font-semibold text-gray-800 dark:text-white/90 block">
                                                        {std.nama}
                                                    </span>
                                                    <span className="font-mono text-[11px] text-gray-400 dark:text-gray-500 block mt-0.5">
                                                        {std.nim}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-4 px-5 font-medium text-gray-700 dark:text-gray-300">
                                            {std.program_studi ?? "-"}
                                        </td>
                                        <td className="py-4 px-5 text-center">
                                            <div className="flex items-center gap-2 justify-center">
                                                <div className="w-24 bg-gray-100 dark:bg-gray-800 rounded-full h-2 overflow-hidden">
                                                    <div
                                                        className="bg-brand-500 h-full rounded-full transition-all duration-300"
                                                        style={{ width: `${percent}%` }}
                                                    />
                                                </div>
                                                <span className="font-medium text-gray-700 dark:text-gray-300">
                                                    {std.tasksCompleted}/{std.totalTasks}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="py-4 px-5 text-center">
                                            <a
                                                href={waUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1 text-[11px] bg-success-50 dark:bg-success-500/10 border border-success-200 dark:border-success-500/20 text-success-700 dark:text-success-400 px-2.5 py-1 rounded-lg font-medium transition hover:bg-success-100 dark:hover:bg-success-500/20"
                                            >
                                                WA Chat
                                            </a>
                                        </td>
                                        <td className="py-4 px-5 text-center">
                                            <button
                                                onClick={() => setSelectedStudent(std)}
                                                className="py-1.5 px-3 bg-brand-50 dark:bg-brand-500/10 border border-brand-100 dark:border-brand-500/20 hover:bg-brand-100 text-brand-600 dark:text-brand-400 rounded-lg text-[11px] font-medium transition"
                                            >
                                                Lihat Detail
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                            {filteredStudents.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="py-8 text-center text-gray-400 dark:text-gray-500 font-medium">
                                        Tidak ada mahasiswa bimbingan yang cocok dengan pencarian.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Detail Modal */}
                {selectedStudent && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-999 flex items-center justify-center p-4">
                        <div className="bg-gray-25 dark:bg-gray-dark border border-gray-200 dark:border-gray-800 max-w-lg w-full rounded-2xl p-6 relative shadow-theme-xl space-y-4">
                            <button
                                onClick={() => setSelectedStudent(null)}
                                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                            <div>
                                <h3 className="font-semibold text-theme-xl text-gray-800 dark:text-white/90">
                                    Detail Progres Mahasiswa
                                </h3>
                                <p className="text-gray-400 dark:text-gray-500 text-theme-xs mt-1">
                                    {selectedStudent.nama} — {selectedStudent.nim}
                                </p>
                            </div>
                            <div className="space-y-2.5 pt-1 max-h-[300px] overflow-y-auto pr-1">
                                {selectedStudent.submissions.map((sub, idx) => (
                                    <div
                                        key={idx}
                                        className="p-3 border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/30 rounded-xl flex items-center justify-between text-theme-xs"
                                    >
                                        <div className="space-y-0.5">
                                            <span className="font-medium text-gray-700 dark:text-gray-200 block">
                                                {sub.taskTitle}
                                            </span>
                                            {sub.score !== undefined && (
                                                <span className="text-[11px] text-brand-500 dark:text-brand-400 font-medium block">
                                                    Nilai: {sub.score} / 100
                                                </span>
                                            )}
                                        </div>
                                        <span
                                            className={`inline-block font-medium text-[11px] px-2.5 py-0.5 rounded-full border ${statusClasses[sub.status] ||
                                                "bg-gray-100 border-gray-200 text-gray-500 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400"
                                                }`}
                                        >
                                            {sub.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                            <button
                                onClick={() => setSelectedStudent(null)}
                                className="w-full py-2.5 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 text-theme-xs font-medium rounded-xl transition"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
