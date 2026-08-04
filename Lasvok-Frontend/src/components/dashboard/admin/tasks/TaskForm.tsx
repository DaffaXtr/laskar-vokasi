"use client";
import React, { useState } from "react";
import { requestAttachmentUploadUrl } from "@/lib/api/services";

interface AttachmentItem {
    id?: string;
    file_name: string;
    file_url: string;
}

interface TaskItem {
    id?: string;
    title: string;
    description: string;
    deadline: string;
    attachments?: AttachmentItem[];
}

interface TaskFormProps {
    initialData?: TaskItem | null;
    onSubmit: (data: Omit<TaskItem, "id">) => void;
    onCancel: () => void;
}

const cleanS3Url = (url: string) => {
    if (!url.startsWith("http")) return url;
    try {
        const parsed = new URL(url);
        let path = parsed.pathname;
        if (path.startsWith("/")) {
            path = path.slice(1);
        }
        const index = path.indexOf("attachments/");
        if (index !== -1) {
            return path.slice(index);
        }
        return path;
    } catch {
        return url;
    }
};

const formatToDatetimeLocal = (dateString?: string): string => {
    if (!dateString) return "";
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return "";
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const hours = String(d.getHours()).padStart(2, "0");
    const minutes = String(d.getMinutes()).padStart(2, "0");
    return `${year}-${month}-${day}T${hours}:${minutes}`;
};

export default function TaskForm({
    initialData,
    onSubmit,
    onCancel,
}: TaskFormProps) {
    const [title, setTitle] = useState(initialData?.title || "");
    const [description, setDescription] = useState(initialData?.description || "");
    const [deadline, setDeadline] = useState(
        formatToDatetimeLocal(initialData?.deadline)
    );
    const [attachments, setAttachments] = useState<AttachmentItem[]>(initialData?.attachments || []);
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState<string | null>(null);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;
        const file = e.target.files[0];

        // Front-end size check (e.g. max 10MB)
        if (file.size > 10 * 1024 * 1024) {
            setUploadError("Ukuran file tidak boleh melebihi 10MB.");
            return;
        }

        const allowedExts = [".pdf", ".zip", ".png", ".jpg", ".jpeg"];
        const fileExt = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
        if (!allowedExts.includes(fileExt)) {
            setUploadError("Hanya file .pdf, .zip, .png, .jpg, .jpeg yang diizinkan.");
            return;
        }

        setUploading(true);
        setUploadError(null);

        try {
            // Backend proxies the file to S3 (avoids browser CORS)
            const { object_key, file_name } = await requestAttachmentUploadUrl(file);

            // Add to local attachments list
            setAttachments((prev) => [
                ...prev,
                {
                    file_name: file_name,
                    file_url: object_key
                }
            ]);
        } catch (err: any) {
            console.error(err);
            setUploadError(err.response?.data?.message || "Gagal mengunggah berkas lampiran.");
        } finally {
            setUploading(false);
            // Reset input file value
            e.target.value = "";
        }
    };

    const handleRemoveAttachment = (indexToRemove: number) => {
        setAttachments((prev) => prev.filter((_, idx) => idx !== indexToRemove));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit({
            title,
            description,
            deadline: new Date(deadline).toISOString(),
            attachments: attachments.map(att => ({
                file_name: att.file_name,
                file_url: cleanS3Url(att.file_url)
            }))
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <div className="space-y-1.5">
                <label className="text-theme-xs font-semibold text-gray-700 dark:text-gray-300 block">
                    Judul Tugas
                </label>
                <input
                    type="text"
                    required
                    placeholder="cth: Mengunggah Esai Gagasan Kreatif"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full h-10 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-25 dark:bg-gray-900 px-3 text-theme-xs text-gray-700 dark:text-gray-200 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
            </div>

            <div className="space-y-1.5">
                <label className="text-theme-xs font-semibold text-gray-700 dark:text-gray-300 block">
                    Tenggat Waktu / Deadline
                </label>
                <input
                    type="datetime-local"
                    required
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full h-10 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-25 dark:bg-gray-900 px-3 text-theme-xs text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
            </div>

            <div className="space-y-1.5">
                <label className="text-theme-xs font-semibold text-gray-700 dark:text-gray-300 block">
                    Instruksi / Detail Tugas
                </label>
                <textarea
                    required
                    rows={5}
                    placeholder="Tuliskan instruksi langkah-langkah, atribut, dan format penugasan..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-25 dark:bg-gray-900 p-3 text-theme-xs text-gray-700 dark:text-gray-200 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
            </div>

            {/* Attachments Section */}
            <div className="space-y-2 border-t border-gray-200 dark:border-gray-800 pt-4">
                <label className="text-theme-xs font-semibold text-gray-700 dark:text-gray-300 block">
                    Berkas Lampiran Penunjang (PDF / Gambar / Zip)
                </label>

                {/* Attachments List */}
                {attachments.length > 0 && (
                    <div className="space-y-2 mb-3">
                        {attachments.map((att, idx) => (
                            <div key={idx} className="flex items-center justify-between p-3 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50">
                                <div className="flex items-center gap-2 min-w-0">
                                    <svg className="w-5 h-5 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                    <span className="text-theme-xs text-gray-700 dark:text-gray-300 truncate font-medium">
                                        {att.file_name}
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => handleRemoveAttachment(idx)}
                                    className="text-theme-xs text-error-500 hover:text-error-600 font-medium shrink-0 ml-2"
                                >
                                    Hapus
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                {/* Upload Button */}
                <div className="flex items-center gap-3">
                    <label className="cursor-pointer inline-flex items-center gap-2 py-2 px-4 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-650 dark:text-gray-300 text-theme-xs font-semibold rounded-xl transition shadow-sm">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        {uploading ? "Mengunggah..." : "Tambah Berkas"}
                        <input
                            type="file"
                            disabled={uploading}
                            onChange={handleFileChange}
                            accept=".pdf,.zip,.png,.jpg,.jpeg"
                            className="hidden"
                        />
                    </label>
                    {uploading && (
                        <span className="h-4 w-4 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
                    )}
                </div>

                {uploadError && (
                    <p className="text-[11px] text-error-500 font-semibold">{uploadError}</p>
                )}
            </div>

            <div className="flex gap-2.5 pt-2">
                <button
                    type="button"
                    onClick={onCancel}
                    className="flex-1 py-2.5 px-4 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-650 dark:text-gray-300 text-theme-xs font-medium rounded-xl transition"
                >
                    Batal
                </button>
                <button
                    type="submit"
                    disabled={uploading}
                    className="flex-1 py-2.5 px-4 bg-brand-500 hover:bg-brand-600 disabled:bg-brand-400 text-white text-theme-xs font-semibold rounded-xl text-center shadow-theme-xs transition"
                >
                    {initialData ? "Simpan Perubahan" : "Terbitkan Tugas"}
                </button>
            </div>
        </form>
    );
}
