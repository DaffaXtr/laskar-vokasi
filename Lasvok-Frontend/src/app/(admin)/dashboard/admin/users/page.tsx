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
} from "@/lib/api/services";
import type { User, ProgramStudi } from "@/lib/api/types";

export default function UserManagementPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [programStudiList, setProgramStudiList] = useState<ProgramStudi[]>([]);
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

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        try {
            const res = await getUsers({ page, limit: 10, search: search || undefined });
            setUsers(res.data);
            setTotal(res.total);
        } catch (err) {
            console.error("Failed to fetch users", err);
        } finally {
            setLoading(false);
        }
    }, [page, search]);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    useEffect(() => {
        getProgramStudiList().then(setProgramStudiList).catch(console.error);
    }, []);

    const handleDelete = async (id: number) => {
        if (!confirm("Yakin ingin menghapus pengguna ini?")) return;
        try {
            await deleteUser(id);
            fetchUsers();
        } catch {
            alert("Gagal menghapus pengguna.");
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
        } catch {
            alert("Gagal menyimpan perubahan.");
        } finally {
            setEditSaving(false);
        }
    };

    const handleBulkImport = async (file: File) => {
        const result = await bulkImportUsers(file);
        alert(`Import berhasil! ${result.count} akun diproses. Job ID: ${result.job_id}`);
        fetchUsers();
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-200 dark:border-gray-800 pb-4">
                <div>
                    <h1 className="text-title-sm font-semibold text-gray-800 dark:text-white/90">Kelola Pengguna Ospek</h1>
                    <p className="text-gray-500 dark:text-gray-400 text-theme-sm mt-1">Tambahkan, ubah Data, hapus, dan impor massal pengguna SIMO.</p>
                </div>
                <div className="flex gap-2 items-center">
                    <input
                        type="text"
                        placeholder="Cari NIM / Nama..."
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                        className="h-9 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 text-theme-xs text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
                    />
                </div>
            </div>

            {/* Bulk Import */}
            <BulkImportInput onImport={handleBulkImport} />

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
                    <div className="bg-white dark:bg-gray-dark border border-gray-200 dark:border-gray-800 max-w-md w-full rounded-2xl p-6 relative shadow-theme-xl space-y-4">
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
                                    className="w-full h-10 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 text-theme-xs text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-theme-xs font-semibold text-gray-700 dark:text-gray-300 block">Peran / Role</label>
                                    <select
                                        value={editRoleId}
                                        onChange={(e) => setEditRoleId(Number(e.target.value))}
                                        className="h-10 w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 text-theme-xs text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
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
                                        className="h-10 w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 text-theme-xs text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
                                    >
                                        <option value="">— Tidak ada —</option>
                                        {programStudiList.map((ps) => (
                                            <option key={ps.id} value={ps.id}>{ps.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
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
        </div>
    );
}
