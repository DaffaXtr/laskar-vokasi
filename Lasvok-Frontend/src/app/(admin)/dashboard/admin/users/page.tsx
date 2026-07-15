"use client";

import React, { useState } from "react";
import UserManagementTable from "@/components/dashboard/admin/users/UserManagementTable";
import BulkImportInput from "@/components/dashboard/admin/users/BulkImportInput";

interface UserItem {
    id: string;
    nim: string;
    nama: string;
    role: string;
    kelompok?: string;
}

export default function UserManagementPage() {
    const [users, setUsers] = useState<UserItem[]>([
        { id: "usr-1", nim: "23/412345/SV/10203", nama: "Daffa Xandro", role: "Mhs", kelompok: "Kelompok 5" },
        { id: "usr-2", nim: "23/419875/SV/10999", nama: "Stevano Christian", role: "Mhs", kelompok: "Kelompok 5" },
        { id: "usr-3", nim: "siber01", nama: "Bapak Siber", role: "Siber" },
        { id: "usr-4", nim: "pk01", nama: "Kakak Pembina", role: "PK", kelompok: "Mendut 3" },
        { id: "usr-5", nim: "admin01", nama: "Super Admin SIMO", role: "Admin" },
    ]);

    const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editName, setEditName] = useState("");
    const [editRole, setEditRole] = useState("Mhs");
    const [editKelompok, setEditKelompok] = useState("");

    const handleDelete = (id: string) => {
        setUsers((prev) => prev.filter((u) => u.id !== id));
    };

    const handleEditClick = (user: UserItem) => {
        setSelectedUser(user);
        setEditName(user.nama);
        setEditRole(user.role);
        setEditKelompok(user.kelompok || "");
        setIsEditModalOpen(true);
    };

    const handleSaveEdit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedUser) return;
        setUsers((prev) =>
            prev.map((u) =>
                u.id === selectedUser.id
                    ? { ...u, nama: editName, role: editRole, kelompok: editKelompok || undefined }
                    : u
            )
        );
        setIsEditModalOpen(false);
        setSelectedUser(null);
    };

    const handleBulkImport = async (file: File) => {
        // Simulasi bulk import
        return new Promise<void>((resolve, reject) => {
            setTimeout(() => {
                const newUsers = [
                    { id: `usr-import-${Date.now()}-1`, nim: "23/888888/SV/22221", nama: "Budi Siregar", role: "Mhs", kelompok: "Kelompok 1" },
                    { id: `usr-import-${Date.now()}-2`, nim: "23/888889/SV/22222", nama: "Ani Marlina", role: "Mhs", kelompok: "Kelompok 2" },
                ];
                setUsers((prev) => [...prev, ...newUsers]);
                resolve();
            }, 1000);
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-200 dark:border-gray-800 pb-4">
                <div>
                    <h1 className="text-title-sm font-semibold text-gray-800 dark:text-white/90">Kelola Pengguna Ospek</h1>
                    <p className="text-gray-500 dark:text-gray-400 text-theme-sm mt-1">Tambahkan, ubah Data, hapus, dan impor massal pengguna SIMO.</p>
                </div>
            </div>

            {/* Bulk Import */}
            <BulkImportInput onImport={handleBulkImport} />

            {/* Table */}
            <UserManagementTable
                users={users}
                onDelete={handleDelete}
                onEdit={handleEditClick}
            />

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
                                        value={editRole}
                                        onChange={(e) => setEditRole(e.target.value)}
                                        className="h-10 w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 text-theme-xs text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
                                    >
                                        <option value="Admin">Admin</option>
                                        <option value="Mhs">Mahasiswa</option>
                                        <option value="Siber">Siber</option>
                                        <option value="PK">PK (Pembina)</option>
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-theme-xs font-semibold text-gray-700 dark:text-gray-300 block">Nama Kelompok</label>
                                    <input
                                        type="text"
                                        placeholder="cth: Kelompok 1"
                                        value={editKelompok}
                                        onChange={(e) => setEditKelompok(e.target.value)}
                                        className="w-full h-10 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 text-theme-xs text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
                                    />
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
                                    className="flex-1 py-2 px-4 bg-brand-500 hover:bg-brand-600 text-white text-theme-xs font-medium rounded-xl transition"
                                >
                                    Simpan Perubahan
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
