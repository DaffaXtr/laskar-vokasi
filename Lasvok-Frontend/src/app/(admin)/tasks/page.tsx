"use client";

import { useTaskStore } from "@/store/taskStore";
import { useEffect } from "react";
import React from "react";
import TaskListTable from "@/components/tables/TaskListTable";

export default function TasksPage() {
    const { tasks, fetchTasks, submissions, isLoading } = useTaskStore();

    useEffect(() => {
        fetchTasks().catch(() => { });
    }, [fetchTasks]);

    return (
        <div className="space-y-6">
            <div className="border-b border-gray-200 dark:border-gray-800 pb-4">
                <h1 className="text-title-sm font-bold text-gray-800 dark:text-white/90 font-cinzel tracking-wide">
                    Daftar Penugasan Ospek
                </h1>
                <p className="text-gray-500 dark:text-gray-400 text-theme-sm mt-1">
                    Selesaikan semua penugasan dari panitia untuk kelulusan ospek Laskar Vokasi.
                </p>
            </div>

            {isLoading ? (
                <div className="text-brand-500 text-theme-sm animate-pulse py-6">Memuat penugasan...</div>
            ) : (
                <TaskListTable tasks={tasks} submissions={submissions} />
            )}
        </div>
    );
}
