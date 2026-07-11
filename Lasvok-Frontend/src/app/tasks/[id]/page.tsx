"use client";

import { useTaskStore } from "@/store/taskStore";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store/authStore";
import { SidebarProvider, useSidebar } from "@/context/SidebarContext";
import AppSidebar from "@/components/layout/AppSidebar";
import AppHeader from "@/components/layout/AppHeader";
import Backdrop from "@/components/layout/Backdrop";

function TaskDetailContent() {
  const { id } = useParams() as { id: string };
  const { isExpanded, isHovered, isMobileOpen } = useSidebar();
  const { activeTask, fetchTaskDetail, submitTask, submissions, isLoading, error } = useTaskStore();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);

  const mainContentMargin = isMobileOpen
    ? "ml-0"
    : isExpanded || isHovered
      ? "lg:ml-[290px]"
      : "lg:ml-[80px]";

  useEffect(() => {
    if (id) {
      fetchTaskDetail(id).catch(() => { });
    }
  }, [id, fetchTaskDetail]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !id) return;

    setUploadStatus("Mengunggah berkas langsung ke S3 Object Storage...");
    try {
      await submitTask(id, selectedFile.name, selectedFile);
      setUploadStatus("Tugas berhasil terunggah dan terdaftar di server!");
      setSelectedFile(null);
    } catch (err: any) {
      setUploadStatus(`Gagal mengunggah: ${err.message || "Terdapat kesalahan koneksi."}`);
    }
  };

  if (isLoading && !activeTask) {
    return (
      <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center">
        <div className="text-brand-orange animate-pulse font-medium">Memuat rincian tugas...</div>
      </div>
    );
  }

  if (!activeTask) {
    return (
      <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full border border-red-500/20 bg-red-500/5 p-6 rounded-xl text-center space-y-4">
          <p className="text-red-400 font-bold">Rincian tugas tidak ditemukan.</p>
          <Link href="/tasks" className="inline-block py-2 px-6 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-lg text-xs transition">
            Kembali ke Daftar Tugas
          </Link>
        </div>
      </div>
    );
  }

  // Cek apakah sudah ada pengumpulan untuk tugas ini
  const submission = submissions[activeTask.id];

  return (
    <div className="min-h-screen bg-neutral-950 text-white font-sans flex">
      <AppSidebar />
      <Backdrop />
      <div className={`flex-1 transition-all duration-300 ease-in-out ${mainContentMargin} flex flex-col min-w-0`}>
        <AppHeader />

        <main className="p-6 md:p-8 flex-1 max-w-5xl w-full mx-auto space-y-6">
          {/* Header Action bar */}
          <div className="flex items-center justify-between border-b border-white/5 pb-4">
            <Link href="/tasks" className="text-xs font-semibold text-neutral-400 hover:text-brand-gold transition flex items-center gap-1.5">
              <span>←</span> Kembali ke Daftar Tugas
            </Link>
            <span className="text-[10px] uppercase font-bold px-3 py-1 rounded-full border border-brand-orange/30 text-brand-orange bg-brand-orange/5">
              Detail Penugasan
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

            {/* Left side detail info (2 cols) */}
            <div className="lg:col-span-2 space-y-6">

              {/* Task general info */}
              <div className="border border-brand-sand/15 bg-neutral-900/30 p-6 rounded-xl space-y-4">
                <h1 className="text-xl md:text-2xl font-black text-white">{activeTask.title}</h1>

                <div className="flex items-center gap-4 text-xs text-neutral-400">
                  <div>
                    <span className="font-semibold block text-neutral-500 uppercase text-[9px] tracking-wider">Tenggat Waktu</span>
                    <span className="text-brand-orange font-bold mt-0.5 block">
                      {new Date(activeTask.deadline).toLocaleString("id-ID", {
                        dateStyle: "medium",
                        timeStyle: "short"
                      })}
                    </span>
                  </div>
                  <div className="h-6 w-px bg-white/10" />
                  <div>
                    <span className="font-semibold block text-neutral-500 uppercase text-[9px] tracking-wider">Tipe Pengumpulan</span>
                    <span className="text-neutral-300 font-medium mt-0.5 block">PDF / ZIP / Gambar</span>
                  </div>
                </div>

                <div className="border-t border-white/5 pt-4">
                  <span className="font-semibold block text-neutral-500 uppercase text-[9px] tracking-wider mb-2">Instruksi Tugas</span>
                  <div className="text-sm text-neutral-300 leading-relaxed whitespace-pre-wrap font-sans">
                    {activeTask.description}
                  </div>
                </div>
              </div>

              {/* Task attachments */}
              {activeTask.attachments && activeTask.attachments.length > 0 && (
                <div className="border border-brand-sand/15 bg-neutral-900/30 p-6 rounded-xl space-y-3">
                  <h3 className="font-bold text-sm text-white">Unduhan Lampiran Tugas</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeTask.attachments.map((file) => (
                      <a
                        key={file.id}
                        href={file.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 p-3 border border-white/5 bg-neutral-900/50 hover:border-brand-gold/30 hover:bg-neutral-900 rounded-lg transition"
                      >
                        <div className="h-8 w-8 bg-neutral-800 rounded flex items-center justify-center shrink-0">
                          <svg className="w-4 h-4 text-brand-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="block text-xs font-semibold text-neutral-200 truncate">{file.file_name}</span>
                          <span className="block text-[10px] text-neutral-500 font-medium">Klik untuk Mengunduh</span>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right side upload container (1 col) */}
            <div className="space-y-6">

              {/* Existing submission display */}
              {submission ? (
                <div className="border border-brand-sand/15 bg-neutral-900/40 p-6 rounded-xl space-y-4">
                  <h3 className="font-bold text-sm text-white">Status Pengumpulan</h3>
                  <div className="p-4 border border-brand-gold/10 bg-brand-gold/5 rounded-lg space-y-3">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-neutral-400 block">Status validasi</span>
                      <span className={`inline-block mt-1 text-xs font-extrabold px-3 py-0.5 rounded-full border ${submission.status === "Approved" ? "bg-green-500/10 border-green-500/30 text-green-400" :
                          submission.status === "Rejected" ? "bg-red-500/10 border-red-500/30 text-red-400" :
                            submission.status === "Revisi" ? "bg-orange-500/10 border-orange-500/30 text-orange-400" :
                              "bg-yellow-500/10 border-yellow-500/30 text-yellow-400"
                        }`}>
                        {submission.status}
                      </span>
                    </div>

                    {submission.score !== undefined && submission.score !== null && (
                      <div>
                        <span className="text-[10px] uppercase font-bold text-neutral-400 block">Nilai tugas</span>
                        <span className="text-xl font-black text-brand-gold mt-0.5 block">{submission.score} / 100</span>
                      </div>
                    )}

                    <div>
                      <span className="text-[10px] uppercase font-bold text-neutral-400 block">File dikirim</span>
                      <a
                        href={submission.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-bold text-brand-orange hover:underline block truncate mt-0.5"
                      >
                        {submission.file_name}
                      </a>
                    </div>

                    {submission.feedback && (
                      <div className="pt-2 border-t border-white/5">
                        <span className="text-[10px] uppercase font-bold text-neutral-400 block">Catatan Korektor</span>
                        <p className="text-xs text-neutral-300 italic mt-1 leading-relaxed">"{submission.feedback}"</p>
                      </div>
                    )}
                  </div>

                  {/* Allow resubmission if status is Revisi or Pending */}
                  {["Pending", "Revisi"].includes(submission.status) && (
                    <button
                      onClick={() => {
                        // Reset submission status local to let user re-upload
                        // This allows client-side overwrite path
                        setUploadStatus(null);
                        setSelectedFile(null);
                      }}
                      className="w-full py-2 px-4 bg-white/5 border border-white/10 hover:bg-white/10 text-neutral-300 hover:text-white text-xs font-bold rounded-lg transition"
                    >
                      Unggah Berkas Baru
                    </button>
                  )}
                </div>
              ) : (
                /* File upload form */
                <div className="border border-brand-sand/15 bg-neutral-900/40 p-6 rounded-xl space-y-4">
                  <h3 className="font-bold text-sm text-white">Unggah Tugas Anda</h3>

                  <form onSubmit={handleUploadSubmit} className="space-y-4">
                    {/* Drag and drop panel */}
                    <div
                      onDragEnter={handleDrag}
                      onDragOver={handleDrag}
                      onDragLeave={handleDrag}
                      onDrop={handleDrop}
                      className={`border-2 border-dashed rounded-xl p-6 text-center transition flex flex-col items-center justify-center cursor-pointer min-h-40 ${isDragActive ? "border-brand-gold bg-brand-gold/5" : "border-brand-sand/10 hover:border-brand-orange/30 bg-neutral-950/40"
                        }`}
                    >
                      <svg className="w-8 h-8 text-neutral-500 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>

                      {selectedFile ? (
                        <div className="space-y-1 min-w-0 w-full px-2">
                          <span className="block text-xs font-bold text-white truncate">{selectedFile.name}</span>
                          <span className="block text-[10px] text-neutral-500 font-semibold uppercase">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</span>
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <span className="block text-xs font-semibold text-neutral-300">Drag & Drop file Anda</span>
                          <span className="block text-[10px] text-neutral-500">atau klik untuk memilih secara manual</span>
                        </div>
                      )}

                      <input
                        type="file"
                        onChange={handleFileChange}
                        className="hidden"
                        id="task-file-uploader"
                      />
                      <label htmlFor="task-file-uploader" className="absolute inset-0 cursor-pointer" />
                    </div>

                    {selectedFile && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedFile(null)}
                          className="flex-1 py-2 px-3 border border-red-500/20 bg-red-500/5 hover:bg-red-500/10 text-red-400 text-xs font-bold rounded-lg transition"
                        >
                          Batalkan
                        </button>
                        <button
                          type="submit"
                          className="flex-1 py-2 px-3 bg-brand-gold hover:bg-brand-gold/90 text-black text-xs font-bold rounded-lg transition"
                        >
                          Kirim Berkas
                        </button>
                      </div>
                    )}
                  </form>

                  {uploadStatus && (
                    <div className="text-[11px] text-brand-orange leading-relaxed bg-brand-orange/5 border border-brand-orange/10 p-3 rounded-lg font-medium">
                      {uploadStatus}
                    </div>
                  )}
                </div>
              )}
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}

export default function TaskDetailPage() {
  const { user, isAuthenticated } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated || !user) return null;

  return (
    <SidebarProvider>
      <TaskDetailContent />
    </SidebarProvider>
  );
}
