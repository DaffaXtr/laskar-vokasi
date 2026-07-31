"use client";
import React, { useState } from "react";

interface BulkImportInputProps {
    onImport: (file: File, type: "mahasiswa" | "panitia") => Promise<void>;
}

export default function BulkImportInput({ onImport }: BulkImportInputProps) {
    const [importType, setImportType] = useState<"mahasiswa" | "panitia">("mahasiswa");
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [status, setStatus] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            if (
                file.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
                file.name.endsWith(".xlsx")
            ) {
                setSelectedFile(file);
                setStatus(null);
            } else {
                setSelectedFile(null);
                setStatus("Hanya menerima berkas Microsoft Excel (.xlsx)");
            }
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedFile) return;
        setIsLoading(true);
        setStatus("Sedang mengunggah dan memproses data pengguna...");
        try {
            await onImport(selectedFile, importType);
            setStatus("Impor berhasil diproses!");
            setSelectedFile(null);
        } catch (err: any) {
            setStatus(`Gagal impor: ${err.message || "Terdapat kesalahan format berkas."}`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-25 dark:bg-white/[0.03] p-5 sm:p-6 shadow-theme-xs space-y-4">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                    <h3 className="font-semibold text-theme-sm text-gray-800 dark:text-white/90">
                        Impor Pengguna via Excel
                    </h3>
                    <p className="text-theme-xs text-gray-400 dark:text-gray-500 mt-0.5">
                        {importType === "mahasiswa"
                            ? "Unggah file Excel format (.xlsx) untuk menambahkan mahasiswa dsb sekaligus. Kolom wajib: NIM (A), Nama Lengkap (B), Kelompok (C)."
                            : "Unggah file Excel format (.xlsx) untuk menambahkan panitia sekaligus. Kolom wajib: No (A), Divisi (B), Nama Lengkap (C), NIM (D), Program Studi (E), No. HP (F)."
                        }
                    </p>
                </div>
                <div className="w-full sm:w-48 shrink-0">
                    <select
                        value={importType}
                        onChange={(e) => {
                            setImportType(e.target.value as "mahasiswa" | "panitia");
                            setSelectedFile(null);
                            setStatus(null);
                        }}
                        disabled={isLoading}
                        className="w-full h-9 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-25 dark:bg-gray-900 px-3 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
                    >
                        <option value="mahasiswa">Tambah Mahasiswa</option>
                        <option value="panitia">Tambah Panitia</option>
                    </select>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                <div className="relative flex-1">
                    <input
                        type="file"
                        accept=".xlsx"
                        onChange={handleFileChange}
                        disabled={isLoading}
                        className="w-full text-theme-xs text-gray-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-theme-xs file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100 dark:file:bg-brand-500/10 dark:file:text-brand-400 border border-gray-200 dark:border-gray-850 rounded-xl pr-3 cursor-pointer focus:outline-none"
                    />
                </div>

                {selectedFile && (
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="py-2.5 px-5 bg-brand-500 hover:bg-brand-600 disabled:bg-brand-400 text-white text-theme-xs font-semibold rounded-xl shadow-theme-xs transition shrink-0"
                    >
                        {isLoading ? "Memproses..." : "Mulai Impor"}
                    </button>
                )}
            </form>

            {status && (
                <div className="text-theme-xs text-brand-600 dark:text-brand-400 font-medium">
                    {status}
                </div>
            )}
        </div>
    );
}
