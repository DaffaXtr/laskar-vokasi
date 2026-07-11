"use client";

import React, { useState } from "react";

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

export default function SiberDashboardPage() {
  const [filter, setFilter] = useState("Pending");
  const [selectedSub, setSelectedSub] = useState<SubmissionItem | null>(null);
  const [scoreInput, setScoreInput] = useState("");
  const [statusInput, setStatusInput] = useState("Approved");
  const [feedbackInput, setFeedbackInput] = useState("");
  const [submitStatus, setSubmitStatus] = useState<string | null>(null);

  const [submissions, setSubmissions] = useState<SubmissionItem[]>([
    {
      id: "sub-101",
      nim: "23/412345/SV/10203",
      nama: "Daffa Xandro",
      kelompok: "Kelompok 5",
      tugas: "Esai Gagasan Kreatif Laskar Vokasi",
      fileUrl: "https://simo-s3-bucket.s3.amazonaws.com/submissions/esai_daffa.pdf",
      fileName: "esai_daffa.pdf",
      status: "Pending"
    },
    {
      id: "sub-102",
      nim: "23/419875/SV/10999",
      nama: "Stevano Christian",
      kelompok: "Kelompok 5",
      tugas: "Esai Gagasan Kreatif Laskar Vokasi",
      fileUrl: "https://simo-s3-bucket.s3.amazonaws.com/submissions/esai_stevano.pdf",
      fileName: "esai_stevano.pdf",
      status: "Pending"
    },
    {
      id: "sub-103",
      nim: "23/415555/SV/10888",
      nama: "Rina Indah",
      kelompok: "Kelompok 2",
      tugas: "Video Profil Diri Mahasiswa Baru",
      fileUrl: "https://simo-s3-bucket.s3.amazonaws.com/submissions/video_rina.mp4",
      fileName: "video_rina.mp4",
      status: "Approved",
      score: 85,
      feedback: "Video sangat kreatif! Jargon terdengar lantang."
    },
    {
      id: "sub-104",
      nim: "23/417777/SV/10777",
      nama: "Fajar Pratama",
      kelompok: "Kelompok 1",
      tugas: "Esai Gagasan Kreatif Laskar Vokasi",
      fileUrl: "https://simo-s3-bucket.s3.amazonaws.com/submissions/esai_fajar.pdf",
      fileName: "esai_fajar.pdf",
      status: "Revisi",
      feedback: "Esai terlalu pendek, buat minimal 500 kata sesuai panduan."
    }
  ]);

  const filteredSubmissions = submissions.filter((sub) => {
    if (filter === "All") return true;
    return sub.status === filter;
  });

  const handleGradeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSub) return;

    setSubmitStatus("Menyimpan penilaian Anda di server...");
    setTimeout(() => {
      setSubmissions((prev) =>
        prev.map((sub) =>
          sub.id === selectedSub.id
            ? {
              ...sub,
              status: statusInput,
              score: scoreInput ? Number(scoreInput) : undefined,
              feedback: feedbackInput || undefined
            }
            : sub
        )
      );
      setSubmitStatus("Penilaian berhasil disimpan!");
      setTimeout(() => {
        setSelectedSub(null);
        setScoreInput("");
        setFeedbackInput("");
        setSubmitStatus(null);
      }, 1000);
    }, 1500);
  };

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Page Title Header */}
      <div className="border-b border-white/5 pb-4">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-brand-gold">Verifikasi & Penilaian Siber</h1>
        <p className="text-neutral-400 text-sm mt-1">Lakukan pemeriksaan berkas tugas mahasiswa baru yang diunggah serta berikan skor evaluasi kelulusan.</p>
      </div>

      {/* Filter widgets */}
      <div className="flex items-center gap-2 overflow-x-auto bg-neutral-900/35 border border-white/5 p-1 rounded-xl w-fit">
        {["Pending", "Approved", "Rejected", "Revisi", "All"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`py-2 px-4 rounded-lg text-xs font-bold transition shrink-0 ${filter === f ? "bg-brand-gold text-black" : "text-neutral-400 hover:text-white"
              }`}
          >
            {f === "All" ? "Semua Submisi" : f}
          </button>
        ))}
      </div>

      {/* Submission queue table */}
      <div className="border border-white/5 bg-neutral-900/20 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-neutral-900/50 text-[10px] uppercase font-bold tracking-wider text-neutral-400">
                <th className="py-3.5 px-6">Mahasiswa</th>
                <th className="py-3.5 px-6">Kelompok</th>
                <th className="py-3.5 px-6">Tugas Ospek</th>
                <th className="py-3.5 px-6 font-mono">Lampiran</th>
                <th className="py-3.5 px-6">Status</th>
                <th className="py-3.5 px-6 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs text-neutral-300">
              {filteredSubmissions.map((sub) => (
                <tr key={sub.id} className="hover:bg-neutral-900/20 transition">
                  <td className="py-4 px-6">
                    <span className="font-semibold text-white block">{sub.nama}</span>
                    <span className="text-[10px] font-mono text-neutral-400 block mt-0.5">{sub.nim}</span>
                  </td>
                  <td className="py-4 px-6 text-neutral-300 font-semibold">{sub.kelompok}</td>
                  <td className="py-4 px-6 text-neutral-300 truncate max-w-xs">{sub.tugas}</td>
                  <td className="py-4 px-6">
                    <a
                      href={sub.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand-orange hover:underline font-bold"
                    >
                      {sub.fileName}
                    </a>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`inline-block font-extrabold text-[10px] px-2.5 py-0.5 rounded-full border ${sub.status === "Approved" ? "bg-green-500/10 border-green-500/30 text-green-400" :
                        sub.status === "Rejected" ? "bg-red-500/10 border-red-500/30 text-red-400" :
                          sub.status === "Revisi" ? "bg-orange-500/10 border-orange-500/20 text-orange-400" :
                            "bg-yellow-500/10 border-yellow-500/20 text-yellow-400"
                      }`}>
                      {sub.status}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-center">
                    <button
                      onClick={() => {
                        setSelectedSub(sub);
                        setStatusInput(sub.status === "Pending" ? "Approved" : sub.status);
                        setScoreInput(sub.score ? sub.score.toString() : "");
                        setFeedbackInput(sub.feedback || "");
                      }}
                      className="py-1 px-3 bg-white/5 border border-white/10 hover:bg-neutral-800 text-neutral-200 hover:text-white rounded-lg text-xs font-bold transition"
                    >
                      {sub.status === "Pending" ? "Nilai & Validasi" : "Detail Nilai"}
                    </button>
                  </td>
                </tr>
              ))}
              {filteredSubmissions.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-neutral-500 font-medium bg-neutral-950/20">
                    Tidak ada antrean pengumpulan berkas dalam filter ini.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Grade Submission slide-over / Modal */}
      {selectedSub && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-brand-sand/15 max-w-md w-full rounded-2xl p-6 relative animate-zoom-in space-y-6">
            <button
              onClick={() => {
                setSelectedSub(null);
                setSubmitStatus(null);
              }}
              className="absolute top-4 right-4 text-neutral-400 hover:text-white"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div>
              <h3 className="font-extrabold text-lg text-white">Evaluasi Tugas Siber</h3>
              <p className="text-neutral-400 text-xs mt-1">Periksa berkas penyelesaian untuk {selectedSub.nama}</p>
            </div>

            <div className="border border-white/5 bg-neutral-950/40 p-4 rounded-xl space-y-2 text-xs">
              <div>
                <span className="text-neutral-500 font-bold uppercase tracking-wider block text-[9px]">Tugas</span>
                <span className="text-neutral-300 font-semibold block">{selectedSub.tugas}</span>
              </div>
              <div className="pt-2">
                <span className="text-neutral-500 font-bold uppercase tracking-wider block text-[9px]">Unduh Lampiran Pengguna</span>
                <a
                  href={selectedSub.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-orange hover:underline font-bold inline-flex items-center gap-1 mt-0.5"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  {selectedSub.fileName}
                </a>
              </div>
            </div>

            <form onSubmit={handleGradeSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-neutral-400 block">Status Validasi</label>
                  <select
                    value={statusInput}
                    onChange={(e) => setStatusInput(e.target.value)}
                    className="h-10 w-full rounded-lg border border-brand-sand/10 bg-neutral-950/40 px-3 text-xs text-neutral-300 focus:outline-none"
                  >
                    <option value="Approved">Approved (Lulus)</option>
                    <option value="Rejected">Rejected (Gagal)</option>
                    <option value="Revisi">Revisi (Butuh Perbaikan)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-neutral-400 block">Nilai Angka (0-100)</label>
                  <input
                    type="number"
                    max={100}
                    min={0}
                    placeholder="cth: 85"
                    value={scoreInput}
                    onChange={(e) => setScoreInput(e.target.value)}
                    className="w-full h-10 rounded-lg border border-brand-sand/10 bg-neutral-950/40 px-3 text-xs text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-brand-gold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-neutral-400 block">Catatan / Umpan Balik (Feedback)</label>
                <textarea
                  rows={3}
                  placeholder="Berikan masukan koreksi jika butuh revisi..."
                  value={feedbackInput}
                  onChange={(e) => setFeedbackInput(e.target.value)}
                  className="w-full rounded-lg border border-brand-sand/10 bg-neutral-950/40 p-3 text-xs text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-brand-gold"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSub(null);
                    setSubmitStatus(null);
                  }}
                  className="flex-1 py-2.5 px-4 bg-white/5 border border-white/10 hover:bg-white/10 text-neutral-300 hover:text-white text-xs font-bold rounded-lg transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-4 bg-brand-gold hover:bg-brand-gold/90 text-black text-xs font-bold rounded-lg transition"
                >
                  Simpan Penilaian
                </button>
              </div>
            </form>

            {submitStatus && (
              <div className="text-[11px] text-brand-orange leading-relaxed bg-brand-orange/5 border border-brand-orange/10 p-3 rounded-lg font-medium">
                {submitStatus}
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
