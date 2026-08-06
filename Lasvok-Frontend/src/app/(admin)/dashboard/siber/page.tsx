"use client";

import React, { useState, useEffect, useCallback } from "react";
import ValidationTable from "@/components/dashboard/siber/ValidationTable";
import { getSubmissions, gradeSubmission, getTasks, getGroupsList } from "@/lib/api/services";
import type { Submission, Task } from "@/lib/api/types";

const STATUS_CLASS: Record<string, string> = {
    Approved: "bg-success-50 border-success-200 text-success-700 dark:bg-success-500/10 dark:border-success-500/30 dark:text-success-400",
    Pending: "bg-warning-50 border-warning-200 text-warning-700 dark:bg-warning-500/10 dark:border-warning-500/30 dark:text-warning-400",
    Rejected: "bg-error-50 border-error-200 text-error-700 dark:bg-error-500/10 dark:border-error-500/30 dark:text-error-400",
    Revisi: "bg-warning-50 border-warning-200 text-warning-700 dark:bg-warning-500/10 dark:border-warning-500/30 dark:text-warning-400",
};

export default function SiberDashboardPage() {
    const [filter, setFilter] = useState("Pending");
    const [submissions, setSubmissions] = useState<Submission[]>([]);
    const [taskList, setTaskList] = useState<Task[]>([]);
    const [groupList, setGroupList] = useState<any[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);

    // Advanced search & filter states
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedGroup, setSelectedGroup] = useState("All");
    const [selectedTask, setSelectedTask] = useState("All");

    // Fetch master list of tasks and groups for filter options
    useEffect(() => {
        const fetchMasterData = async () => {
            try {
                const tasks = await getTasks();
                setTaskList(tasks || []);
            } catch (err) {
                console.error("Failed to fetch task list", err);
            }
            try {
                const groups = await getGroupsList();
                setGroupList(groups || []);
            } catch (err) {
                console.error("Failed to fetch group list", err);
            }
        };
        fetchMasterData();
    }, []);

    const fetchSubmissions = useCallback(async () => {
        setLoading(true);
        try {
            const foundTask = selectedTask !== "All" ? taskList.find((t) => t.title === selectedTask) : undefined;
            const taskIdParam = foundTask ? Number(foundTask.id) : undefined;

            const foundGroup = selectedGroup !== "All" ? groupList.find((g) => g.name === selectedGroup) : undefined;
            const groupIdParam = foundGroup ? Number(foundGroup.id) : undefined;

            const res = await getSubmissions({
                page,
                limit: 10,
                status: filter !== "All" ? filter : undefined,
                task_id: taskIdParam,
                group_id: groupIdParam,
            });
            setSubmissions(res.data || []);
            setTotal(res.total ?? (res.data ? res.data.length : 0));
        } catch (err) {
            console.error("Failed to fetch submissions", err);
        } finally {
            setLoading(false);
        }
    }, [filter, page, selectedTask, taskList, selectedGroup, groupList]);

    useEffect(() => {
        fetchSubmissions();
    }, [fetchSubmissions]);

    // Reset filters when status tab switches to prevent out-of-bounds selections
    useEffect(() => {
        setSearchQuery("");
        setSelectedGroup("All");
        setSelectedTask("All");
        setPage(1);
    }, [filter]);

    // Extract all unique groups combining master group list from API and submissions
    const uniqueGroups = React.useMemo(() => {
        const fromApi = groupList.map((g: any) => g.name).filter(Boolean);
        const fromSubmissions = submissions.map((sub: any) => sub.user?.group?.name).filter(Boolean);
        return Array.from(new Set([...fromApi, ...fromSubmissions])).sort();
    }, [groupList, submissions]);

    // Extract all tasks combining master task list from API and submissions
    const uniqueTasks = React.useMemo(() => {
        const fromApi = taskList.map((t) => t.title).filter(Boolean);
        const fromSubmissions = submissions.map((sub: any) => sub.task?.title).filter(Boolean);
        return Array.from(new Set([...fromApi, ...fromSubmissions])).sort();
    }, [taskList, submissions]);

    const filteredSubmissions = React.useMemo(() => {
        const selectedTaskId = selectedTask !== "All" ? taskList.find((t) => t.title === selectedTask)?.id : undefined;
        const selectedGroupId = selectedGroup !== "All" ? groupList.find((g) => g.name === selectedGroup)?.id : undefined;

        return submissions.filter((sub: any) => {
            const name = sub.user?.name?.toLowerCase() ?? "";
            const nim = sub.user?.nim?.toLowerCase() ?? "";
            const query = searchQuery.toLowerCase();
            const matchesSearch = name.includes(query) || nim.includes(query);

            const groupName = sub.user?.group?.name ?? "";
            const matchesGroup =
                selectedGroup === "All" ||
                groupName.trim().toLowerCase() === selectedGroup.trim().toLowerCase() ||
                (selectedGroupId !== undefined &&
                    (Number(sub.user?.group_id) === Number(selectedGroupId) || Number(sub.user?.group?.id) === Number(selectedGroupId)));

            const taskTitle = sub.task?.title ?? "";
            const matchesTask =
                selectedTask === "All" ||
                taskTitle.trim().toLowerCase() === selectedTask.trim().toLowerCase() ||
                (selectedTaskId !== undefined &&
                    (Number(sub.task_id) === Number(selectedTaskId) || Number(sub.task?.id) === Number(selectedTaskId)));

            return matchesSearch && matchesGroup && matchesTask;
        });
    }, [submissions, searchQuery, selectedGroup, selectedTask, taskList, groupList]);

    const handleGradeSubmit = async (
        id: string,
        status: string,
        score: number | undefined,
        feedback: string
    ) => {
        try {
            await gradeSubmission(parseInt(id), { status, grade: score, feedback: feedback || undefined });
            // Optimistic update
            setSubmissions((prev) =>
                prev.map((sub) =>
                    String(sub.id) === id
                        ? { ...sub, status: status as any, score, feedback: feedback || undefined }
                        : sub
                )
            );
        } catch {
            alert("Gagal menyimpan penilaian.");
        }
    };

    // Helper to extract clean original file name from S3 pre-signed URL
    const getCleanFileName = (url: string) => {
        if (!url) return "file";
        const base = url.split("/").pop()?.split("?")[0] ?? "file";
        // Strip user_<id>_<timestamp>_ prefix if present
        const match = base.match(/^user_\d+_\d+_(.+)$/);
        return match ? decodeURIComponent(match[1]) : decodeURIComponent(base);
    };

    // Map Submission from API to the shape ValidationTable expects
    const tableSubmissions = filteredSubmissions.map((sub: any) => ({
        id: String(sub.id),
        nim: sub.user?.nim ?? "-",
        nama: sub.user?.name ?? "-",
        kelompok: sub.user?.group?.name ?? "-",
        tugas: sub.task?.title ?? `Tugas #${sub.task_id}`,
        fileUrl: sub.file_url,
        fileName: getCleanFileName(sub.file_url),
        status: sub.status,
        score: sub.grade,
        feedback: sub.feedback,
    }));

    return (
        <div className="space-y-6">
            <div className="greek-banner p-6">
                <div className="pl-2">
                    <h1 className="font-cinzel text-title-sm font-bold tracking-wide text-gray-900 dark:text-white/95">VERIFIKASI & PENILAIAN SIBER</h1>
                    <p className="text-gray-500 dark:text-gray-400 text-theme-sm mt-2">Periksa berkas tugas mahasiswa baru dan berikan skor evaluasi.</p>
                </div>
            </div>

            {/* Filter controls panel */}
            <div className="flex flex-col gap-4 bg-gray-25 dark:bg-white/3 border-2 border-spartan-gold/25 dark:border-spartan-gold/15 p-4 rounded-2xl shadow-theme-xs">
                {/* Status Tabs */}
                <div className="flex items-center gap-1 overflow-x-auto bg-gray-100 dark:bg-gray-800 p-1 rounded-xl w-full sm:w-fit max-w-full [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
                    {["Pending", "Approved", "Rejected", "Revisi", "All"].map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`py-1.5 px-3 rounded-lg font-spartan text-[10px] font-bold uppercase tracking-wider transition shrink-0 ${
                                filter === f
                                    ? "bg-brand-500 text-white shadow-theme-xs"
                                    : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                            }`}
                        >
                            {f === "All" ? "Semua Status" : f}
                        </button>
                    ))}
                </div>

                {/* Search & Filter Dropdowns Container */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 w-full">
                    {/* Search Input */}
                    <div className="relative w-full">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400 dark:text-gray-500">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </span>
                        <input
                            type="text"
                            placeholder="Cari Nama / NIM..."
                            value={searchQuery}
                            onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
                            className="bg-transparent pl-9 pr-4 py-2 w-full text-theme-xs text-gray-850 dark:text-white/80 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-500 focus:border-brand-500 placeholder-gray-400 dark:placeholder-gray-500"
                        />
                    </div>

                    {/* Filter Kelompok */}
                    <div className="relative w-full">
                        <select
                            value={selectedGroup}
                            onChange={(e) => { setSelectedGroup(e.target.value); setPage(1); }}
                            className="w-full bg-transparent pl-3 pr-8 py-2 text-theme-xs text-gray-805 dark:text-white/80 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-500 focus:border-brand-500 appearance-none cursor-pointer truncate"
                        >
                            <option value="All" className="dark:bg-gray-900">Semua Kelompok</option>
                            {uniqueGroups.map((group) => (
                                <option key={group} value={group} className="dark:bg-gray-900">
                                    {group}
                                </option>
                            ))}
                        </select>
                        <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-gray-400 dark:text-gray-500">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                        </span>
                    </div>

                    {/* Filter Tugas */}
                    <div className="relative w-full sm:col-span-2 lg:col-span-1">
                        <select
                            value={selectedTask}
                            onChange={(e) => { setSelectedTask(e.target.value); setPage(1); }}
                            className="w-full bg-transparent pl-3 pr-8 py-2 text-theme-xs text-gray-855 dark:text-white/80 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-500 focus:border-brand-500 appearance-none cursor-pointer truncate"
                        >
                            <option value="All" className="dark:bg-gray-900">Semua Tugas</option>
                            {uniqueTasks.map((task) => (
                                <option key={task} value={task} className="dark:bg-gray-900">
                                    {task}
                                </option>
                            ))}
                        </select>
                        <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-gray-400 dark:text-gray-500">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                        </span>
                    </div>
                </div>
            </div>
            {/* Total count info */}
            <p className="text-theme-xs text-gray-500 dark:text-gray-400">{total} pengumpulan ditemukan</p>

            {/* Table */}
            {loading ? (
                <div className="space-y-2">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="h-12 bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse" />
                    ))}
                </div>
            ) : (
                <ValidationTable
                    submissions={tableSubmissions}
                    onGradeSubmit={handleGradeSubmit}
                    statusClasses={STATUS_CLASS}
                />
            )}

            {/* Pagination Controls */}
            {total > 10 && (
                <div className="flex justify-end gap-2 pt-2">
                    <button
                        disabled={page <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className="px-3 py-1.5 text-theme-xs font-medium border border-gray-200 dark:border-gray-700 rounded-lg disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                    >
                        Sebelumnya
                    </button>
                    <span className="px-3 py-1.5 text-theme-xs text-gray-500 dark:text-gray-400">
                        Hal {page} / {Math.ceil(total / 10)}
                    </span>
                    <button
                        disabled={page >= Math.ceil(total / 10)}
                        onClick={() => setPage((p) => p + 1)}
                        className="px-3 py-1.5 text-theme-xs font-medium border border-gray-200 dark:border-gray-700 rounded-lg disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                    >
                        Berikutnya
                    </button>
                </div>
            )}
        </div>
    );
}
