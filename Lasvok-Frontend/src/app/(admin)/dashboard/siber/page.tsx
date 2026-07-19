"use client";

import React, { useState, useEffect, useCallback } from "react";
import ValidationTable from "@/components/dashboard/siber/ValidationTable";
import { getSubmissions, gradeSubmission } from "@/lib/api/services";
import type { Submission } from "@/lib/api/types";

const STATUS_CLASS: Record<string, string> = {
    Approved: "bg-success-50 border-success-200 text-success-700 dark:bg-success-500/10 dark:border-success-500/30 dark:text-success-400",
    Pending: "bg-warning-50 border-warning-200 text-warning-700 dark:bg-warning-500/10 dark:border-warning-500/30 dark:text-warning-400",
    Rejected: "bg-error-50 border-error-200 text-error-700 dark:bg-error-500/10 dark:border-error-500/30 dark:text-error-400",
    Revisi: "bg-warning-50 border-warning-200 text-warning-700 dark:bg-warning-500/10 dark:border-warning-500/30 dark:text-warning-400",
};

export default function SiberDashboardPage() {
    const [filter, setFilter] = useState("Pending");
    const [submissions, setSubmissions] = useState<Submission[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchSubmissions = useCallback(async () => {
        setLoading(true);
        try {
            const res = await getSubmissions(filter !== "All" ? { status: filter } as any : undefined);
            setSubmissions(res.data);
        } catch (err) {
            console.error("Failed to fetch submissions", err);
        } finally {
            setLoading(false);
        }
    }, [filter]);

    useEffect(() => {
        fetchSubmissions();
    }, [fetchSubmissions]);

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
    const tableSubmissions = submissions.map((sub: any) => ({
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
            <div className="border-b border-gray-200 dark:border-gray-800 pb-4">
                <h1 className="text-title-sm font-semibold text-gray-800 dark:text-white/90">Verifikasi & Penilaian Siber</h1>
                <p className="text-gray-500 dark:text-gray-400 text-theme-sm mt-1">Periksa berkas tugas mahasiswa baru dan berikan skor evaluasi.</p>
            </div>

            {/* Filter tabs */}
            <div className="flex items-center gap-2 overflow-x-auto bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-1 rounded-xl w-fit">
                {["Pending", "Approved", "Rejected", "Revisi", "All"].map((f) => (
                    <button key={f} onClick={() => setFilter(f)} className={`py-2 px-4 rounded-lg text-theme-xs font-medium transition shrink-0 ${filter === f ? "bg-brand-500 text-white shadow-theme-xs" : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"}`}>
                        {f === "All" ? "Semua" : f}
                    </button>
                ))}
            </div>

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
        </div>
    );
}
