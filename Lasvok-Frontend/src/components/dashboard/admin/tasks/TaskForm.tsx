"use client";
import React, { useState } from "react";

interface TaskItem {
    id?: string;
    title: string;
    description: string;
    deadline: string;
}

interface TaskFormProps {
    initialData?: TaskItem | null;
    onSubmit: (data: Omit<TaskItem, "id">) => void;
    onCancel: () => void;
}

export default function TaskForm({
    initialData,
    onSubmit,
    onCancel,
}: TaskFormProps) {
    const [title, setTitle] = useState(initialData?.title || "");
    const [description, setDescription] = useState(initialData?.description || "");
    const [deadline, setDeadline] = useState(
        initialData?.deadline
            ? new Date(initialData.deadline).toISOString().slice(0, 16)
            : ""
    );

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit({
            title,
            description,
            deadline: new Date(deadline).toISOString(),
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
                    className="flex-1 py-2.5 px-4 bg-brand-500 hover:bg-brand-600 text-white text-theme-xs font-semibold rounded-xl text-center shadow-theme-xs transition"
                >
                    {initialData ? "Simpan Perubahan" : "Terbitkan Tugas"}
                </button>
            </div>
        </form>
    );
}
