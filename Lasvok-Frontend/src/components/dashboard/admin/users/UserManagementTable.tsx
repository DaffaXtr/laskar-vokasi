"use client";
import React from "react";

interface UserItem {
    id: string | number;
    nim: string;
    name: string;
    role: { id?: number; name: string } | string;
    group?: { id?: number; name: string } | null;
    kelompok?: string;
    photo_url?: string;
}

interface UserManagementTableProps {
    users: UserItem[];
    onDelete: (id: string | number) => void;
    onEdit: (user: UserItem) => void;
}

export default function UserManagementTable({
    users,
    onDelete,
    onEdit,
}: UserManagementTableProps) {
    const getRoleBadge = (role: string) => {
        switch (role) {
            case "Admin":
                return "bg-brand-50 border-brand-100 text-brand-600 dark:bg-brand-500/10 dark:border-brand-500/20 dark:text-brand-400";
            case "Siber":
                return "bg-error-50 border-error-100 text-error-600 dark:bg-error-500/10 dark:border-error-500/20 dark:text-error-450";
            case "PK":
                return "bg-warning-50 border-warning-100 text-warning-600 dark:bg-warning-500/10 dark:border-warning-500/20 dark:text-warning-450";
            default:
                return "bg-success-50 border-success-100 text-success-600 dark:bg-success-500/10 dark:border-success-500/20 dark:text-success-450";
        }
    };

    return (
        <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-25 dark:bg-white/[0.03] shadow-theme-xs overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left border-collapse">
                    <thead>
                        <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 text-theme-xs uppercase font-medium tracking-wider text-gray-400 dark:text-gray-500">
                            <th className="py-3.5 px-5">Nama Lengkap</th>
                            <th className="py-3.5 px-5">NIM / ID Pengguna</th>
                            <th className="py-3.5 px-5">Peran / Role</th>
                            <th className="py-3.5 px-5">Kelompok</th>
                            <th className="py-3.5 px-5 text-center">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-theme-xs text-gray-700 dark:text-gray-300">
                        {users.map((user) => (
                            <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-white/[0.02] transition">
                                <td className="py-4 px-5">
                                    <div className="flex items-center gap-3">
                                        {user.photo_url ? (
                                            <img
                                                src={user.photo_url}
                                                alt={typeof user.name === 'string' ? user.name : (user as any).nama ?? 'User'}
                                                className="w-9 h-9 rounded-full object-cover shrink-0"
                                            />
                                        ) : (
                                            <div className="w-9 h-9 rounded-full bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400 flex items-center justify-center font-bold text-[13px] shrink-0 font-sans">
                                                {(typeof user.name === 'string' ? user.name : (user as any).nama ?? 'U').charAt(0).toUpperCase()}
                                            </div>
                                        )}
                                        <span className="font-semibold text-gray-800 dark:text-white/90">
                                            {typeof user.name === 'string' ? user.name : (user as any).nama ?? '-'}
                                        </span>
                                    </div>
                                </td>
                                <td className="py-4 px-5 font-mono text-gray-450 dark:text-gray-400">
                                    {user.nim}
                                </td>
                                <td className="py-4 px-5">
                                    <span
                                        className={`inline-block font-semibold text-[10px] uppercase px-2.5 py-0.5 rounded-full border ${getRoleBadge(
                                            typeof user.role === 'object' ? user.role.name : user.role
                                        )}`}
                                    >
                                        {typeof user.role === 'object' ? user.role.name : user.role}
                                    </span>
                                </td>
                                <td className="py-4 px-5 font-medium">
                                    {user.group?.name || user.kelompok || <span className="text-gray-400 dark:text-gray-500">-</span>}
                                </td>
                                <td className="py-4 px-5">
                                    <div className="flex items-center justify-center gap-2">
                                        <button
                                            onClick={() => onEdit(user)}
                                            className="py-1 px-2.5 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 border border-gray-250 dark:border-gray-700 rounded-lg text-[10px] font-semibold transition"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => {
                                                if (confirm(`Apakah Anda yakin ingin menghapus user ${typeof user.name === 'string' ? user.name : (user as any).nama}?`)) {
                                                    onDelete(user.id);
                                                }
                                            }}
                                            className="py-1 px-2.5 bg-error-50 dark:bg-error-500/10 hover:bg-error-105 border border-error-100 dark:border-error-500/20 text-error-600 dark:text-error-400 rounded-lg text-[10px] font-semibold transition"
                                        >
                                            Hapus
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {users.length === 0 && (
                            <tr>
                                <td colSpan={5} className="py-8 text-center text-gray-450 dark:text-gray-550 font-medium">
                                    Tidak ditemukan data pengguna.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
