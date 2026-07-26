"use client";

import Link from "next/link";
import React from "react";

/**
 * not-found.tsx — Halaman 404 branded untuk SIMO
 * Ditampilkan otomatis oleh Next.js untuk semua route yang tidak dikenal.
 */
export default function NotFoundPage() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950 p-4 select-none">
            <div className="w-full max-w-md text-center space-y-6">
                {/* Badge */}
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-brand-100 dark:border-brand-500/20 bg-brand-50 dark:bg-brand-500/10">
                    <span className="h-2 w-2 rounded-full bg-brand-500 animate-pulse" />
                    <span className="text-theme-xs font-semibold text-brand-500 dark:text-brand-400 uppercase tracking-wider">
                        Error 404
                    </span>
                </div>

                {/* Kode besar */}
                <div className="relative">
                    <p className="text-[8rem] font-black leading-none text-gray-100 dark:text-gray-800 select-none">
                        404
                    </p>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="space-y-1">
                            <p className="text-title-sm font-bold text-gray-800 dark:text-white/90">
                                Halaman Tidak Ditemukan
                            </p>
                            <p className="text-theme-sm text-gray-500 dark:text-gray-400">
                                Alamat yang kamu tuju tidak tersedia atau sudah dipindahkan.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Divider */}
                <div className="flex items-center gap-3">
                    <div className="flex-1 h-px bg-gray-200 dark:bg-gray-800" />
                    <span className="text-theme-xs text-gray-400 dark:text-gray-500">SIMO · Laskar Vokasi</span>
                    <div className="flex-1 h-px bg-gray-200 dark:bg-gray-800" />
                </div>

                {/* Aksi */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                    <Link
                        href="/dashboard"
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 py-2.5 px-6 bg-brand-500 hover:bg-brand-600 text-white text-theme-sm font-semibold rounded-xl shadow-theme-xs transition"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                        </svg>
                        Kembali ke Dashboard
                    </Link>
                    <Link
                        href="/signin"
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 py-2.5 px-6 border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 text-theme-sm font-medium rounded-xl transition"
                    >
                        Masuk Ulang
                    </Link>
                </div>
            </div>
        </div>
    );
}
