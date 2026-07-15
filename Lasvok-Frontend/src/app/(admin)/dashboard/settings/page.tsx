"use client";

import { useAuthStore } from "@/store/authStore";
import React, { useState } from "react";

export default function SettingsPage() {
    const { user } = useAuthStore();
    const [name, setName] = useState("");
    const [theme, setTheme] = useState("light");
    const [statusText, setStatusText] = useState<string | null>(null);
    const [mounted, setMounted] = useState(false);

    React.useEffect(() => {
        setMounted(true);
        if (user?.nama) {
            setName(user.nama);
        }
    }, [user?.nama]);

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        setStatusText("Pengaturan profil berhasil disimpan!");
        setTimeout(() => setStatusText(null), 3000);
    };

    if (!mounted) {
        return <div className="text-brand-500 text-theme-sm animate-pulse py-6">Memuat pengaturan...</div>;
    }

    return (
        <div className="space-y-6 max-w-4xl">
            <div className="border-b border-gray-250 dark:border-gray-800 pb-4">
                <h1 className="text-title-sm font-semibold text-gray-800 dark:text-white/90">Pengaturan & Profil</h1>
                <p className="text-gray-500 dark:text-gray-400 text-theme-sm mt-1">Kelola data profil pribadi Anda, preferensi aplikasi, dan sinkronisasi.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                {/* Left: User Card Profile Info */}
                <div className="md:col-span-1 border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-dark p-6 rounded-2xl shadow-theme-xs text-center space-y-4">
                    <div className="h-20 w-20 rounded-full bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center text-title-md font-bold mx-auto border border-brand-100 dark:border-brand-500/20">
                        {user?.nama ? user.nama.charAt(0).toUpperCase() : "U"}
                    </div>
                    <div>
                        <h3 className="font-semibold text-theme-lg text-gray-800 dark:text-white/90">{user?.nama || "Pengguna SIMO"}</h3>
                        <span className="text-[11px] font-mono text-gray-400 dark:text-gray-500 block mt-0.5">{user?.nim || "-"}</span>
                    </div>
                    <div className="inline-block text-[10px] font-bold uppercase tracking-wider bg-brand-50 border border-brand-100 text-brand-600 dark:bg-brand-500/10 dark:border-brand-500/20 dark:text-brand-400 px-3 py-1 rounded-full">
                        Peran: {user?.role || "Mahasiswa"}
                    </div>
                </div>

                {/* Right: Settings Form */}
                <div className="md:col-span-2 border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-dark p-6 rounded-2xl shadow-theme-xs space-y-5">
                    <h3 className="font-semibold text-theme-xl text-gray-800 dark:text-white/90 border-b border-gray-100 dark:border-gray-800 pb-3">Informasi Identitas</h3>
                    <form onSubmit={handleSave} className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="text-theme-xs font-semibold text-gray-705 dark:text-gray-300 block">Nama Lengkap</label>
                            <input
                                type="text"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full h-10 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 text-theme-xs text-gray-700 dark:text-gray-250 focus:outline-none focus:ring-1 focus:ring-brand-500"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <label className="text-theme-xs font-semibold text-gray-705 dark:text-gray-300 block">NIM / ID Pengguna</label>
                                <input
                                    type="text"
                                    disabled
                                    value={user?.nim || ""}
                                    className="w-full h-10 rounded-lg border border-gray-200 dark:border-gray-750 bg-gray-50 dark:bg-gray-800/50 px-3 text-theme-xs text-gray-400 dark:text-gray-505 cursor-not-allowed"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-theme-xs font-semibold text-gray-705 dark:text-gray-300 block">Nama Kelompok</label>
                                <input
                                    type="text"
                                    disabled
                                    value={user?.nama_kelompok || "Tanpa Kelompok"}
                                    className="w-full h-10 rounded-lg border border-gray-200 dark:border-gray-750 bg-gray-50 dark:bg-gray-800/50 px-3 text-theme-xs text-gray-400 dark:text-gray-505 cursor-not-allowed"
                                />
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-theme-xs font-semibold text-gray-705 dark:text-gray-300 block">Peran Sistem</label>
                            <input
                                type="text"
                                disabled
                                value={user?.role || "Mhs"}
                                className="w-full h-10 rounded-lg border border-gray-200 dark:border-gray-750 bg-gray-50 dark:bg-gray-800/50 px-3 text-theme-xs text-gray-400 dark:text-gray-550 cursor-not-allowed"
                            />
                        </div>
                        <div className="flex justify-end pt-2">
                            <button
                                type="submit"
                                className="py-2.5 px-6 bg-brand-500 hover:bg-brand-600 text-white text-theme-xs font-semibold rounded-xl shadow-theme-xs transition"
                            >
                                Simpan Profil
                            </button>
                        </div>
                    </form>
                    {statusText && (
                        <div className="text-theme-xs text-brand-500 dark:text-brand-400 bg-brand-50 dark:bg-brand-500/10 border border-brand-100 dark:border-brand-500/20 p-3 rounded-lg font-medium">
                            {statusText}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
