"use client";

import React, { useState, useEffect, useCallback } from "react";
import TaskManagementTable from "@/components/dashboard/admin/tasks/TaskManagementTable";
import TaskForm from "@/components/dashboard/admin/tasks/TaskForm";
import { getTasks, createTask, updateTask, deleteTask } from "@/lib/api/services";
import type { Task } from "@/lib/api/types";

export default function AdminTasksPage() {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [saving, setSaving] = useState(false);

    const fetchTasks = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getTasks();
            setTasks(data);
        } catch (err) {
            console.error("Failed to fetch tasks", err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchTasks();
    }, [fetchTasks]);

    const handleDelete = async (id: string | number) => {
        if (!confirm("Yakin ingin menghapus tugas ini?")) return;
        try {
            await deleteTask(typeof id === "string" ? parseInt(id) : id);
            setTasks((prev) => prev.filter((t) => String(t.id) !== String(id)));
        } catch {
            alert("Gagal menghapus tugas.");
        }
    };

    const handleEditClick = (task: Task) => {
        setEditingTask(task);
        setIsFormOpen(true);
    };

    const handleFormSubmit = async (data: { title: string; description: string; deadline: string; attachments?: any[] }) => {
        setSaving(true);
        try {
            if (editingTask) {
                await updateTask(typeof editingTask.id === "string" ? parseInt(editingTask.id) : (editingTask.id as number), {
                    title: data.title,
                    description: data.description,
                    deadline: new Date(data.deadline).toISOString(),
                    attachments: data.attachments,
                });
            } else {
                await createTask({
                    title: data.title,
                    description: data.description,
                    deadline: new Date(data.deadline).toISOString(),
                    attachments: data.attachments,
                });
            }
            setIsFormOpen(false);
            setEditingTask(null);
            fetchTasks();
        } catch {
            alert("Gagal menyimpan tugas.");
        } finally {
            setSaving(false);
        }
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
                        className="py-2.5 px-5 bg-brand-500 hover:bg-brand-600 text-white text-theme-xs font-semibold rounded-xl shadow-theme-xs transition whitespace-nowrap shrink-0 cursor-pointer"
                    >
                        Buat Tugas Baru
                    </button>
                )}
            </div>

            {isFormOpen ? (
                <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-25 dark:bg-gray-dark p-6 shadow-theme-xs">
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
                    {saving && <p className="text-theme-xs text-brand-500 mt-2">Menyimpan...</p>}
                </div>
            ) : loading ? (
                <div className="space-y-2">
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="h-14 bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse" />
                    ))}
                </div>
            ) : (
                <TaskManagementTable
                    tasks={tasks as any}
                    onDelete={handleDelete as any}
                    onEdit={handleEditClick as any}
                />
            )}
        </div>
    );
}
