"use client";

import React, { useState } from "react";
import ValidationTable from "@/components/dashboard/siber/ValidationTable";

interface SubmissionItem {
    id: string;
    nim: string;
    nama: string;
    kelompok: string;
    tugas: string;
    fileUrl: string;
    fileName: string;
    status: string;
    score?: number;
    feedback?: string;
}

const STATUS_CLASS: Record<string, string> = {
    Approved: "bg-success-50 border-success-200 text-success-700 dark:bg-success-500/10 dark:border-success-500/30 dark:text-success-400",
    Pending: "bg-warning-50 border-warning-200 text-warning-700 dark:bg-warning-500/10 dark:border-warning-500/30 dark:text-warning-400",
    Rejected: "bg-error-50 border-error-200 text-error-700 dark:bg-error-500/10 dark:border-error-500/30 dark:text-error-400",
    Revisi: "bg-warning-50 border-warning-200 text-warning-700 dark:bg-warning-500/10 dark:border-warning-500/30 dark:text-warning-400",
};

export default function SiberDashboardPage() {
    const [filter, setFilter] = useState("Pending");

    const [submissions, setSubmissions] = useState<SubmissionItem[]>([
        { id: "sub-101", nim: "23/412345/SV/10203", nama: "Daffa Xandro", kelompok: "Kelompok 5", tugas: "Esai Gagasan Kreatif Laskar Vokasi", fileUrl: "https://simo-s3-bucket.s3.amazonaws.com/submissions/esai_daffa.pdf", fileName: "esai_daffa.pdf", status: "Pending" },
        { id: "sub-102", nim: "23/419875/SV/10999", nama: "Stevano Christian", kelompok: "Kelompok 5", tugas: "Esai Gagasan Kreatif Laskar Vokasi", fileUrl: "https://simo-s3-bucket.s3.amazonaws.com/submissions/esai_stevano.pdf", fileName: "esai_stevano.pdf", status: "Pending" },
        { id: "sub-103", nim: "23/415555/SV/10888", nama: "Rina Indah", kelompok: "Kelompok 2", tugas: "Video Profil Diri Mahasiswa Baru", fileUrl: "https://simo-s3-bucket.s3.amazonaws.com/submissions/video_rina.mp4", fileName: "video_rina.mp4", status: "Approved", score: 85, feedback: "Video sangat kreatif!" },
        { id: "sub-104", nim: "23/417777/SV/10777", nama: "Fajar Pratama", kelompok: "Kelompok 1", tugas: "Esai Gagasan Kreatif Laskar Vokasi", fileUrl: "https://simo-s3-bucket.s3.amazonaws.com/submissions/esai_fajar.pdf", fileName: "esai_fajar.pdf", status: "Revisi", feedback: "Esai terlalu pendek, minimal 500 kata." },
    ]);

    const filteredSubmissions = submissions.filter((sub) => filter === "All" ? true : sub.status === filter);

    const handleGradeSubmit = (id: string, status: string, score: number | undefined, feedback: string) => {
        setSubmissions((prev) =>
            prev.map((sub) =>
                sub.id === id
                    ? { ...sub, status, score, feedback: feedback || undefined }
                    : sub
            )
        );
    };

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
            <ValidationTable
                submissions={filteredSubmissions}
                onGradeSubmit={handleGradeSubmit}
                statusClasses={STATUS_CLASS}
            />
        </div>
    );
}
