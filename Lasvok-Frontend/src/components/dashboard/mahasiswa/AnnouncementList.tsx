"use client";
import React from "react";

interface Announcement {
    id: number;
    title: string;
    content: string;
    date: string;
    className?: string;
}

interface AnnouncementListProps {
    announcements: Announcement[];
}

export default function AnnouncementList({ announcements }: AnnouncementListProps) {
    return (
        <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-white/[0.03] p-6 shadow-theme-xs space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                    Pengumuman Terbaru
                </h3>
                <span className="h-2 w-2 rounded-full bg-brand-500 animate-pulse" />
            </div>

            <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1 custom-scrollbar">
                {announcements.map((ann) => (
                    <div
                        key={ann.id}
                        className={`p-4 border rounded-xl space-y-2 transition hover:shadow-theme-xs ${ann.className || "border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/30"
                            }`}
                    >
                        <h4 className="font-semibold text-theme-sm text-gray-800 dark:text-white/90">
                            {ann.title}
                        </h4>
                        <p className="text-theme-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                            {ann.content}
                        </p>
                        <div className="flex justify-between items-center pt-1 text-[10px] text-gray-400 dark:text-gray-500 font-medium">
                            <span>Panitia Ospek</span>
                            <span>{ann.date}</span>
                        </div>
                    </div>
                ))}
                {announcements.length === 0 && (
                    <p className="text-center text-theme-sm text-gray-400 dark:text-gray-500 py-6">
                        Belum ada pengumuman hari ini.
                    </p>
                )}
            </div>
        </div>
    );
}
