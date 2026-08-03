"use client";

import { useAuthStore, normalizeUser } from "@/store/authStore";
import React, { useState } from "react";
import { updateProfile, changePassword } from "@/lib/api/services";

export default function SettingsPage() {
    const { user } = useAuthStore();
    const [name, setName] = useState("");
    const [whatsapp, setWhatsapp] = useState("");
    const [photoFile, setPhotoFile] = useState<File | null>(null);
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const [statusText, setStatusText] = useState<string | null>(null);
    const [isSuccess, setIsSuccess] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [mounted, setMounted] = useState(false);

    // Ubah Kata Sandi state
    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [pwdStatusText, setPwdStatusText] = useState<string | null>(null);
    const [isPwdSuccess, setIsPwdSuccess] = useState(true);
    const [isPwdLoading, setIsPwdLoading] = useState(false);

    React.useEffect(() => {
        setMounted(true);
        if (user) {
            setName(user.name || "");
            setWhatsapp(user.whatsapp || "");
            setPhotoPreview(user.photo_url || null);
        }
    }, [user]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setPhotoFile(file);
            setPhotoPreview(URL.createObjectURL(file));
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) {
            setStatusText("Nama lengkap tidak boleh kosong.");
            setIsSuccess(false);
            return;
        }

        const isBypass = typeof window !== "undefined" && localStorage.getItem("token") === "mock-access-token";
        if (isBypass) {
            setIsLoading(true);
            setStatusText("Bypass mode: menyimpan pengaturan...");
            setIsSuccess(true);
            setTimeout(() => {
                const mockedPhoto = photoPreview || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150";
                useAuthStore.getState().updateUser({
                    name,
                    whatsapp,
                    photo_url: mockedPhoto
                });
                setStatusText("Pengaturan profil berhasil disimpan (Bypass)! 🎉");
                setIsLoading(false);
                setTimeout(() => setStatusText(null), 3000);
            }, 1000);
            return;
        }

        setIsLoading(true);
        setStatusText("Menyimpan pengaturan...");
        setIsSuccess(true);
        try {
            let actualPhotoUrl = photoPreview || user?.photo_url || "";
            if (photoFile) {
                try {
                    actualPhotoUrl = await new Promise<string>((resolve, reject) => {
                        const img = document.createElement("img");
                        const objectUrl = URL.createObjectURL(photoFile);
                        img.onload = () => {
                            let width = img.width;
                            let height = img.height;
                            const maxDim = 400;
                            if (width > height) {
                                if (width > maxDim) {
                                    height = Math.round((height * maxDim) / width);
                                    width = maxDim;
                                }
                            } else {
                                if (height > maxDim) {
                                    width = Math.round((width * maxDim) / height);
                                    height = maxDim;
                                }
                            }
                            const canvas = document.createElement("canvas");
                            canvas.width = width;
                            canvas.height = height;
                            const ctx = canvas.getContext("2d");
                            if (ctx) {
                                ctx.drawImage(img, 0, 0, width, height);
                                const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
                                URL.revokeObjectURL(objectUrl);
                                resolve(dataUrl);
                            } else {
                                URL.revokeObjectURL(objectUrl);
                                reject(new Error("Canvas context failed"));
                            }
                        };
                        img.onerror = (err) => {
                            URL.revokeObjectURL(objectUrl);
                            reject(err);
                        };
                        img.src = objectUrl;
                    });
                } catch {
                    // Fallback to raw FileReader if canvas fails
                    actualPhotoUrl = await new Promise<string>((resolve, reject) => {
                        const reader = new FileReader();
                        reader.onload = () => resolve(reader.result as string);
                        reader.onerror = (err) => reject(err);
                        reader.readAsDataURL(photoFile);
                    });
                }
            }

            const response = await updateProfile({
                name,
                whatsapp,
                photo_url: actualPhotoUrl
            });

            if (response.token) {
                localStorage.setItem("token", response.token);
                document.cookie = `token=${response.token}; path=/; max-age=604800; SameSite=Lax; Secure`;
            }

            // Synchronize with Zustand state store and local storage
            const normalized = normalizeUser(response.user || response);
            localStorage.setItem("user_data", JSON.stringify(normalized));
            useAuthStore.setState({ user: normalized });

            setStatusText("Pengaturan profil berhasil disimpan! 🎉");
            setIsSuccess(true);
        } catch (err: any) {
            setStatusText(err.response?.data?.message || "Gagal menyimpan pengaturan.");
            setIsSuccess(false);
        } finally {
            setIsLoading(false);
            setTimeout(() => setStatusText(null), 4000);
        }
    };

    const handlePasswordUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setPwdStatusText(null);

        if (!oldPassword || !newPassword || !confirmPassword) {
            setPwdStatusText("Semua kolom kata sandi wajib diisi.");
            setIsPwdSuccess(false);
            return;
        }

        if (newPassword.length < 6) {
            setPwdStatusText("Kata sandi baru minimal harus 6 karakter.");
            setIsPwdSuccess(false);
            return;
        }

        if (newPassword !== confirmPassword) {
            setPwdStatusText("Konfirmasi kata sandi baru tidak cocok.");
            setIsPwdSuccess(false);
            return;
        }

        const isBypass = typeof window !== "undefined" && localStorage.getItem("token") === "mock-access-token";
        if (isBypass) {
            setIsPwdLoading(true);
            setPwdStatusText("Bypass mode: memproses perubahan kata sandi...");
            setIsPwdSuccess(true);
            setTimeout(() => {
                setPwdStatusText("Kata sandi berhasil diperbarui (Bypass)!");
                setIsPwdLoading(false);
                setOldPassword("");
                setNewPassword("");
                setConfirmPassword("");
                setTimeout(() => setPwdStatusText(null), 3000);
            }, 1000);
            return;
        }

        setIsPwdLoading(true);
        try {
            await changePassword({
                old_password: oldPassword,
                new_password: newPassword,
                confirm_password: confirmPassword,
            });
            setPwdStatusText("Kata sandi berhasil diperbarui!");
            setIsPwdSuccess(true);
            setOldPassword("");
            setNewPassword("");
            setConfirmPassword("");
        } catch (err: any) {
            setPwdStatusText(err.response?.data?.message || "Gagal memperbarui kata sandi.");
            setIsPwdSuccess(false);
        } finally {
            setIsPwdLoading(false);
            setTimeout(() => setPwdStatusText(null), 4000);
        }
    };

    if (!mounted) {
        return <div className="text-brand-500 text-theme-sm animate-pulse py-6">Memuat pengaturan...</div>;
    }

    return (
        <div className="space-y-6 max-w-4xl">
            <div className="border-b border-gray-200 dark:border-gray-800 pb-4">
                <h1 className="text-title-sm font-bold text-gray-800 dark:text-white/90 font-cinzel tracking-wide">Pengaturan & Profil</h1>
                <p className="text-gray-500 dark:text-gray-400 text-theme-sm mt-1">Kelola data profil pribadi Anda, preferensi aplikasi, dan sinkronisasi.</p>
            </div>

            <div className="flex flex-col md:grid md:grid-cols-3 gap-6 items-start">
                {/* Left: User Card Profile Info */}
                <div className="md:col-span-1 border border-gray-200 dark:border-gray-800 bg-gray-25 dark:bg-gray-dark p-6 rounded-2xl shadow-theme-xs w-full">
                    {/* Mobile: horizontal layout | Desktop: vertical centered */}
                    <div className="flex flex-row items-center gap-5 md:flex-col md:items-center md:text-center md:space-y-4">
                        <div className="relative group h-20 w-20 md:h-24 md:w-24 rounded-full overflow-hidden border-2 border-brand-100 dark:border-brand-500/20 cursor-pointer shrink-0">
                            {photoPreview ? (
                                <img src={photoPreview} alt="Profile Photo Preview" className="h-full w-full object-cover" />
                            ) : (
                                <div className="h-full w-full bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center text-title-lg font-bold">
                                    {name ? name.charAt(0).toUpperCase() : "U"}
                                </div>
                            )}
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex flex-col items-center justify-center text-[10px] font-medium text-white gap-1 select-none">
                                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                                Ganti Foto
                            </div>
                            <input
                                type="file"
                                id="profile-photo-upload"
                                accept="image/*"
                                className="hidden"
                                onChange={handleFileChange}
                            />
                            <label htmlFor="profile-photo-upload" className="absolute inset-0 cursor-pointer" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-theme-lg text-gray-800 dark:text-white/90 truncate">{user?.name || "Pengguna"}</h3>
                            <span className="text-[11px] font-mono text-gray-400 dark:text-gray-505 block mt-0.5">{user?.nim || "-"}</span>
                            <div className="inline-block mt-2 text-[10px] font-bold uppercase tracking-wider bg-brand-50 border border-brand-100 text-brand-600 dark:bg-brand-500/10 dark:border-brand-500/20 dark:text-brand-400 px-3 py-1 rounded-full">
                                Peran: {typeof user?.role === 'object' ? user.role.name : user?.role || "Mahasiswa"}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right: Settings Form */}
                <div className="md:col-span-2 border border-gray-200 dark:border-gray-800 bg-gray-25 dark:bg-gray-dark p-6 rounded-2xl shadow-theme-xs space-y-5">
                    <h3 className="font-semibold text-theme-xl text-gray-800 dark:text-white/90 border-b border-gray-100 dark:border-gray-800 pb-3">Informasi Identitas</h3>
                    <form onSubmit={handleSave} className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="text-theme-xs font-semibold text-gray-705 dark:text-gray-300 block">Nama Lengkap</label>
                            <input
                                type="text"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full h-10 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-25 dark:bg-gray-900 px-3 text-theme-xs text-gray-700 dark:text-gray-250 focus:outline-none focus:ring-1 focus:ring-brand-500"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-theme-xs font-semibold text-gray-705 dark:text-gray-300 block">Nomor WhatsApp</label>
                            <input
                                type="text"
                                value={whatsapp}
                                onChange={(e) => setWhatsapp(e.target.value)}
                                className="w-full h-10 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-25 dark:bg-gray-900 px-3 text-theme-xs text-gray-700 dark:text-gray-250 focus:outline-none focus:ring-1 focus:ring-brand-500"
                                placeholder="Cth: 08123456789"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <label className="text-theme-xs font-semibold text-gray-705 dark:text-gray-300 block">NIM / ID Pengguna</label>
                                <input
                                    type="text"
                                    disabled
                                    value={user?.nim || ""}
                                    className="w-full h-10 rounded-lg border border-gray-200 dark:border-gray-750 bg-gray-50 dark:bg-gray-800/50 px-3 text-theme-xs text-gray-400 dark:text-gray-550 cursor-not-allowed"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-theme-xs font-semibold text-gray-705 dark:text-gray-300 block">Nama Kelompok</label>
                                <input
                                    type="text"
                                    disabled
                                    value={(user as any)?.group?.name || "Tanpa Kelompok"}
                                    className="w-full h-10 rounded-lg border border-gray-200 dark:border-gray-750 bg-gray-50 dark:bg-gray-800/50 px-3 text-theme-xs text-gray-400 dark:text-gray-550 cursor-not-allowed"
                                />
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-theme-xs font-semibold text-gray-705 dark:text-gray-300 block">Peran Sistem</label>
                            <input
                                type="text"
                                disabled
                                value={typeof user?.role === 'object' ? user.role.name : (user?.role || "Mahasiswa")}
                                className="w-full h-10 rounded-lg border border-gray-200 dark:border-gray-750 bg-gray-50 dark:bg-gray-800/50 px-3 text-theme-xs text-gray-400 dark:text-gray-555 cursor-not-allowed"
                            />
                        </div>
                        <div className="flex justify-end pt-2">
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="py-2.5 px-6 bg-brand-500 hover:bg-brand-600 disabled:bg-brand-400 text-white text-theme-xs font-semibold rounded-xl shadow-theme-xs transition flex items-center gap-2"
                            >
                                {isLoading && <span className="h-3 w-3 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                                Simpan Profil
                            </button>
                        </div>
                    </form>
                    {statusText && (
                        <div className={`text-theme-xs p-3 rounded-lg border font-medium ${isSuccess ? "bg-success-50 border-success-200 text-success-700 dark:bg-success-500/10 dark:border-success-500/20 dark:text-success-400" : "bg-error-50 border-error-200 text-error-700 dark:bg-error-500/10 dark:border-error-500/20 dark:text-error-400"}`}>
                            {statusText}
                        </div>
                    )}

                    <hr className="border-gray-200 dark:border-gray-800 my-6" />

                    <h3 className="font-semibold text-theme-xl text-gray-800 dark:text-white/90 border-b border-gray-100 dark:border-gray-800 pb-3">Keamanan Akun</h3>
                    <form onSubmit={handlePasswordUpdate} className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="text-theme-xs font-semibold text-gray-750 dark:text-gray-300 block">Kata Sandi Saat Ini</label>
                            <input
                                type="password"
                                required
                                value={oldPassword}
                                onChange={(e) => setOldPassword(e.target.value)}
                                className="w-full h-10 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-25 dark:bg-gray-900 px-3 text-theme-xs text-gray-700 dark:text-gray-250 focus:outline-none focus:ring-1 focus:ring-brand-500"
                            />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <label className="text-theme-xs font-semibold text-gray-750 dark:text-gray-300 block">Kata Sandi Baru</label>
                                <input
                                    type="password"
                                    required
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="w-full h-10 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-25 dark:bg-gray-900 px-3 text-theme-xs text-gray-700 dark:text-gray-250 focus:outline-none focus:ring-1 focus:ring-brand-500"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-theme-xs font-semibold text-gray-750 dark:text-gray-300 block">Konfirmasi Kata Sandi Baru</label>
                                <input
                                    type="password"
                                    required
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="w-full h-10 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-25 dark:bg-gray-900 px-3 text-theme-xs text-gray-700 dark:text-gray-250 focus:outline-none focus:ring-1 focus:ring-brand-500"
                                />
                            </div>
                        </div>
                        <div className="flex justify-end pt-2">
                            <button
                                type="submit"
                                disabled={isPwdLoading}
                                className="py-2.5 px-6 bg-brand-500 hover:bg-brand-600 disabled:bg-brand-400 text-white text-theme-xs font-semibold rounded-xl shadow-theme-xs transition flex items-center gap-2"
                            >
                                {isPwdLoading && <span className="h-3 w-3 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                                Perbarui Kata Sandi
                            </button>
                        </div>
                    </form>
                    {pwdStatusText && (
                        <div className={`text-theme-xs p-3 rounded-lg border font-medium ${isPwdSuccess ? "bg-success-50 border-success-200 text-success-700 dark:bg-success-500/10 dark:border-success-500/20 dark:text-success-400" : "bg-error-50 border-error-200 text-error-700 dark:bg-error-500/10 dark:border-error-500/20 dark:text-error-400"}`}>
                            {pwdStatusText}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
