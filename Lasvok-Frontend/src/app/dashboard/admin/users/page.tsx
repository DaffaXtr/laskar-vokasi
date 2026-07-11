"use client";

import React, { useState } from "react";

interface UserItem {
  id: string;
  nim: string;
  nama: string;
  role: string;
  onboardingState: string; // "Completed", "Pending", "Reset Password Needed"
}

export default function AdminManageUsersPage() {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDragActive, setIsDragActive] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importStatus, setImportStatus] = useState<string | null>(null);

  const [mockUsers, setMockUsers] = useState<UserItem[]>([
    { id: "1", nim: "23/412345/SV/10203", nama: "Daffa Xandro", role: "Mhs", onboardingState: "Completed" },
    { id: "2", nim: "23/419875/SV/10999", nama: "Stevano Christian", role: "Mhs", onboardingState: "Pending" },
    { id: "3", nim: "23/418223/SV/10425", nama: "Ahmad Maulana", role: "Siber", onboardingState: "Completed" },
    { id: "4", nim: "23/417551/SV/10311", nama: "Laras Widya", role: "PK", onboardingState: "Completed" },
    { id: "5", nim: "NIM-991102", nama: "Budi BPI", role: "Admin", onboardingState: "Completed" },
  ]);

  const filteredUsers = mockUsers.filter((u) => {
    const matchesSearch = u.nama.toLowerCase().includes(search.toLowerCase()) || u.nim.includes(search);
    const matchesRole = roleFilter === "All" || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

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
      setImportFile(e.dataTransfer.files[0]);
    }
  };

  const handleExcelImport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!importFile) return;

    setImportStatus("Membaca berkas Excel/CSV & mendaftarkan akun mahasiswa...");
    setTimeout(() => {
      // simulate bulk import add
      const newImported: UserItem[] = [
        { id: "10", nim: "23/423001/SV/20001", nama: "Ivan Susanto (Excel)", role: "Mhs", onboardingState: "Reset Password Needed" },
        { id: "11", nim: "23/423002/SV/20002", nama: "Eka Wijaya (Excel)", role: "Mhs", onboardingState: "Reset Password Needed" },
      ];
      setMockUsers((prev) => [...prev, ...newImported]);
      setImportStatus("Berhasil mengimpor 2 akun mahasiswa baru!");
      setImportFile(null);
    }, 2000);
  };

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-brand-gold">Kelola Pengguna</h1>
          <p className="text-neutral-400 text-sm mt-1">Impor data mahasiswa secara massal serta kelola akun BPI, Siber, PK, dan Mahasiswa.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setIsModalOpen(true)}
            className="py-2.5 px-4 bg-brand-gold hover:bg-brand-gold/90 text-black text-xs font-bold rounded-lg transition"
          >
            Bulk Import Excel
          </button>
        </div>
      </div>

      {/* Filter and search bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between pt-2">
        <input
          type="text"
          placeholder="Cari nama atau NIM..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:max-w-xs h-10 rounded-lg border border-brand-sand/15 bg-neutral-900/30 px-4 text-xs text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-brand-gold"
        />
        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 justify-end">
          <span className="text-xs text-neutral-400 font-medium">Filter Role:</span>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="h-10 rounded-lg border border-brand-sand/15 bg-neutral-900 px-3 text-xs text-neutral-300 focus:outline-none"
          >
            <option value="All">Semua</option>
            <option value="Admin">Admin</option>
            <option value="Siber">Siber</option>
            <option value="PK">PK</option>
            <option value="Mhs">Mahasiswa</option>
          </select>
        </div>
      </div>

      {/* Users Data Table */}
      <div className="border border-white/5 bg-neutral-900/20 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-neutral-900/50 text-[10px] uppercase font-bold tracking-wider text-neutral-400">
                <th className="py-3.5 px-6">Identitas Pengguna</th>
                <th className="py-3.5 px-6">NIM / ID</th>
                <th className="py-3.5 px-6">Hak Akses Role</th>
                <th className="py-3.5 px-6">Status Onboarding</th>
                <th className="py-3.5 px-6 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs text-neutral-300">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-neutral-900/20 transition">
                  <td className="py-4 px-6 font-semibold text-white">{u.nama}</td>
                  <td className="py-4 px-6 font-mono text-neutral-400">{u.nim}</td>
                  <td className="py-4 px-6">
                    <span className={`inline-block font-bold text-[10px] px-2 py-0.5 rounded-full border ${u.role === "Admin" ? "bg-red-500/10 border-red-500/30 text-red-400" :
                        u.role === "Siber" ? "bg-purple-500/10 border-purple-500/30 text-purple-400" :
                          u.role === "PK" ? "bg-blue-500/10 border-blue-500/30 text-blue-400" :
                            "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                      }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`flex items-center gap-1.5 text-[11px] font-medium ${u.onboardingState === "Completed" ? "text-green-400" :
                        u.onboardingState === "Pending" ? "text-yellow-500" :
                          "text-neutral-500"
                      }`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${u.onboardingState === "Completed" ? "bg-green-400" :
                          u.onboardingState === "Pending" ? "bg-yellow-500" :
                            "bg-neutral-500"
                        }`} />
                      {u.onboardingState}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button className="p-1.5 hover:bg-neutral-800 rounded text-neutral-400 hover:text-brand-gold transition">
                        Edit
                      </button>
                      <button
                        onClick={() => {
                          setMockUsers((prev) => prev.filter((item) => item.id !== u.id));
                        }}
                        className="p-1.5 hover:bg-red-500/10 rounded text-neutral-400 hover:text-red-400 transition"
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-neutral-500 font-medium bg-neutral-950/20">
                    Tidak ditemukan kecocokan data pengguna.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bulk Import Excel Slide-over Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-brand-sand/15 max-w-md w-full rounded-2xl p-6 relative animate-zoom-in space-y-6">
            <button
              onClick={() => {
                setIsModalOpen(false);
                setImportFile(null);
                setImportStatus(null);
              }}
              className="absolute top-4 right-4 text-neutral-400 hover:text-white"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div>
              <h3 className="font-extrabold text-lg text-white">Bulk Import Akun Mahasiswa</h3>
              <p className="text-neutral-400 text-xs mt-1">Pilih atau letakkan dokumen Excel (.xlsx) sesuai dengan template data mahasiswa.</p>
            </div>

            <form onSubmit={handleExcelImport} className="space-y-4">
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer min-h-36 flex flex-col items-center justify-center transition ${isDragActive ? "border-brand-gold bg-brand-gold/5" : "border-brand-sand/10 hover:border-brand-orange/30 bg-neutral-950/30"
                  }`}
              >
                <svg className="w-8 h-8 text-neutral-500 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>

                {importFile ? (
                  <div className="space-y-1 min-w-0 w-full px-2">
                    <span className="block text-xs font-bold text-white truncate">{importFile.name}</span>
                    <span className="block text-[10px] text-neutral-500 font-semibold uppercase">{(importFile.size / 1024).toFixed(1)} KB</span>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <span className="block text-xs font-medium text-neutral-300">Drag & Drop berkas excel</span>
                    <span className="block text-[10px] text-neutral-500">atau klik untuk menelusuri folder</span>
                  </div>
                )}

                <input
                  type="file"
                  id="excel-file-selector"
                  accept=".xlsx, .xls, .csv"
                  onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
                <label htmlFor="excel-file-selector" className="absolute inset-0 cursor-pointer" />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    setImportFile(null);
                    setImportStatus(null);
                  }}
                  className="flex-1 py-2.5 px-4 bg-white/5 border border-white/10 hover:bg-white/10 text-neutral-300 hover:text-white text-xs font-bold rounded-lg transition"
                >
                  Tutup
                </button>
                <button
                  type="submit"
                  disabled={!importFile}
                  className="flex-1 py-2.5 px-4 bg-brand-gold hover:bg-brand-gold/90 disabled:opacity-45 text-black text-xs font-bold rounded-lg transition"
                >
                  Impor Mahasiswa
                </button>
              </div>
            </form>

            {importStatus && (
              <div className="text-[11px] text-brand-orange leading-relaxed bg-brand-orange/5 border border-brand-orange/10 p-3 rounded-lg font-medium">
                {importStatus}
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
