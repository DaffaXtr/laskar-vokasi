"use client";

import { useTaskStore } from "@/store/taskStore";
import { useEffect } from "react";
import Link from "next/link";

export default function TasksPage() {
  const { tasks, fetchTasks, isLoading } = useTaskStore();

  useEffect(() => {
    fetchTasks().catch(() => {});
  }, [fetchTasks]);

  return (
    <div className="flex h-screen bg-neutral-950 text-white overflow-hidden">
      {/* Sidebar Task Mode Wrapper (Minimalist Layout) */}
      <aside className="w-64 border-r border-brand-sand/10 bg-black/40 flex flex-col p-6">
        <div className="mb-8">
          <Link href="/dashboard/mahasiswa" className="text-sm font-semibold text-brand-gold hover:text-brand-yellow-light transition">
            ← Kembali ke Dashboard
          </Link>
          <h1 className="text-xl font-bold mt-4 text-white">Daftar Tugas</h1>
        </div>
        <div className="flex-1 text-xs text-brand-sand/50 p-4 border border-dashed border-brand-sand/10 rounded-lg">
          Navigation Task Side Menu Placeholder
        </div>
      </aside>

      <main className="flex-1 p-8 overflow-y-auto">
        <h2 className="text-3xl font-bold text-brand-gold mb-2">Penugasan Laskar Vokasi</h2>
        <p className="text-sm text-brand-sand/70 mb-8">Kerjakan tugas-tugas berikut sesuai dengan instruksi dan unggah sebelum tenggat waktu berakhir.</p>

        {isLoading ? (
          <div className="text-brand-yellow-light text-sm">Memuat daftar tugas...</div>
        ) : tasks.length === 0 ? (
          <div className="border border-brand-sand/15 bg-black/20 p-8 rounded-xl text-center text-brand-sand/50 text-sm">
            Tidak ada tugas aktif saat ini.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {tasks.map((task) => (
              <div key={task.id} className="border border-brand-sand/15 bg-black/20 p-6 rounded-xl space-y-3">
                <h3 className="text-lg font-semibold text-brand-orange">{task.title}</h3>
                <p className="text-xs text-brand-sand/60 line-clamp-2">{task.description}</p>
                <div className="text-xs text-brand-yellow-light">Tenggat: {new Date(task.deadline).toLocaleString()}</div>
                <Link 
                  href={`/tasks/${task.id}`}
                  className="inline-block mt-2 py-2 px-4 bg-brand-gold text-black rounded text-xs font-bold hover:bg-brand-yellow-light transition"
                >
                  Lihat Detail & Upload
                </Link>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
