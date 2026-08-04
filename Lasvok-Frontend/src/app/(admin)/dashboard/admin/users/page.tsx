"use client";

import React, { useState, useEffect, useCallback } from "react";
import UserManagementTable from "@/components/dashboard/admin/users/UserManagementTable";
import BulkImportInput from "@/components/dashboard/admin/users/BulkImportInput";
import {
    getUsers,
    createUser,
    updateUser,
    deleteUser,
    bulkImportUsers,
    exportCredentials,
    getProgramStudiList,
    getGroupsList,
} from "@/lib/api/services";
import Alert from "@/components/ui/alert/Alert";
import type { User, ProgramStudi } from "@/lib/api/types";

export default function UserManagementPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [programStudiList, setProgramStudiList] = useState<ProgramStudi[]>([]);
    const [groupList, setGroupList] = useState<any[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState("");

    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editName, setEditName] = useState("");
    const [editRoleId, setEditRoleId] = useState(1);
    const [editGroupId, setEditGroupId] = useState<number | null>(null);
    const [editProgramStudiId, setEditProgramStudiId] = useState<number | null>(null);
    const [editSaving, setEditSaving] = useState(false);
    const [lastImportJobId, setLastImportJobId] = useState<string | null>(null);
    const [selectedRoleId, setSelectedRoleId] = useState<number | null>(null);
    const [isDownloadingCredentials, setIsDownloadingCredentials] = useState(false);

    // Persist last import job ID in local storage for 2 hours
    useEffect(() => {
        if (typeof window !== "undefined") {
            const stored = localStorage.getItem("last_import_job");
            if (stored) {
                try {
                    const { jobId, timestamp } = JSON.parse(stored);
                    // Check if 2 hours (2 * 60 * 60 * 1000 ms) have passed
                    if (Date.now() - timestamp < 2 * 60 * 60 * 1000) {
                        setLastImportJobId(jobId);
                    } else {
                        localStorage.removeItem("last_import_job");
                    }
                } catch (e) {
                    localStorage.removeItem("last_import_job");
                }
            }
        }
    }, []);

    const updateLastImportJobId = (jobId: string | null) => {
        setLastImportJobId(jobId);
        if (typeof window !== "undefined") {
            if (jobId) {
                localStorage.setItem("last_import_job", JSON.stringify({ jobId, timestamp: Date.now() }));
            } else {
                localStorage.removeItem("last_import_job");
            }
        }
    };

    // Pembuatan pengguna baru
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [createNim, setCreateNim] = useState("");
    const [createName, setCreateName] = useState("");
    const [createPassword, setCreatePassword] = useState("");
    const [createRoleId, setCreateRoleId] = useState(4);
    const [createProgramStudiId, setCreateProgramStudiId] = useState<number | null>(null);
    const [createGroupId, setCreateGroupId] = useState<number | null>(null);
    const [createSaving, setCreateSaving] = useState(false);
    const [createError, setCreateError] = useState<string | null>(null);

    // State Notifikasi
    const [notification, setNotification] = useState<{
        type: "success" | "error";
        title: string;
        message: string;
    } | null>(null);

    // Auto-dismiss notification after 5 seconds
    useEffect(() => {
        if (notification) {
            const timer = setTimeout(() => {
                setNotification(null);
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [notification]);

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        try {
            const res = await getUsers({
                page,
                limit: 10,
                search: search || undefined,
                role_id: selectedRoleId ?? undefined
            });
            setUsers(res.data);
            setTotal(res.total);
        } catch (err) {
            console.error("Failed to fetch users", err);
        } finally {
            setLoading(false);
        }
    }, [page, search, selectedRoleId]);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    useEffect(() => {
        getProgramStudiList().then(setProgramStudiList).catch(console.error);
        getGroupsList().then(setGroupList).catch(console.error);
    }, []);

    const handleDelete = async (id: number) => {
        if (!confirm("Yakin ingin menghapus pengguna ini?")) return;
        try {
            await deleteUser(id);
            fetchUsers();
        } catch (err: any) {
            alert("Gagal menghapus pengguna: " + (err.response?.data?.message || err.message || "Terjadi kesalahan."));
        }
    };

    const handleEditClick = (user: User) => {
        setSelectedUser(user);
        setEditName(user.name || "");
        setEditRoleId(user.role_id ?? user.role?.id ?? 1);
        setEditGroupId(user.group_id ?? null);
        setEditProgramStudiId(user.program_studi_id ?? null);
        setIsEditModalOpen(true);
    };

    const handleSaveEdit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedUser) return;
        setEditSaving(true);
        try {
            await updateUser(selectedUser.id, {
                name: editName,
                role_id: editRoleId,
                group_id: editGroupId,
                program_studi_id: editProgramStudiId,
            });
            setIsEditModalOpen(false);
            setSelectedUser(null);
            fetchUsers();
        } catch (err: any) {
            alert("Gagal menyimpan perubahan: " + (err.response?.data?.message || err.message || "Terjadi kesalahan."));
        } finally {
            setEditSaving(false);
        }
    };

    const handleCreateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreateSaving(true);
        setCreateError(null);
        try {
            const savedName = createName;
            const savedNim = createNim;
            await createUser({
                nim: createNim,
                name: createName,
                password: createPassword,
                role_id: createRoleId,
                program_studi_id: createProgramStudiId,
                group_id: createGroupId,
            });
            setIsCreateModalOpen(false);
            setNotification({
                type: "success",
                title: "Berhasil Menambahkan Pengguna",
                message: `Pengguna ${savedName} (${savedNim}) telah berhasil ditambahkan!`,
            });
            setCreateNim("");
            setCreateName("");
            setCreatePassword("");
            setCreateRoleId(4);
            setCreateProgramStudiId(null);
            setCreateGroupId(null);
            setCreateError(null);
            fetchUsers();
        } catch (err: any) {
            const errMsg = err.response?.data?.message || err.message || "Terjadi kesalahan saat menambahkan pengguna.";
            setCreateError(errMsg);
            setNotification({
                type: "error",
                title: "Gagal Menambahkan Pengguna",
                message: errMsg,
            });
        } finally {
            setCreateSaving(false);
        }
    };

    const pollExportCredentials = async (jobId: string, maxAttempts = 60, intervalMs = 2000): Promise<Blob> => {
        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                const blob = await exportCredentials(jobId);
                return blob;
            } catch (err: any) {
                // If it is 404 and not the last attempt, wait and retry
                if (err.response?.status === 404 && attempt < maxAttempts) {
                    await new Promise((resolve) => setTimeout(resolve, intervalMs));
                    continue;
                }
                throw err;
            }
        }
        throw new Error("Waktu tunggu habis. Kredensial belum siap.");
    };

    const handleBulkImport = async (file: File, type: "mahasiswa" | "panitia") => {
        try {
            const result = await bulkImportUsers(file, type);
            updateLastImportJobId(result.job_id);
            alert(`Impor berhasil diproses! ${result.count} akun antre untuk dibuat.\n\nProses pembuatan akun berjalan di latar belakang. Browser akan otomatis mengunduh CSV password setelah siap.`);

            // Trigger auto-download
            try {
                const blob = await pollExportCredentials(result.job_id);
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `credentials-${result.job_id}.csv`;
                document.body.appendChild(a);
                a.click();
                a.remove();
                window.URL.revokeObjectURL(url);
            } catch (err) {
                console.error("Auto download failed", err);
                alert("Unduhan otomatis kredensial gagal atau memakan waktu terlalu lama. Silakan unduh manual menggunakan tombol di bawah.");
            }

            fetchUsers();
        } catch (err: any) {
            alert("Ada kesalahan ketika melakukan impor: " + (err.response?.data?.message ?? err.message));
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 border-b border-gray-200 dark:border-gray-800 pb-4">
                <div>
                    <h1 className="text-title-sm font-bold text-gray-800 dark:text-white/90 font-cinzel tracking-wide">Kelola Pengguna Ospek</h1>
                    <p className="text-gray-500 dark:text-gray-400 text-theme-sm mt-1">Tambahkan, ubah Data, hapus, dan impor massal pengguna.</p>
                </div>
                <div className="flex flex-col sm:flex-row flex-wrap sm:flex-nowrap gap-3 items-stretch sm:items-center w-full lg:w-auto">
                    <div className="relative w-full sm:w-56 md:w-64 flex-1">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-gray-400 dark:text-gray-500">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </span>
                        <input
                            type="text"
                            placeholder="Cari NIM / Nama..."
                            value={search}
                            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                            className="h-11 sm:h-10 w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-25 dark:bg-gray-900 pl-10 pr-4 text-sm text-gray-700 dark:text-gray-200 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
                        />
                    </div>
                    <select
                        value={selectedRoleId ?? ""}
                        onChange={(e) => { setSelectedRoleId(e.target.value ? Number(e.target.value) : null); setPage(1); }}
                        className="h-11 sm:h-10 w-full sm:w-40 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-25 dark:bg-gray-900 px-3.5 text-sm text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
                    >
                        <option value="">Semua Peran</option>
                        <option value={1}>Admin</option>
                        <option value={4}>Mahasiswa</option>
                        <option value={2}>Siber</option>
                        <option value={3}>PK (Pembina)</option>
                    </select>
                    <button
                        onClick={() => {
                            setCreateNim("");
                            setCreateName("");
                            setCreatePassword("");
                            setCreateRoleId(4);
                            setCreateProgramStudiId(null);
                            setCreateGroupId(null);
                            setCreateError(null);
                            setIsCreateModalOpen(true);
                        }}
                        className="h-11 sm:h-10 w-full sm:w-auto px-5 bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold rounded-xl transition flex items-center justify-center gap-2 shrink-0 shadow-sm"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                        </svg>
                        Tambah Pengguna
                    </button>
                </div>
            </div>

            {/* Inline Alert Banner */}
            {notification && (
                <Alert
                    variant={notification.type}
                    title={notification.title}
                    message={notification.message}
                />
            )}

            {/* Bulk Import Section */}
            <div className="space-y-3">
                <BulkImportInput onImport={handleBulkImport} />
                {lastImportJobId && (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-brand-50 dark:bg-brand-500/5 border border-brand-100 dark:border-brand-500/10 rounded-2xl">
                        <div className="space-y-0.5">
                            <h4 className="text-theme-xs font-semibold text-gray-800 dark:text-white/90">Kredensial Hasil Impor Massal Tersedia</h4>
                            <p className="text-[11px] text-gray-500 dark:text-gray-400">Silakan unduh file berkas password mahasiswa untuk disebarkan. Kedaluwarsa dalam 2 jam.</p>
                        </div>
                        <button
                            disabled={isDownloadingCredentials}
                            onClick={async () => {
                                setIsDownloadingCredentials(true);
                                try {
                                    const blob = await pollExportCredentials(lastImportJobId);
                                    const url = window.URL.createObjectURL(blob);
                                    const a = document.createElement("a");
                                    a.href = url;
                                    a.download = `credentials-${lastImportJobId}.csv`;
                                    document.body.appendChild(a);
                                    a.click();
                                    a.remove();
                                    window.URL.revokeObjectURL(url);
                                } catch (err) {
                                    alert("Gagal mengunduh file kredensial. Pastikan proses impor selesai atau coba lagi.");
                                } finally {
                                    setIsDownloadingCredentials(false);
                                }
                            }}
                            className="h-9 px-4 bg-brand-500 hover:bg-brand-600 disabled:bg-gray-300 text-white text-theme-xs font-medium rounded-lg transition flex items-center gap-1.5 self-start sm:self-center"
                        >
                            {isDownloadingCredentials ? (
                                <span>Mengunduh...</span>
                            ) : (
                                <>
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                    </svg>
                                    Unduh Password (.CSV)
                                </>
                            )}
                        </button>
                    </div>
                )}
            </div>

            {/* Total info */}
            <p className="text-theme-xs text-gray-500 dark:text-gray-400">{total} pengguna ditemukan</p>

            {/* Table */}
            {loading ? (
                <div className="space-y-2">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="h-12 bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse" />
                    ))}
                </div>
            ) : (
                <UserManagementTable
                    users={users as any}
                    onDelete={(id: any) => handleDelete(typeof id === "string" ? parseInt(id) : id)}
                    onEdit={(user: any) => handleEditClick(user)}
                />
            )}

            {/* Pagination */}
            {total > 10 && (
                <div className="flex justify-end gap-2">
                    <button
                        disabled={page <= 1}
                        onClick={() => setPage((p) => p - 1)}
                        className="px-3 py-1.5 text-theme-xs font-medium border border-gray-200 dark:border-gray-700 rounded-lg disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                    >Sebelumnya</button>
                    <span className="px-3 py-1.5 text-theme-xs text-gray-500 dark:text-gray-400">Hal {page} / {Math.ceil(total / 10)}</span>
                    <button
                        disabled={page >= Math.ceil(total / 10)}
                        onClick={() => setPage((p) => p + 1)}
                        className="px-3 py-1.5 text-theme-xs font-medium border border-gray-200 dark:border-gray-700 rounded-lg disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                    >Berikutnya</button>
                </div>
            )}

            {/* Edit Modal */}
            {isEditModalOpen && selectedUser && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-999 flex items-center justify-center p-4">
                    <div className="bg-gray-25 dark:bg-gray-dark border border-gray-200 dark:border-gray-800 max-w-md w-full rounded-2xl p-6 relative shadow-theme-xl space-y-4 max-h-[90vh] overflow-y-auto">
                        <button
                            onClick={() => { setIsEditModalOpen(false); setSelectedUser(null); }}
                            className="absolute top-4 right-4 text-gray-400 hover:text-gray-650 dark:hover:text-gray-205"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                        <div>
                            <h3 className="font-semibold text-theme-xl text-gray-800 dark:text-white/90">Ubah Biodata Pengguna</h3>
                            <p className="text-gray-400 dark:text-gray-500 text-theme-xs mt-0.5">Ubah data untuk {selectedUser.nim}</p>
                        </div>
                        <form onSubmit={handleSaveEdit} className="space-y-4 pt-2">
                            <div className="space-y-1.5">
                                <label className="text-theme-xs font-semibold text-gray-700 dark:text-gray-300 block">Nama Lengkap</label>
                                <input
                                    type="text"
                                    required
                                    value={editName}
                                    onChange={(e) => setEditName(e.target.value)}
                                    className="w-full h-10 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-25 dark:bg-gray-900 px-3 text-theme-xs text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-theme-xs font-semibold text-gray-700 dark:text-gray-300 block">Peran / Role</label>
                                    <select
                                        value={editRoleId}
                                        onChange={(e) => setEditRoleId(Number(e.target.value))}
                                        className="h-10 w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-25 dark:bg-gray-900 px-3 text-theme-xs text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
                                    >
                                        <option value={1}>Admin</option>
                                        <option value={4}>Mahasiswa</option>
                                        <option value={2}>Siber</option>
                                        <option value={3}>PK (Pembina)</option>
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-theme-xs font-semibold text-gray-700 dark:text-gray-300 block">Program Studi</label>
                                    <select
                                        value={editProgramStudiId ?? ""}
                                        onChange={(e) => setEditProgramStudiId(e.target.value ? Number(e.target.value) : null)}
                                        className="h-10 w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-25 dark:bg-gray-900 px-3 text-theme-xs text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
                                    >
                                        <option value="">— Tidak ada —</option>
                                        {programStudiList.map((ps) => (
                                            <option key={ps.id} value={ps.id}>{ps.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {(editRoleId === 3 || editRoleId === 4) && (
                                <div className="space-y-1.5">
                                    <label className="text-theme-xs font-semibold text-gray-700 dark:text-gray-300 block">Kelompok Bimbingan (PK)</label>
                                    <select
                                        value={editGroupId ?? ""}
                                        onChange={(e) => setEditGroupId(e.target.value ? Number(e.target.value) : null)}
                                        className="h-10 w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-25 dark:bg-gray-900 px-3 text-theme-xs text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
                                    >
                                        <option value="">— Tidak ada —</option>
                                        {groupList.map((g) => (
                                            <option key={g.id} value={g.id}>{g.name}</option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div className="flex gap-2.5 pt-2">
                                <button
                                    type="button"
                                    onClick={() => { setIsEditModalOpen(false); setSelectedUser(null); }}
                                    className="flex-1 py-2 px-4 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 text-theme-xs font-medium rounded-xl transition"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={editSaving}
                                    className="flex-1 py-2 px-4 bg-brand-500 hover:bg-brand-600 text-white text-theme-xs font-medium rounded-xl transition disabled:opacity-60"
                                >
                                    {editSaving ? "Menyimpan..." : "Simpan Perubahan"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Create Modal */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-999 flex items-center justify-center p-4">
                    <div className="bg-gray-25 dark:bg-gray-dark border border-gray-200 dark:border-gray-800 max-w-md w-full rounded-2xl p-6 relative shadow-theme-xl space-y-4 max-h-[90vh] overflow-y-auto">
                        <button
                            onClick={() => setIsCreateModalOpen(false)}
                            className="absolute top-4 right-4 text-gray-400 hover:text-gray-650 dark:hover:text-gray-205"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                        <div>
                            <h3 className="font-semibold text-theme-xl text-gray-800 dark:text-white/90">Tambah Pengguna Baru</h3>
                            <p className="text-gray-400 dark:text-gray-500 text-theme-xs mt-0.5">Buat kredensial akun baru untuk sistem</p>
                        </div>
                        <form onSubmit={handleCreateUser} className="space-y-4 pt-2">
                            {createError && (
                                <Alert
                                    variant="error"
                                    title="Gagal Menambahkan Pengguna"
                                    message={createError}
                                />
                            )}
                            <div className="space-y-1.5">
                                <label className="text-theme-xs font-semibold text-gray-700 dark:text-gray-300 block">Username / NIM</label>
                                <input
                                    type="text"
                                    required
                                    value={createNim}
                                    onChange={(e) => setCreateNim(e.target.value)}
                                    placeholder="Contoh: admin atau 2141720001"
                                    className="w-full h-10 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-25 dark:bg-gray-900 px-3 text-theme-xs text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-theme-xs font-semibold text-gray-700 dark:text-gray-300 block">Nama Lengkap</label>
                                <input
                                    type="text"
                                    required
                                    value={createName}
                                    onChange={(e) => setCreateName(e.target.value)}
                                    placeholder="Contoh: John Doe"
                                    className="w-full h-10 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-25 dark:bg-gray-900 px-3 text-theme-xs text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-theme-xs font-semibold text-gray-700 dark:text-gray-300 block">Password Baru</label>
                                <input
                                    type="password"
                                    required
                                    value={createPassword}
                                    onChange={(e) => setCreatePassword(e.target.value)}
                                    placeholder="Minimal 6 karakter"
                                    className="w-full h-10 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-25 dark:bg-gray-900 px-3 text-theme-xs text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-theme-xs font-semibold text-gray-700 dark:text-gray-300 block">Peran / Role</label>
                                    <select
                                        value={createRoleId}
                                        onChange={(e) => setCreateRoleId(Number(e.target.value))}
                                        className="h-10 w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-25 dark:bg-gray-900 px-3 text-theme-xs text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
                                    >
                                        <option value={1}>Admin</option>
                                        <option value={4}>Mahasiswa</option>
                                        <option value={2}>Siber</option>
                                        <option value={3}>PK (Pembina)</option>
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-theme-xs font-semibold text-gray-700 dark:text-gray-300 block">Program Studi</label>
                                    <select
                                        value={createProgramStudiId ?? ""}
                                        onChange={(e) => setCreateProgramStudiId(e.target.value ? Number(e.target.value) : null)}
                                        className="h-10 w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-25 dark:bg-gray-900 px-3 text-theme-xs text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
                                    >
                                        <option value="">— Tidak ada —</option>
                                        {programStudiList.map((ps) => (
                                            <option key={ps.id} value={ps.id}>{ps.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {(createRoleId === 3 || createRoleId === 4) && (
                                <div className="space-y-1.5">
                                    <label className="text-theme-xs font-semibold text-gray-755 dark:text-gray-300 block">Kelompok Bimbingan (PK)</label>
                                    <select
                                        value={createGroupId ?? ""}
                                        onChange={(e) => setCreateGroupId(e.target.value ? Number(e.target.value) : null)}
                                        className="h-10 w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-25 dark:bg-gray-900 px-3 text-theme-xs text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
                                    >
                                        <option value="">— Tidak ada —</option>
                                        {groupList.map((g) => (
                                            <option key={g.id} value={g.id}>{g.name}</option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div className="flex gap-2.5 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setIsCreateModalOpen(false)}
                                    className="flex-1 py-2 px-4 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 text-theme-xs font-medium rounded-xl transition"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={createSaving}
                                    className="flex-1 py-2 px-4 bg-brand-500 hover:bg-brand-600 text-white text-theme-xs font-medium rounded-xl transition disabled:opacity-60"
                                >
                                    {createSaving ? "Menyimpan..." : "Tambah Pengguna"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
