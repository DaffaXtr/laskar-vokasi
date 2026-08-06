"use client";
import React, { useState } from "react";
import Badge from "@/components/ui/badge/Badge";

interface SubmissionItem {
    id: string;
    nim: string;
    nama: string;
    kelompok: string;
    tugas: string;
    fileUrl: string;
    fileName: string;
    status: string;
    score?: number | null;
    feedback?: string;
}

interface ValidationTableProps {
    submissions: SubmissionItem[];
    onGradeSubmit: (id: string, status: string, score: number | undefined, feedback: string) => void;
    statusClasses: Record<string, string>;
}

export default function ValidationTable({
    submissions,
    onGradeSubmit,
    statusClasses,
}: ValidationTableProps) {
    const [selectedSub, setSelectedSub] = useState<SubmissionItem | null>(null);
    const [scoreInput, setScoreInput] = useState("");
    const [statusInput, setStatusInput] = useState("Approved");
    const [feedbackInput, setFeedbackInput] = useState("");
    const [isLocalLoading, setIsLocalLoading] = useState(false);
    const [submitStatus, setSubmitStatus] = useState<string | null>(null);

    const handleOpenModal = (sub: SubmissionItem) => {
        setSelectedSub(sub);
        setStatusInput(sub.status === "Pending" ? "Approved" : sub.status);
        setScoreInput(sub.score != null ? sub.score.toString() : "");
        setFeedbackInput(sub.feedback || "");
        setSubmitStatus(null);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedSub) return;
        setIsLocalLoading(true);
        setSubmitStatus("Menyimpan penilaian...");
        setTimeout(() => {
            onGradeSubmit(
                selectedSub.id,
                statusInput,
                scoreInput ? Number(scoreInput) : undefined,
                feedbackInput
            );
            setSubmitStatus("Penilaian berhasil disimpan!");
            setTimeout(() => {
                setSelectedSub(null);
                setIsLocalLoading(false);
                setSubmitStatus(null);
            }, 800);
        }, 600);
    };

    return (
        <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-25 dark:bg-white/3 shadow-theme-xs overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse table-auto">
                    <thead>
                        <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 text-theme-xs uppercase font-medium tracking-wider text-gray-400 dark:text-gray-500">
                            <th className="py-3.5 px-4 whitespace-nowrap">Mahasiswa</th>
                            <th className="py-3.5 px-4 whitespace-nowrap">Kelompok</th>
                            <th className="py-3.5 px-4 whitespace-nowrap">Tugas</th>
                            <th className="py-3.5 px-4 whitespace-nowrap">Lampiran</th>
                            <th className="py-3.5 px-4 whitespace-nowrap">Status</th>
                            <th className="py-3.5 px-4 text-center whitespace-nowrap">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-theme-xs text-gray-700 dark:text-gray-300">
                        {submissions.map((sub) => (
                            <tr key={sub.id} className="hover:bg-gray-50 dark:hover:bg-white/2 transition">
                                <td className="py-3.5 px-4 max-w-[160px]">
                                    <span className="font-medium text-gray-800 dark:text-white/90 block truncate" title={sub.nama}>
                                        {sub.nama}
                                    </span>
                                    <span className="font-mono text-gray-400 dark:text-gray-500 block mt-0.5 text-[11px]">
                                        {sub.nim}
                                    </span>
                                </td>
                                <td className="py-3.5 px-4 font-medium max-w-[130px] truncate" title={sub.kelompok}>
                                    {sub.kelompok}
                                </td>
                                <td className="py-3.5 px-4 max-w-[140px] truncate" title={sub.tugas}>
                                    {sub.tugas}
                                </td>
                                <td className="py-3.5 px-4 max-w-[180px] sm:max-w-[220px]">
                                    <a
                                        href={sub.fileUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        title={sub.fileName}
                                        className="text-brand-500 hover:text-brand-600 hover:underline font-medium truncate block"
                                    >
                                        {sub.fileName}
                                    </a>
                                </td>
                                <td className="py-3.5 px-4 whitespace-nowrap">
                                    <span
                                        className={`inline-block font-medium text-[11px] px-2.5 py-0.5 rounded-full border ${statusClasses[sub.status] ||
                                            "bg-gray-50 border-gray-200 text-gray-700 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400"
                                            }`}
                                    >
                                        {sub.status}
                                    </span>
                                </td>
                                <td className="py-3.5 px-4 text-center whitespace-nowrap">
                                    <button
                                        onClick={() => handleOpenModal(sub)}
                                        className="py-1.5 px-3 bg-brand-50 dark:bg-brand-500/10 border border-brand-100 dark:border-brand-500/20 hover:bg-brand-100 text-brand-600 dark:text-brand-400 rounded-lg text-[11px] font-medium transition"
                                    >
                                        {sub.status === "Pending" ? "Nilai & Validasi" : "Edit Nilai"}
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {submissions.length === 0 && (
                            <tr>
                                <td colSpan={6} className="py-8 text-center text-gray-400 dark:text-gray-500 font-medium">
                                    Tidak ada submisi dalam filter ini.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Grade Action Dialog / Modal */}
            {selectedSub && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-999 flex items-center justify-center p-4">
                    <div className="bg-gray-25 dark:bg-gray-dark border border-gray-200 dark:border-gray-800 max-w-md w-full rounded-2xl p-6 relative shadow-theme-xl space-y-5">
                        <button
                            onClick={() => setSelectedSub(null)}
                            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                            disabled={isLocalLoading}
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                        <div>
                            <h3 className="font-semibold text-theme-xl text-gray-800 dark:text-white/90">
                                Evaluasi Tugas Siber
                            </h3>
                            <p className="text-gray-400 dark:text-gray-500 text-theme-xs mt-1">
                                Untuk {selectedSub.nama}
                            </p>
                        </div>
                        <div className="border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl space-y-2 text-theme-xs">
                            <div>
                                <span className="text-gray-400 dark:text-gray-500 font-medium uppercase tracking-wider block text-[10px]">
                                    Tugas
                                </span>
                                <span className="text-gray-700 dark:text-gray-200 font-medium block">
                                    {selectedSub.tugas}
                                </span>
                            </div>
                            <div className="pt-1">
                                <span className="text-gray-400 dark:text-gray-500 font-medium uppercase tracking-wider block text-[10px]">
                                    Lampiran
                                </span>
                                <a
                                    href={selectedSub.fileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-brand-500 hover:underline font-medium inline-flex items-center gap-1 mt-0.5"
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                    </svg>
                                    {selectedSub.fileName}
                                </a>
                            </div>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-theme-xs font-medium text-gray-700 dark:text-gray-300 block">
                                        Status Validasi
                                    </label>
                                    <select
                                        value={statusInput}
                                        onChange={(e) => setStatusInput(e.target.value)}
                                        disabled={isLocalLoading}
                                        className="h-10 w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-25 dark:bg-gray-900 px-3 text-theme-xs text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
                                    >
                                        <option value="Approved">Approved (Lulus)</option>
                                        <option value="Rejected">Rejected (Gagal)</option>
                                        <option value="Revisi">Revisi (Perbaikan)</option>
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-theme-xs font-medium text-gray-700 dark:text-gray-300 block">
                                        Nilai (0–100)
                                    </label>
                                    <input
                                        type="number"
                                        max={100}
                                        min={0}
                                        step={0.01}
                                        placeholder="cth: 85.50"
                                        value={scoreInput}
                                        onChange={(e) => setScoreInput(e.target.value)}
                                        disabled={isLocalLoading}
                                        className="w-full h-10 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-25 dark:bg-gray-900 px-3 text-theme-xs text-gray-700 dark:text-gray-200 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-500"
                                    />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-theme-xs font-medium text-gray-700 dark:text-gray-300 block">
                                    Catatan / Feedback
                                </label>
                                <textarea
                                    rows={3}
                                    placeholder="Masukan feedback atau keterangan perbaikan jika butuh revisi..."
                                    value={feedbackInput}
                                    onChange={(e) => setFeedbackInput(e.target.value)}
                                    disabled={isLocalLoading}
                                    className="w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-25 dark:bg-gray-900 p-3 text-theme-xs text-gray-700 dark:text-gray-200 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-500"
                                />
                            </div>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => setSelectedSub(null)}
                                    disabled={isLocalLoading}
                                    className="flex-1 py-2.5 px-4 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 text-theme-xs font-medium rounded-xl transition"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={isLocalLoading}
                                    className="flex-1 py-2.5 px-4 bg-brand-500 hover:bg-brand-600 text-white text-theme-xs font-medium rounded-xl transition"
                                >
                                    Simpan Penilaian
                                </button>
                            </div>
                        </form>
                        {submitStatus && (
                            <div className="text-theme-xs text-brand-500 dark:text-brand-400 bg-brand-50 dark:bg-brand-500/10 border border-brand-100 dark:border-brand-500/20 p-3 rounded-lg font-medium">
                                {submitStatus}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
