"use client";

import React, { useState, useEffect, useCallback } from "react";
import type { Announcement } from "@/lib/api/types";
import { getAnnouncements } from "@/lib/api/services";
import AnnouncementTable from "@/components/dashboard/admin/AnnouncementTable";
import AnnouncementModal from "@/components/dashboard/admin/AnnouncementModal";

export default function AnnouncementsPage() {
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editTarget, setEditTarget] = useState<Announcement | null>(null);

    const fetchAnnouncements = useCallback(async () => {
        setIsLoading(true);
        try {
            const data = await getAnnouncements();
            setAnnouncements(data);
        } catch (err) {
            console.error("Failed to fetch announcements", err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAnnouncements();
    }, [fetchAnnouncements]);

    const handleOpenCreate = () => {
        setEditTarget(null);
        setModalOpen(true);
    };

    const handleOpenEdit = (announcement: Announcement) => {
        setEditTarget(announcement);
        setModalOpen(true);
    };

    const handleSuccess = () => {
        fetchAnnouncements();
    };

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <div>
                    <h1 className="text-title-sm font-bold text-gray-800 dark:text-white/90 font-cinzel tracking-wide">
                        Manajemen Pengumuman
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 text-theme-sm mt-1">
                        Buat, edit, dan hapus pengumuman yang tampil di dashboard mahasiswa.
                    </p>
                </div>
                <button
                    onClick={handleOpenCreate}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl bg-brand-500 hover:bg-brand-600 text-white transition shrink-0 shadow-sm w-full sm:w-auto"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                    </svg>
                    Buat Pengumuman
                </button>
            </div>

            {/* Stats badge */}
            {!isLoading && (
                <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-100 dark:border-brand-500/20">
                        <span className="h-1.5 w-1.5 rounded-full bg-brand-500 animate-pulse" />
                        {announcements.length} pengumuman aktif
                    </span>
                </div>
            )}

            <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-25 dark:bg-gray-dark shadow-theme-xs overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800">
                    <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                        Daftar Pengumuman
                    </h2>
                </div>
                <div className="p-4">
                    <AnnouncementTable
                        announcements={announcements}
                        isLoading={isLoading}
                        onEdit={handleOpenEdit}
                        onDeleted={handleSuccess}
                    />
                </div>
            </div>

            {/* Modal */}
            <AnnouncementModal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                onSuccess={handleSuccess}
                announcement={editTarget}
            />
        </div>
    );
}
