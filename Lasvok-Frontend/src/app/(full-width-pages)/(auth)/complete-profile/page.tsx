"use client";

import { useAuthStore, normalizeUser } from "@/store/authStore";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import Image from "next/image";
import { apiClient } from "@/lib/api/client";
import InputField from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Select from "@/components/form/Select";
import Button from "@/components/ui/button/Button";

const KELOMPOK_OPTIONS = [
    { value: "Kelompok Mendut 1", label: "Mendut 1" },
    { value: "Kelompok Mendut 2", label: "Mendut 2" },
    { value: "Kelompok Mendut 3", label: "Mendut 3" },
    { value: "Kelompok Borobudur 1", label: "Borobudur 1" },
    { value: "Kelompok Prambanan 2", label: "Prambanan 2" },
];

export default function CompleteProfilePage() {
    const { user, updateUser, logout } = useAuthStore();
    const router = useRouter();

    const [whatsapp, setWhatsapp] = useState("");
    const [kelompok, setKelompok] = useState("");
    const [programStudi, setProgramStudi] = useState("");
    const [programStudiOptions, setProgramStudiOptions] = useState<{ value: string; label: string }[]>([]);
    const [photoFile, setPhotoFile] = useState<File | null>(null);
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const [isDragActive, setIsDragActive] = useState(false);
    const [statusMessage, setStatusMessage] = useState<string | null>(null);
    const [isSuccess, setIsSuccess] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [mounted, setMounted] = useState(false);

    React.useEffect(() => {
        setMounted(true);
        const fetchProdi = async () => {
            try {
                const response = await apiClient.get("/mhs/program-studi");
                const list = response.data.data || [];
                const opts = list.map((item: any) => ({
                    value: String(item.id),
                    label: item.name,
                }));
                setProgramStudiOptions(opts);
            } catch (err) {
                console.error("Failed to load program studi options", err);
            }
        };
        fetchProdi();
    }, []);

    React.useEffect(() => {
        if (user) {
            if (user.whatsapp) setWhatsapp(user.whatsapp);
            if (user.group?.name) {
                setKelompok(user.group.name);
            } else if (!kelompok && KELOMPOK_OPTIONS.length > 0) {
                setKelompok(KELOMPOK_OPTIONS[0].value);
            }
            if (user.program_studi_id) {
                setProgramStudi(String(user.program_studi_id));
            }
        }
    }, [user]);

    const getKelompokOptions = () => {
        const baseOptions = [...KELOMPOK_OPTIONS];
        if (user?.group?.name) {
            const exists = baseOptions.some(opt => opt.value === user.group!.name);
            if (!exists) {
                baseOptions.unshift({
                    value: user.group.name,
                    label: user.group.name.startsWith("Kelompok ") ? user.group.name.replace("Kelompok ", "") : user.group.name,
                });
            }
        }
        return baseOptions;
    };

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") setIsDragActive(true);
        else if (e.type === "dragleave") setIsDragActive(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const file = e.dataTransfer.files[0];
            if (file.type.startsWith("image/")) {
                setPhotoFile(file);
                setPhotoPreview(URL.createObjectURL(file));
            } else {
                setIsSuccess(false);
                setStatusMessage("Berkas harus berupa gambar / foto.");
            }
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setPhotoFile(file);
            setPhotoPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatusMessage(null);
        if (!whatsapp.trim()) { setIsSuccess(false); setStatusMessage("Nomor WhatsApp wajib diisi."); return; }
        if (!photoFile) { setIsSuccess(false); setStatusMessage("Wajib mengunggah Pas Foto formal."); return; }

        const isBypass = typeof window !== "undefined" && localStorage.getItem("token") === "mock-access-token";
        if (isBypass) {
            setStatusMessage("Bypass mode: menyimpan profil...");
            setIsSuccess(true);
            setTimeout(() => {
                updateUser({
                    is_profile_complete: true,
                    whatsapp: whatsapp,
                    group: { id: 0, name: kelompok },
                    program_studi_id: Number(programStudi),
                    photo_url: photoPreview || undefined
                });
                setStatusMessage("Profil lengkap! Selamat datang di Laskar Vokasi.");
                setTimeout(() => { router.push("/dashboard/mahasiswa"); }, 1000);
            }, 1200);
            return;
        }

        setIsLoading(true);
        setStatusMessage("Menyimpan data diri...");
        setIsSuccess(true);
        try {
            const mockPhotoUrl = "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150";
            const response = await apiClient.post("/mhs/complete-profile", {
                whatsapp,
                photo_url: mockPhotoUrl,
                program_studi_id: Number(programStudi)
            });
            const { token, user: apiUser } = response.data;
            const normalizedUser = normalizeUser(apiUser);
            localStorage.setItem("token", token);
            localStorage.setItem("user_data", JSON.stringify(normalizedUser));
            document.cookie = `token=${token}; path=/; max-age=604800; SameSite=Lax; Secure`;
            useAuthStore.setState({ user: normalizedUser, accessToken: token, isAuthenticated: true });
            setStatusMessage("Profil lengkap! Selamat datang di Laskar Vokasi.");
            setTimeout(() => { router.push("/dashboard/mahasiswa"); }, 1000);
        } catch (err: any) {
            setIsSuccess(false);
            setStatusMessage(err.response?.data?.message || "Gagal melengkapi data profil.");
        } finally {
            setIsLoading(false);
        }
    };

    const readonlyClass = "w-full h-11 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 px-4 text-theme-sm text-gray-500 dark:text-gray-400 flex items-center cursor-not-allowed";

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950 p-4 select-none">
            <div className="w-full max-w-lg rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-dark p-8 shadow-theme-xl space-y-6">
                <div className="text-center space-y-1">
                    <span className="text-theme-xs tracking-wider font-semibold text-brand-500 uppercase">Langkah Terakhir Onboarding</span>
                    <h1 className="text-title-sm font-semibold text-gray-800 dark:text-white/90">Lengkapi Data Profil</h1>
                    <p className="text-theme-sm text-gray-500 dark:text-gray-400">Isi kontak aktif dan pas foto untuk aktivasi akun.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Photo upload */}
                    <div className="space-y-1.5 flex flex-col items-center">
                        <Label className="self-start">Pas Foto Identitas (3x4 formal) <span className="text-error-500">*</span></Label>
                        <div
                            onDragEnter={handleDrag}
                            onDragOver={handleDrag}
                            onDragLeave={handleDrag}
                            onDrop={handleDrop}
                            className={`w-full max-w-xs border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition relative flex flex-col items-center justify-center min-h-40 ${isDragActive ? "border-brand-500 bg-brand-50 dark:bg-brand-500/10" : "border-gray-200 dark:border-gray-700 hover:border-brand-300 dark:hover:border-brand-500/50 bg-gray-50 dark:bg-gray-800/30"}`}
                        >
                            {photoPreview ? (
                                <div className="relative h-28 w-28 rounded-full overflow-hidden border-2 border-gray-200 dark:border-gray-700">
                                    <Image fill src={photoPreview} alt="Pas Foto Preview" className="object-cover" />
                                    <div onClick={(e) => { e.preventDefault(); e.stopPropagation(); setPhotoFile(null); setPhotoPreview(null); }} className="absolute inset-0 bg-black/60 hover:opacity-100 opacity-0 transition flex items-center justify-center text-[10px] font-medium text-white">
                                        Ganti Foto
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-1 flex flex-col items-center">
                                    <svg className="w-8 h-8 text-gray-300 dark:text-gray-600 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <span className="text-theme-xs text-gray-500 dark:text-gray-400">Letakkan Pas Foto di sini</span>
                                    <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium uppercase font-sans">PNG, JPG atau JPEG</span>
                                </div>
                            )}
                            <input type="file" id="photo-file-selector" accept="image/*" onChange={handleFileChange} className="hidden" />
                            <label htmlFor="photo-file-selector" className="absolute inset-0 cursor-pointer" />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5 flex flex-col">
                            <Label>NIM Mahasiswa</Label>
                            <div className={readonlyClass}><span className="font-mono">{mounted && user?.nim ? user.nim : "..."}</span></div>
                        </div>
                        <div className="space-y-1.5 flex flex-col">
                            <Label>Nama Lengkap</Label>
                            <div className={readonlyClass}><span className="truncate">{mounted && user?.name ? user.name : "..."}</span></div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <Label>Nomor WhatsApp Aktif <span className="text-error-500">*</span></Label>
                            <InputField
                                type="text"
                                placeholder="cth: 08123456789"
                                value={whatsapp}
                                onChange={(e) => setWhatsapp(e.target.value)}
                                disabled={isLoading}
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Program Studi <span className="text-error-500">*</span></Label>
                            <Select
                                key={programStudi}
                                options={programStudiOptions}
                                placeholder={programStudiOptions.length > 0 ? "Pilih Program Studi" : "Memuat..."}
                                defaultValue={programStudi}
                                onChange={(value) => setProgramStudi(value)}
                                className="w-full"
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5 flex flex-col">
                        <Label>Kelompok Bimbingan (PK)</Label>
                        <div className={readonlyClass}>
                            <span className="truncate">
                                {mounted && user?.group?.name ? user.group.name : "-"}
                            </span>
                        </div>
                    </div>

                    {statusMessage && (
                        <div className={`p-3 rounded-xl border text-theme-xs font-medium leading-relaxed ${isSuccess ? "bg-success-50 border-success-200 text-success-700 dark:bg-success-500/10 dark:border-success-500/20 dark:text-success-400" : "bg-error-50 border-error-200 text-error-700 dark:bg-error-500/10 dark:border-error-500/20 dark:text-error-400"}`}>
                            {statusMessage}
                        </div>
                    )}

                    <Button type="submit" className="w-full" size="sm" disabled={isLoading}>
                        {isLoading ? (
                            <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                            "Aktifkan Profil & Masuk Dashboard"
                        )}
                    </Button>

                    <button
                        type="button"
                        onClick={async () => {
                            try {
                                await logout();
                                window.location.href = "/signin";
                            } catch (err) {
                                window.location.href = "/signin";
                            }
                        }}
                        className="w-full mt-2 py-2 text-theme-xs font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition text-center"
                    >
                        Batal & Keluar (Sign Out)
                    </button>
                </form>
            </div>
        </div>
    );
}
