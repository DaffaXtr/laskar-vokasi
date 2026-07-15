"use client";

import React, { useState } from "react";
import TaskManagementTable from "@/components/dashboard/admin/tasks/TaskManagementTable";
import TaskForm from "@/components/dashboard/admin/tasks/TaskForm";

interface TaskItem {
    id: string;
    title: string;
    description: string;
    deadline: string;
}

export default function AdminTasksPage() {
    const [tasks, setTasks] = useState<TaskItem[]>([
        {
            id: "tsk-1",
            title: "Esai Gagasan Kreatif Laskar Vokasi 2026",
            description: "Buat esai kreatif bertemakan 'Inovaasi untuk Nusantara' minimal 500 kata. Kumpulkan dengan format PDF dan nama file: esai_gagasan_nama.pdf.",
            deadline: "2026-07-20T23:59:00.000Z",
        },
        {
            id: "tsk-2",
            title: "Video Profil Diri Mahasiswa Baru",
            description: "Unggah video kreatif berdurasi 1-2 menit yang menjelaskan nama, jurusan, motivasi kuliah, dan bakat unik Anda. Publikasikan lewat Instagram Reels/TikTok lalu kumpulkan tautan/file video di sini.",
            deadline: "2026-07-22T23:59:00.000Z",
        },
        {
            id: "tsk-3",
            title: "Foto Atribut Ospek Lengkap",
            description: "Foto portrait seluruh badan mengenakan atribut ospek resmi hari pertama. Kemas dalam format file gambar (.jpg / .png).",
            deadline: "2026-07-24T18:00:00.000Z",
        },
    ]);

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<TaskItem | null>(null);

    const handleDelete = (id: string) => {
        setTasks((prev) => prev.filter((t) => t.id !== id));
    };

    const handleEditClick = (task: TaskItem) => {
        setEditingTask(task);
        setIsFormOpen(true);
    };

    const handleFormSubmit = (data: Omit<TaskItem, "id">) => {
        if (editingTask) {
            setTasks((prev) =>
                prev.map((t) =>
                    t.id === editingTask.id ? { ...t, ...data } : t
                )
            );
        } else {
            const newTask: TaskItem = {
                id: `tsk-${Date.now()}`,
                ...data,
            };
            setTasks((prev) => [...prev, newTask]);
        }
        setIsFormOpen(false);
        setEditingTask(null);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-200 dark:border-gray-800 pb-4">
                <div>
                    <h1 className="text-title-sm font-semibold text-gray-800 dark:text-white/90">Kelola Penugasan Ospek</h1>
                    <p className="text-gray-500 dark:text-gray-400 text-theme-sm mt-1">Buat tugas baru, ubah tenggat waktu, deskripsi, dan hapus tugas.</p>
                </div>
                {!isFormOpen && (
                    <button
                        onClick={() => { setEditingTask(null); setIsFormOpen(true); }}
                        className="py-2.5 px-5 bg-brand-500 hover:bg-brand-600 text-white text-theme-xs font-semibold rounded-xl shadow-theme-xs transition whitespace-nowrap shrink-0"
                    >
                        Buat Tugas Baru
                    </button>
                )}
            </div>

            {isFormOpen ? (
                <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-dark p-6 shadow-theme-xs">
                    <div className="border-b border-gray-150 dark:border-gray-800 pb-3 mb-4">
                        <h3 className="font-semibold text-theme-xl text-gray-800 dark:text-white/90">
                            {editingTask ? "Ubah Rincian Tugas" : "Terbitkan Penugasan Baru"}
                        </h3>
                        <p className="text-theme-xs text-gray-450 dark:text-gray-500 mt-0.5">
                            Isi formulir berikut dengan informasi tugas yang akan dikerjakan mahasiswa.
                        </p>
                    </div>
                    <TaskForm
                        initialData={editingTask}
                        onSubmit={handleFormSubmit}
                        onCancel={() => { setIsFormOpen(false); setEditingTask(null); }}
                    />
                </div>
            ) : (
                <TaskManagementTable
                    tasks={tasks}
                    onDelete={handleDelete}
                    onEdit={handleEditClick}
                />
            )}
        </div>
    );
}
