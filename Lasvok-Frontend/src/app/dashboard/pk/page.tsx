"use client";

import React, { useState } from "react";

interface StudentProgress {
  id: string;
  nim: string;
  nama: string;
  whatsapp: string;
  tasksCompleted: number;
  totalTasks: number;
  submissions: {
    taskTitle: string;
    status: string;
    score?: number;
  }[];
}

export default function PkDashboardPage() {
  const [selectedStudent, setSelectedStudent] = useState<StudentProgress | null>(null);

  const [students] = useState<StudentProgress[]>([
    {
      id: "std-1",
      nim: "23/412345/SV/10203",
      nama: "Daffa Xandro",
      whatsapp: "6281234567890",
      tasksCompleted: 3,
      totalTasks: 4,
      submissions: [
        { taskTitle: "Esai Gagasan Kreatif Laskar Vokasi", status: "Approved", score: 92 },
        { taskTitle: "Video Profil Diri Mahasiswa Baru", status: "Approved", score: 85 },
        { taskTitle: "Foto Atribut Ospek", status: "Pending" },
        { taskTitle: "Form Administrasi", status: "Belum Mengumpulkan" }
      ]
    },
    {
      id: "std-2",
      nim: "23/419875/SV/10999",
      nama: "Stevano Christian",
      whatsapp: "6282234567891",
      tasksCompleted: 2,
      totalTasks: 4,
      submissions: [
        { taskTitle: "Esai Gagasan Kreatif Laskar Vokasi", status: "Approved", score: 88 },
        { taskTitle: "Video Profil Diri Mahasiswa Baru", status: "Revisi" },
        { taskTitle: "Foto Atribut Ospek", status: "Belum Mengumpulkan" },
        { taskTitle: "Form Administrasi", status: "Belum Mengumpulkan" }
      ]
    },
    {
      id: "std-3",
      nim: "23/415551/SV/10432",
      nama: "Rizky Ramadhan",
      whatsapp: "6283123456789",
      tasksCompleted: 4,
      totalTasks: 4,
      submissions: [
        { taskTitle: "Esai Gagasan Kreatif Laskar Vokasi", status: "Approved", score: 95 },
        { taskTitle: "Video Profil Diri Mahasiswa Baru", status: "Approved", score: 90 },
        { taskTitle: "Foto Atribut Ospek", status: "Approved", score: 85 },
        { taskTitle: "Form Administrasi", status: "Approved", score: 92 }
      ]
    }
  ]);

  const groupStats = {
    groupName: "Mendut 3",
    totalMembers: students.length,
    completedAll: students.filter((s) => s.tasksCompleted === s.totalTasks).length,
    pendingTask: students.filter((s) => s.tasksCompleted < s.totalTasks).length,
  };

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-brand-gold">
            Pemantauan Progres Bimbingan (PK)
          </h1>
          <p className="text-neutral-400 text-sm mt-1">
            Monitoring aktivitas penugasan kelompok dan hubungi mahasiswa bimbingan Anda secara langsung.
          </p>
        </div>
        <div className="bg-brand-gold/10 border border-brand-gold/20 px-4 py-2 rounded-xl text-left sm:text-right shrink-0">
          <span className="block text-xs text-neutral-400 uppercase font-semibold">Kelompok Bimbingan</span>
          <span className="font-bold text-brand-gold text-sm">Kelompok {groupStats.groupName}</span>
        </div>
      </div>

      {/* Progress Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="border border-white/5 bg-neutral-900/30 p-5 rounded-xl">
          <span className="text-neutral-400 text-xs font-semibold uppercase tracking-wider block">Total Bimbingan</span>
          <span className="text-2xl font-black text-white block mt-1">{groupStats.totalMembers} Mahasiswa</span>
        </div>
        <div className="border border-white/5 bg-neutral-900/30 p-5 rounded-xl">
          <span className="text-neutral-400 text-xs font-semibold uppercase tracking-wider block">Selesai Semua Tugas</span>
          <span className="text-2xl font-black text-green-400 block mt-1">{groupStats.completedAll} Mahasiswa</span>
        </div>
        <div className="border border-white/5 bg-neutral-900/30 p-5 rounded-xl">
          <span className="text-neutral-400 text-xs font-semibold uppercase tracking-wider block">Belum Selesai</span>
          <span className="text-2xl font-black text-yellow-500 block mt-1">{groupStats.pendingTask} Mahasiswa</span>
        </div>
      </div>

      {/* Group Members Progress Table */}
      <div className="border border-white/5 bg-neutral-900/20 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-neutral-900/50 text-[10px] uppercase font-bold tracking-wider text-neutral-400">
                <th className="py-3.5 px-6">Nama Mahasiswa</th>
                <th className="py-3.5 px-6">NIM / ID Nomor</th>
                <th className="py-3.5 px-6 text-center">Tugas Selesai</th>
                <th className="py-3.5 px-6 text-center">Hubungi (WA)</th>
                <th className="py-3.5 px-6 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs text-neutral-300">
              {students.map((std) => (
                <tr key={std.id} className="hover:bg-neutral-900/20 transition">
                  <td className="py-4 px-6 font-semibold text-white">{std.nama}</td>
                  <td className="py-4 px-6 font-mono text-neutral-400">{std.nim}</td>
                  <td className="py-4 px-6 text-center font-bold text-brand-gold">
                    {std.tasksCompleted} / {std.totalTasks}
                  </td>
                  <td className="py-4 px-6 text-center">
                    <a
                      href={`https://wa.me/${std.whatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[10px] bg-green-500 hover:bg-green-600 text-black px-2.5 py-1 rounded font-bold transition"
                    >
                      <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436.002 9.858-4.417 9.861-9.86.002-2.636-1.02-5.115-2.887-6.985A9.78 9.78 0 0012.008 1.77c-5.438 0-9.861 4.42-9.864 9.863-.001 1.757.485 3.468 1.41 4.975l-.974 3.565 3.656-.959c1.472.82 3.1 1.25 4.747 1.25zm11.367-7.7c-.301-.15-1.781-.879-2.056-.979-.275-.1-.475-.15-.675.15-.2.3-.775.979-.95 1.179-.175.2-.35.225-.65.075-3.037-1.518-4.662-2.81-5.614-4.444-.252-.43.252-.399.72-.733.15-.1.3-.25.375-.4.075-.15.038-.275-.019-.4-.056-.125-.475-1.145-.65-1.564-.17-.408-.344-.352-.475-.358-.122-.006-.263-.007-.404-.007s-.37.052-.564.263C7.545 6.01 6.55 6.935 6.55 8.795c0 1.86 1.353 3.655 1.54 3.905.188.25 2.662 4.066 6.45 5.7.9.388 1.603.62 2.152.793.902.287 1.723.246 2.372.15.722-.107 1.78-.727 2.03-1.43.25-.702.25-1.303.175-1.43-.075-.127-.275-.202-.575-.352z" />
                      </svg>
                      WA Chat
                    </a>
                  </td>
                  <td className="py-4 px-6 text-center">
                    <button
                      onClick={() => setSelectedStudent(std)}
                      className="py-1 px-3 bg-white/5 border border-white/10 hover:bg-neutral-800 text-neutral-200 hover:text-white rounded-lg text-xs font-bold transition"
                    >
                      Lihat Rincian Tugas
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Individual Student Tasks Details Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-brand-sand/15 max-w-lg w-full rounded-2xl p-6 relative animate-zoom-in space-y-5">
            <button
              onClick={() => setSelectedStudent(null)}
              className="absolute top-4 right-4 text-neutral-400 hover:text-white"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div>
              <h3 className="font-extrabold text-lg text-white">Detail Progres Mahasiswa</h3>
              <p className="text-neutral-400 text-xs mt-1">
                Laporan detail tugas untuk {selectedStudent.nama} ({selectedStudent.nim})
              </p>
            </div>

            {/* List of Student Submissions */}
            <div className="space-y-3 pt-2">
              {selectedStudent.submissions.map((sub, idx) => (
                <div key={idx} className="p-4 bg-neutral-950/40 border border-white/5 rounded-xl flex items-center justify-between text-xs">
                  <div className="space-y-1">
                    <span className="font-bold text-neutral-200 block">{sub.taskTitle}</span>
                    {sub.score !== undefined && (
                      <span className="text-[10px] text-brand-gold font-semibold block">Nilai: {sub.score} / 100</span>
                    )}
                  </div>

                  <span className={`inline-block font-extrabold text-[10px] px-2.5 py-0.5 rounded-full border ${sub.status === "Approved" ? "bg-green-500/10 border-green-500/30 text-green-400" :
                      sub.status === "Rejected" ? "bg-red-500/10 border-red-500/30 text-red-400" :
                        sub.status === "Revisi" ? "bg-orange-500/10 border-orange-500/20 text-orange-400" :
                          sub.status === "Pending" ? "bg-yellow-500/10 border-yellow-500/20 text-yellow-400" :
                            "bg-neutral-800 border-neutral-700 text-neutral-500"
                    }`}>
                    {sub.status}
                  </span>
                </div>
              ))}
            </div>

            <button
              onClick={() => setSelectedStudent(null)}
              className="w-full py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 text-neutral-300 hover:text-white text-xs font-bold rounded-lg transition"
            >
              Tutup Rincian
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
