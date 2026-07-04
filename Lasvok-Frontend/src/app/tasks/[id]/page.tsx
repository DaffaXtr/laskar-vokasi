"use client";

import { useTaskStore } from "@/store/taskStore";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

export default function TaskDetailPage() {
  const { id } = useParams() as { id: string };
  const { activeTask, fetchTaskDetail, submitTask, isLoading, error } = useTaskStore();
  const router = useRouter();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchTaskDetail(id).catch(() => {});
    }
  }, [id, fetchTaskDetail]);

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !id) return;
    
    setUploadStatus("Mengunggah berkas...");
    try {
      await submitTask(id, selectedFile.name, selectedFile);
      setUploadStatus("Tugas berhasil dikirim!");
      setSelectedFile(null);
    } catch (err: any) {
      setUploadStatus(`Error: ${err.message || "Gagal mengunggah"}`);
    }
  };

  if (isLoading && !activeTask) {
    return <div className="p-8 text-brand-yellow-light">Memuat detail tugas...</div>;
  }

  if (!activeTask) {
    return (
      <div className="p-8 text-center text-white">
        <p className="text-brand-red mb-4">Tugas tidak ditemukan.</p>
        <Link href="/tasks" className="text-brand-gold hover:underline">Kembali ke daftar tugas</Link>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-neutral-950 text-white overflow-hidden">
      <aside className="w-64 border-r border-brand-sand/10 bg-black/40 flex flex-col p-6">
        <Link href="/tasks" className="text-sm font-semibold text-brand-gold hover:text-brand-yellow-light transition mb-8 block">
          ← Kembali ke Daftar
        </Link>
        <h2 className="text-xl font-bold">{activeTask.title}</h2>
        <div className="text-xs text-brand-yellow-light mt-2">
          Tenggat: <br />
          {new Date(activeTask.deadline).toLocaleString()}
        </div>
      </aside>

      <main className="flex-1 p-8 overflow-y-auto space-y-6">
        <div className="border border-brand-sand/15 bg-black/20 p-6 rounded-xl space-y-4">
          <h3 className="text-xl font-semibold text-brand-orange">Deskripsi Tugas</h3>
          <p className="text-sm text-brand-sand/80 leading-relaxed whitespace-pre-wrap">{activeTask.description}</p>
        </div>

        {/* Upload Form */}
        <div className="border border-brand-sand/15 bg-black/20 p-6 rounded-xl space-y-4">
          <h3 className="text-xl font-semibold text-brand-orange">Pengumpulan Tugas (S3 Direct Upload)</h3>
          
          <form onSubmit={handleUploadSubmit} className="space-y-4 max-w-md">
            <div>
              <label className="block text-xs text-brand-sand/50 mb-2">Pilih File Tugas</label>
              <input 
                type="file" 
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-brand-sand file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-brand-gold file:text-black hover:file:bg-brand-yellow-light transition"
              />
            </div>
            
            <button 
              type="submit"
              disabled={!selectedFile}
              className="w-full py-2 px-4 bg-brand-orange disabled:opacity-40 hover:bg-brand-orange/80 text-black text-sm font-bold rounded-lg transition"
            >
              Kirim Tugas
            </button>
          </form>

          {uploadStatus && (
            <div className="text-xs text-brand-yellow-light border-t border-brand-sand/10 pt-3 mt-3 font-semibold">
              {uploadStatus}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
