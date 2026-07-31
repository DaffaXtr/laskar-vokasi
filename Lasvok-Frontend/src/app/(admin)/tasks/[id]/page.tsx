"use client";

import { useTaskStore } from "@/store/taskStore";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import React from "react";
import TaskUploadDropzone from "@/components/form/TaskUploadDropzone";
import { getStatusBadgeClass, getStatusLabel } from "@/lib/statusBadge";

export default function TaskDetailPage() {
    const { id } = useParams() as { id: string };
    const { activeTask, fetchTaskDetail, submitTask, submissions, isLoading } = useTaskStore();
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [uploadStatus, setUploadStatus] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showResubmitForm, setShowResubmitForm] = useState(false);

    useEffect(() => {
        if (id) fetchTaskDetail(id).catch(() => { });
    }, [id, fetchTaskDetail]);

    const handleFileSelect = (file: File) => {
        setSelectedFile(file);
    };

    const handleClearFile = () => {
        setSelectedFile(null);
    };

    const handleUploadSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedFile || !id) return;
        setIsSubmitting(true);
        setUploadStatus("Mengunggah berkas ke S3 Object Storage...");
        try {
            await submitTask(id, selectedFile.name, selectedFile);
            setUploadStatus("Tugas berhasil terunggah!");
            setSelectedFile(null);
            setShowResubmitForm(false);
        } catch (err: any) {
            setUploadStatus(`Gagal mengunggah: ${err.message || "Terdapat kesalahan koneksi."}`);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading && !activeTask) {
        return (
            <div className="flex items-center justify-center py-24 text-brand-500 animate-pulse text-theme-sm">
                Memuat rincian tugas...
            </div>
        );
    }

    if (!activeTask) {
        return (
            <div className="flex items-center justify-center py-24 p-6">
                <div className="max-w-md w-full border border-error-200 dark:border-error-500/20 bg-error-50 dark:bg-error-500/10 p-6 rounded-2xl text-center space-y-4">
                    <p className="text-error-700 dark:text-error-400 font-medium text-theme-sm">
                        Rincian tugas tidak ditemukan.
                    </p>
                    <Link
                        href="/tasks"
                        className="inline-block py-2 px-6 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-xl text-theme-xs transition"
                    >
                        Kembali ke Daftar Tugas
                    </Link>
                </div>
            </div>
        );
    }

    const submission = submissions[activeTask.id];

    return (
        <div className="space-y-6 max-w-5xl">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 pb-4">
                <Link
                    href="/tasks"
                    className="text-theme-xs font-medium text-gray-400 hover:text-brand-500 transition flex items-center gap-1.5"
                >
                    <span>←</span> Kembali ke Daftar Tugas
                </Link>
                <span className="text-theme-xs uppercase font-medium px-3 py-1 rounded-full border border-brand-100 dark:border-brand-500/20 text-brand-500 dark:text-brand-400 bg-brand-50 dark:bg-brand-500/10">
                    Detail Penugasan
                </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* Left: Task Info (2/3) */}
                <div className="lg:col-span-2 space-y-5">
                    <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-25 dark:bg-gray-dark p-6 shadow-theme-xs space-y-4">
                        <h1 className="text-title-sm font-bold text-gray-800 dark:text-white/90 font-cinzel tracking-wide">
                            {activeTask.title}
                        </h1>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-4 text-theme-xs text-gray-400">
                            <div>
                                <span className="font-medium block text-gray-400 uppercase text-[10px] tracking-wider">
                                    Tenggat Waktu
                                </span>
                                <span className="text-warning-600 dark:text-warning-400 font-semibold mt-0.5 block">
                                    {new Date(activeTask.deadline).toLocaleString("id-ID", {
                                        dateStyle: "medium",
                                        timeStyle: "short",
                                    })}
                                </span>
                            </div>
                            <div className="hidden sm:block h-6 w-px bg-gray-200 dark:bg-gray-700" />
                            <div>
                                <span className="font-medium block text-gray-400 uppercase text-[10px] tracking-wider">
                                    Tipe Pengumpulan
                                </span>
                                <span className="text-gray-650 dark:text-gray-300 font-medium mt-0.5 block">
                                    PDF / ZIP / Gambar
                                </span>
                            </div>
                        </div>
                        <div className="border-t border-gray-100 dark:border-gray-850 pt-4">
                            <span className="font-medium block text-gray-400 uppercase text-[10px] tracking-wider mb-2">
                                Instruksi Tugas
                            </span>
                            <div className="text-theme-sm text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-wrap break-words">
                                {activeTask.description}
                            </div>
                        </div>
                    </div>

                    {/* Attachments */}
                    {activeTask.attachments && activeTask.attachments.length > 0 && (
                        <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-25 dark:bg-gray-dark p-6 shadow-theme-xs space-y-3">
                            <h3 className="font-medium text-theme-sm text-gray-800 dark:text-white/90">
                                Unduhan Lampiran Tugas
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {activeTask.attachments.map((file) => (
                                    <a
                                        key={file.id}
                                        href={file.file_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-3 p-3 border border-gray-100 dark:border-gray-800 hover:border-brand-200 dark:hover:border-brand-500/30 rounded-xl transition"
                                    >
                                        <div className="h-8 w-8 bg-brand-50 dark:bg-brand-500/10 rounded-lg flex items-center justify-center shrink-0">
                                            <svg
                                                className="w-4 h-4 text-brand-500"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                                />
                                            </svg>
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <span className="block text-theme-xs font-semibold text-gray-700 dark:text-gray-200 truncate">
                                                {file.file_name}
                                            </span>
                                            <span className="block text-[10px] text-gray-400 dark:text-gray-500">
                                                Klik untuk mengunduh
                                            </span>
                                        </div>
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Right: Upload (1/3) */}
                <div className="space-y-5">
                    {submission && !showResubmitForm ? (
                        <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-25 dark:bg-gray-dark p-6 shadow-theme-xs space-y-4">
                            <h3 className="font-semibold text-theme-sm text-gray-800 dark:text-white/90">
                                Status Pengumpulan
                            </h3>
                            <div className="p-4 border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/30 rounded-xl space-y-3">
                                <div>
                                    <span className="text-[10px] uppercase text-gray-400 block font-semibold leading-normal">
                                        Status Validasi
                                    </span>
                                    <span
                                        className={`inline-block mt-1.5 text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${getStatusBadgeClass(
                                            submission.status
                                        )}`}
                                    >
                                        {getStatusLabel(submission.status)}
                                    </span>
                                </div>
                                {submission.score !== undefined && submission.score !== null && (
                                    <div>
                                        <span className="text-[10px] uppercase text-gray-400 block font-semibold leading-normal">
                                            Nilai Tugas
                                        </span>
                                        <span className="text-title-sm font-bold text-brand-500 dark:text-brand-400 mt-1 block">
                                            {submission.score} / 100
                                        </span>
                                    </div>
                                )}
                                <div>
                                    <span className="text-[10px] uppercase text-gray-400 block font-semibold leading-normal">
                                        Berkas Dikirim
                                    </span>
                                    <a
                                        href={submission.file_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-theme-xs font-semibold text-brand-500 hover:text-brand-600 hover:underline block truncate mt-1"
                                    >
                                        {submission.file_name}
                                    </a>
                                </div>
                                {submission.feedback && (
                                    <div className="pt-2.5 border-t border-gray-100 dark:border-gray-800/80">
                                        <span className="text-[10px] uppercase text-gray-400 block font-semibold leading-normal">
                                            Catatan Penilai
                                        </span>
                                        <p className="text-theme-xs text-gray-500 dark:text-gray-400 italic mt-1 leading-relaxed">
                                            "{submission.feedback}"
                                        </p>
                                    </div>
                                )}
                            </div>
                            {["Pending", "Revisi", "Rejected"].includes(submission.status) && (
                                <button
                                    onClick={() => {
                                        setUploadStatus(null);
                                        setSelectedFile(null);
                                        setShowResubmitForm(true);
                                    }}
                                    className="w-full py-2 px-4 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-650 dark:text-gray-300 text-theme-xs font-medium rounded-xl transition"
                                >
                                    Unggah Berkas Baru / Resubmit
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-25 dark:bg-gray-dark p-6 shadow-theme-xs space-y-4">
                            <h3 className="font-semibold text-theme-sm text-gray-800 dark:text-white/90">
                                Unggah Tugas Anda
                            </h3>
                            <form onSubmit={handleUploadSubmit} className="space-y-4">
                                <TaskUploadDropzone
                                    onFileSelect={handleFileSelect}
                                    selectedFile={selectedFile}
                                    onClear={handleClearFile}
                                    isLoading={isSubmitting}
                                />
                                {selectedFile && !isSubmitting && (
                                    <div className="space-y-2">
                                        <button
                                            type="submit"
                                            className="w-full py-2.5 px-4 bg-brand-500 hover:bg-brand-600 text-white text-theme-xs font-semibold rounded-xl shadow-theme-xs transition"
                                        >
                                            Kirim Berkas Sekarang
                                        </button>
                                        {submission && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setShowResubmitForm(false);
                                                    setSelectedFile(null);
                                                    setUploadStatus(null);
                                                }}
                                                className="w-full py-2 px-4 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-650 dark:text-gray-300 text-theme-xs font-medium rounded-xl transition"
                                            >
                                                Batal
                                            </button>
                                        )}
                                    </div>
                                )}
                                {!selectedFile && submission && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowResubmitForm(false);
                                            setUploadStatus(null);
                                        }}
                                        className="w-full py-2 px-4 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-650 dark:text-gray-300 text-theme-xs font-medium rounded-xl transition"
                                    >
                                        Kembali
                                    </button>
                                )}
                            </form>
                            {uploadStatus && (
                                <div className="text-theme-xs text-brand-500 dark:text-brand-400 bg-brand-50 dark:bg-brand-500/10 border border-brand-100 dark:border-brand-500/20 p-3 rounded-xl font-medium">
                                    {uploadStatus}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
