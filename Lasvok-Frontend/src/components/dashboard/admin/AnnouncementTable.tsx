"use client";

import React, { useState } from "react";
import type { Announcement } from "@/lib/api/types";
import { deleteAnnouncement } from "@/lib/api/services";

interface AnnouncementTableProps {
    announcements: Announcement[];
    isLoading: boolean;
    onEdit: (announcement: Announcement) => void;
    onDeleted: () => void;
}

export default function AnnouncementTable({
    announcements,
    isLoading,
    onEdit,
    onDeleted,
}: AnnouncementTableProps) {
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [confirmId, setConfirmId] = useState<number | null>(null);

    const handleDelete = async (id: number) => {
        setDeletingId(id);
        try {
            await deleteAnnouncement(id);
            onDeleted();
        } catch (err) {
            console.error("Failed to delete announcement", err);
        } finally {
            setDeletingId(null);
            setConfirmId(null);
        }
    };

    if (isLoading) {
        return (
            <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-16 bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse" />
                ))}
            </div>
        );
    }

    if (announcements.length === 0) {
        return (
            <div className="text-center py-16 text-gray-400 dark:text-gray-500">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 mx-auto mb-3 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                <p className="text-sm">Belum ada pengumuman. Klik "Buat Pengumuman" untuk menambahkan.</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm">
                <thead>
                    <tr className="border-b border-gray-100 dark:border-gray-800">
                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Judul</th>
                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide hidden md:table-cell">Isi</th>
                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide hidden sm:table-cell">Tanggal</th>
                        <th className="py-3 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide text-right">Aksi</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-gray-800/60">
                    {announcements.map((ann) => (
                        <tr key={ann.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40 transition group">
                            <td className="py-4 px-4">
                                <span className="font-medium text-gray-800 dark:text-white/90 line-clamp-1">
                                    {ann.title}
                                </span>
                            </td>
                            <td className="py-4 px-4 hidden md:table-cell">
                                <span className="text-gray-500 dark:text-gray-400 line-clamp-1 max-w-xs">
                                    {ann.content}
                                </span>
                            </td>
                            <td className="py-4 px-4 hidden sm:table-cell text-gray-400 dark:text-gray-500 text-xs whitespace-nowrap">
                                {new Date(ann.created_at).toLocaleDateString("id-ID", {
                                    day: "numeric", month: "short", year: "numeric",
                                })}
                            </td>
                            <td className="py-4 px-4 text-right">
                                {confirmId === ann.id ? (
                                    <div className="flex items-center justify-end gap-2">
                                        <span className="text-xs text-gray-500 dark:text-gray-400">Hapus?</span>
                                        <button
                                            onClick={() => handleDelete(ann.id)}
                                            disabled={deletingId === ann.id}
                                            className="text-xs px-2.5 py-1 rounded-lg bg-red-500 text-white hover:bg-red-600 transition disabled:opacity-50"
                                        >
                                            {deletingId === ann.id ? "..." : "Ya"}
                                        </button>
                                        <button
                                            onClick={() => setConfirmId(null)}
                                            className="text-xs px-2.5 py-1 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                                        >
                                            Tidak
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex items-center justify-end gap-2 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => onEdit(ann)}
                                            className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition font-medium"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => setConfirmId(ann.id)}
                                            className="text-xs px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition font-medium"
                                        >
                                            Hapus
                                        </button>
                                    </div>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
