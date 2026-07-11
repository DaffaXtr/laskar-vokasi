"use client";

import React, { useState } from "react";

interface AttachmentMock {
  name: string;
  size: string;
}

interface TaskItem {
  id: string;
  title: string;
  description: string;
  deadline: string;
  attachments: AttachmentMock[];
}

export default function AdminManageTasksPage() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [isDragActive, setIsDragActive] = useState(false);

  const [tasks, setTasks] = useState<TaskItem[]>([
    {
      id: "1",
      title: "Esai Gagasan Kreatif Laskar Vokasi",
      description: "Tulis esai sepanjang 500-1000 kata mengenai kontribusi nyata vokasi dalam pembangunan ekonomi digital berkelanjutan di Indonesia.",
      deadline: "2026-07-16T23:59",
      attachments: [
        { name: "Panduan_Esai_Laskar_Vokasi_2026.pdf", size: "1.2 MB" },
        { name: "Template_Lembar_Pengesahan.docx", size: "450 KB" }
      ]
    },
    {
      id: "2",
      title: "Video Profil Diri Mahasiswa Baru",
      description: "Buat video sekreatif mungkin berdurasi 1-2 menit yang memuat perkenalan diri, motivasi masuk vokasi, dan jargon kelompok masing-masing.",
      deadline: "2026-07-18T10:00",
      attachments: [
        { name: "Brief_Video_Terbaru.pdf", size: "980 KB" }
      ]
    }
  ]);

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

    if (e.dataTransfer.files) {
      const filesArr = Array.from(e.dataTransfer.files);
      setNewFiles((prev) => [...prev, ...filesArr]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArr = Array.from(e.target.files);
      setNewFiles((prev) => [...prev, ...filesArr]);
    }
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !deadline) return;

    const newTask: TaskItem = {
      id: Date.now().toString(),
      title,
      description,
      deadline,
      attachments: newFiles.map((f) => ({
        name: f.name,
        size: `${(f.size / 1024 / 1024).toFixed(2)} MB`
      }))
    };

    setTasks((prev) => [...prev, newTask]);
    setTitle("");
    setDescription("");
    setDeadline("");
    setNewFiles([]);
    setIsFormOpen(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-brand-gold">Kelola Penugasan</h1>
          <p className="text-neutral-400 text-sm mt-1">Publikasikan tugas ospek baru serta lampirkan buku panduan pendukung.</p>
        </div>
        <button
          onClick={() => setIsFormOpen(!isFormOpen)}
          className="py-2.5 px-4 bg-brand-gold hover:bg-brand-gold/90 text-black text-xs font-bold rounded-lg transition shrink-0 self-start sm:self-auto"
        >
          {isFormOpen ? "Batal Pembuatan" : "Buat Tugas Baru"}
        </button>
      </div>

      {/* Task Creation Form (Toggleable) */}
      {isFormOpen && (
        <form onSubmit={handleCreateTask} className="border border-brand-sand/15 bg-neutral-900/40 p-6 rounded-xl space-y-4 max-w-2xl">
          <h2 className="text-lg font-bold text-white">Formulir Pembuatan Tugas</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-neutral-400">Judul Tugas</label>
              <input
                type="text"
                required
                placeholder="cth: Menggambar Logo Kelompok"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full h-10 rounded-lg border border-brand-sand/10 bg-neutral-950/40 px-3 text-xs text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-brand-gold"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-neutral-400">Tenggat Waktu</label>
              <input
                type="datetime-local"
                required
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full h-10 rounded-lg border border-brand-sand/10 bg-neutral-950/40 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-brand-gold"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] uppercase font-bold text-neutral-400">Fungsi Deskripsi & Instruksi</label>
            <textarea
              rows={4}
              placeholder="Jelaskan langkah demi langkah instruksi tugas..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-brand-sand/10 bg-neutral-950/40 p-3 text-xs text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-brand-gold"
            />
          </div>

          {/* Attachments Section */}
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-bold text-neutral-400 block">Lampirkan Berkas Buku Panduan (Multi-file)</label>

            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`border border-dashed rounded-lg p-5 text-center cursor-pointer transition flex flex-col items-center justify-center ${isDragActive ? "border-brand-gold bg-brand-gold/5" : "border-brand-sand/10 hover:border-brand-orange/30 bg-neutral-950/20"
                }`}
            >
              <svg className="w-6 h-6 text-neutral-500 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span className="text-xs text-neutral-300">Drag & Drop berkas manual di sini</span>
              <input
                type="file"
                multiple
                id="multi-file-selector"
                onChange={handleFileChange}
                className="hidden"
              />
              <label htmlFor="multi-file-selector" className="absolute inset-0 cursor-pointer" />
            </div>

            {newFiles.length > 0 && (
              <div className="space-y-1.5 pt-2">
                {newFiles.map((file, fIdx) => (
                  <div key={fIdx} className="flex items-center justify-between p-2 bg-neutral-950/50 border border-white/5 rounded-lg text-[11px]">
                    <span className="font-semibold text-neutral-300 truncate max-w-sm">{file.name}</span>
                    <button
                      type="button"
                      onClick={() => setNewFiles((prev) => prev.filter((_, i) => i !== fIdx))}
                      className="text-red-400 hover:text-red-300 font-bold px-2"
                    >
                      Hapus
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 bg-brand-orange hover:bg-brand-orange/90 text-black text-xs font-bold rounded-lg transition"
          >
            Simpan & Publikasikan Tugas
          </button>
        </form>
      )}

      {/* Action tasks list */}
      <h2 className="text-lg font-bold text-white flex items-center gap-2 pt-4">
        <span className="h-2.5 w-2.5 bg-brand-orange rounded-full"></span>
        Daftar Tugas Aktif
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {tasks.map((task) => (
          <div key={task.id} className="border border-brand-sand/15 bg-neutral-900/30 p-6 rounded-xl flex flex-col justify-between space-y-4">

            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-md font-bold text-white leading-snug">{task.title}</h3>
                <div className="flex shrink-0 gap-1.5">
                  <button className="p-1 hover:bg-neutral-800 rounded text-neutral-400 hover:text-brand-gold transition text-xs font-bold">
                    Edit
                  </button>
                  <button
                    onClick={() => setTasks((prev) => prev.filter((t) => t.id !== task.id))}
                    className="p-1 hover:bg-red-500/10 rounded text-neutral-400 hover:text-red-400 transition text-xs font-bold"
                  >
                    Hapus
                  </button>
                </div>
              </div>

              <p className="text-xs text-neutral-400 leading-relaxed font-sans line-clamp-3">{task.description}</p>
            </div>

            <div className="space-y-4 pt-3 border-t border-white/5">
              {/* Attachments view */}
              {task.attachments.length > 0 && (
                <div className="space-y-1">
                  <span className="text-[9px] uppercase font-bold text-neutral-500 tracking-wider">Berkas Lampiran</span>
                  <div className="space-y-1">
                    {task.attachments.map((file, idx) => (
                      <div key={idx} className="flex justify-between items-center text-[10px] text-neutral-400 p-1.5 bg-neutral-950/30 rounded border border-white/5 font-mono">
                        <span className="truncate max-w-xs">{file.name}</span>
                        <span className="text-[9px] text-neutral-500 shrink-0">{file.size}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-neutral-500 font-bold uppercase tracking-wider text-[9px]">Tenggat</span>
                <span className="text-brand-orange font-bold font-mono">
                  {new Date(task.deadline).toLocaleString("id-ID", {
                    dateStyle: "medium",
                    timeStyle: "short"
                  })}
                </span>
              </div>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
}
