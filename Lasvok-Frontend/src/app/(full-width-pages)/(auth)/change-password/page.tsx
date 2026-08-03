"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore, normalizeUser } from "@/store/authStore";
import { apiClient } from "@/lib/api/client";
import InputField from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import BlindboxGacha from "@/components/auth/BlindboxGacha";

export default function ResetPasswordPage() {
    const { user, updateUser, logout } = useAuthStore();
    const router = useRouter();

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [statusMessage, setStatusMessage] = useState<string | null>(null);
    const [isSuccess, setIsSuccess] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [showGacha, setShowGacha] = useState(false);

    React.useEffect(() => {
        setMounted(true);
        if (user?.is_first_login) {
            setShowGacha(true);
        }
    }, [user]);

    const hasMinLength = password.length >= 8;
    const hasNumber = /\D*\d/.test(password);
    const hasUppercase = /[A-Z]/.test(password);

    const getStrengthPercent = () => {
        let count = 0;
        if (password.length > 0) count += 10;
        if (hasMinLength) count += 30;
        if (hasNumber) count += 30;
        if (hasUppercase) count += 30;
        return count;
    };

    const getStrengthLabel = (pct: number) => {
        if (pct === 0) return { text: "Sandi kosong", color: "text-gray-400", bar: "bg-gray-200 dark:bg-gray-800" };
        if (pct < 40) return { text: "Sangat Lemah", color: "text-error-600 dark:text-error-400", bar: "bg-error-500" };
        if (pct < 70) return { text: "Sedang", color: "text-warning-600 dark:text-warning-400", bar: "bg-warning-500" };
        return { text: "Kuat & Aman", color: "text-success-600 dark:text-success-400", bar: "bg-success-500" };
    };

    const pct = getStrengthPercent();
    const strength = getStrengthLabel(pct);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatusMessage(null);
        if (!hasMinLength || !hasNumber || !hasUppercase) {
            setIsSuccess(false);
            setStatusMessage("Sandi harus memenuhi semua kriteria keamanan.");
            return;
        }
        if (password !== confirmPassword) {
            setIsSuccess(false);
            setStatusMessage("Konfirmasi kata sandi tidak cocok.");
            return;
        }
        setIsLoading(true);
        setStatusMessage("Menyimpan kata sandi baru...");
        setIsSuccess(true);
        try {
            const response = await apiClient.post("/mhs/force-reset-password", {
                new_password: password,
                confirm_password: confirmPassword,
            });
            const { token, user: apiUser } = response.data;
            const normalizedUser = normalizeUser(apiUser);
            localStorage.setItem("token", token);
            localStorage.setItem("user_data", JSON.stringify(normalizedUser));
            const isSecure = typeof window !== "undefined" && window.location.protocol === "https:";
            document.cookie = `token=${token}; path=/; max-age=604800; SameSite=Lax${isSecure ? "; Secure" : ""}`;
            useAuthStore.setState({ user: normalizedUser, accessToken: token, isAuthenticated: true });
            setStatusMessage("Sandi berhasil diperbarui! Mengalihkan ke onboarding profil...");
            setTimeout(() => { router.push("/complete-profile"); }, 1000);
        } catch (err: any) {
            setIsSuccess(false);
            setStatusMessage(err.response?.data?.message || "Gagal mengubah kata sandi.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            {showGacha && (
                <BlindboxGacha
                    onComplete={() => setShowGacha(false)}
                />
            )}
            <div className="flex min-h-screen items-center justify-center bg-gray-25 dark:bg-gray-950 p-4 sm:p-6 select-none font-sans">
                <div className="w-full max-w-md rounded-2xl border-t-4 border-t-brand-500 border-x border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-dark p-6 sm:p-8 shadow-theme-xl space-y-6 transition-all duration-300">
                    <div className="text-center space-y-1">
                        <span className="text-[10px] tracking-widest font-bold text-brand-500 dark:text-brand-400 uppercase font-cinzel">Keamanan Akun</span>
                        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white font-cinzel leading-tight tracking-wide">Ubah Password Wajib</h1>
                        <p className="text-theme-xs sm:text-theme-sm text-gray-500 dark:text-gray-400">Harap reset kata sandi default sebelum melanjutkan.</p>
                    </div>

                    {/* Read-only info */}
                    <div className="p-4 bg-brand-25/55 dark:bg-brand-950/20 border-l-4 border-l-brand-red border-y border-r border-gray-200/50 dark:border-gray-800/80 rounded-xl space-y-2 text-theme-sm shadow-inner">
                        <div className="flex justify-between items-center text-xs">
                            <span className="text-gray-400 dark:text-gray-500 font-bold text-[10px] uppercase font-cinzel tracking-wider">Nama</span>
                            <span className="text-gray-800 dark:text-gray-200 font-semibold truncate max-w-[200px]">{mounted && user?.name ? user.name : "..."}</span>
                        </div>
                        <div className="flex justify-between items-center pt-2 border-t border-gray-200/50 dark:border-gray-800 text-xs">
                            <span className="text-gray-400 dark:text-gray-500 font-bold text-[10px] uppercase font-cinzel tracking-wider">NIM</span>
                            <span className="text-gray-700 dark:text-gray-200 font-mono font-bold">{mounted && user?.nim ? user.nim : "..."}</span>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <Label className="text-theme-xs font-semibold text-gray-700 dark:text-gray-300">Kata Sandi Baru</Label>
                                <InputField
                                    type="password"
                                    placeholder="Buat sandi baru..."
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    disabled={isLoading}
                                    className="!h-10 !text-xs"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-theme-xs font-semibold text-gray-700 dark:text-gray-300">Konfirmasi Sandi Baru</Label>
                                <InputField
                                    type="password"
                                    placeholder="Ketik ulang sandi..."
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    disabled={isLoading}
                                    className="!h-10 !text-xs"
                                />
                            </div>
                        </div>

                        {password && confirmPassword && (
                            <div className="flex justify-between items-center text-theme-xs font-medium">
                                <span className="text-gray-400 dark:text-gray-500">Apakah Sandi Cocok?</span>
                                {password === confirmPassword ? (
                                    <span className="text-success-600 dark:text-success-400 font-bold text-[11px]">✓ Cocok</span>
                                ) : (
                                    <span className="text-error-600 dark:text-error-400 font-bold text-[11px]">✗ Belum Cocok</span>
                                )}
                            </div>
                        )}

                        <div className="space-y-2.5 pt-1">
                            <div className="flex justify-between items-center text-theme-xs">
                                <span className="text-gray-400 dark:text-gray-500 font-medium">Kekuatan Sandi</span>
                                <span className={`font-bold text-[10px] uppercase tracking-wider ${strength.color}`}>{strength.text}</span>
                            </div>
                            <div className="w-full h-1.5 bg-gray-150 dark:bg-gray-800 rounded-full overflow-hidden">
                                <div className={`h-full transition-all duration-350 ${strength.bar}`} style={{ width: `${pct}%` }} />
                            </div>
                            <div className="grid grid-cols-3 gap-2 pt-1 text-theme-xs">
                                <div className={`p-1.5 border rounded-xl text-center text-[9px] font-bold flex items-center justify-center gap-1 transition-all ${hasMinLength ? "bg-success-50/80 border-success-200 text-success-700 dark:bg-success-500/10 dark:border-success-500/25 dark:text-success-400" : "bg-gray-50/50 border-gray-200 text-gray-400 dark:bg-gray-800/40 dark:border-gray-700 dark:text-gray-500"}`}>
                                    <span>{hasMinLength ? "✓" : "○"}</span>
                                    <span>Min. 8 Karakter</span>
                                </div>
                                <div className={`p-1.5 border rounded-xl text-center text-[9px] font-bold flex items-center justify-center gap-1 transition-all ${hasNumber ? "bg-success-50/80 border-success-200 text-success-700 dark:bg-success-500/10 dark:border-success-500/25 dark:text-success-400" : "bg-gray-50/50 border-gray-200 text-gray-400 dark:bg-gray-800/40 dark:border-gray-700 dark:text-gray-500"}`}>
                                    <span>{hasNumber ? "✓" : "○"}</span>
                                    <span>Ada Angka</span>
                                </div>
                                <div className={`p-1.5 border rounded-xl text-center text-[9px] font-bold flex items-center justify-center gap-1 transition-all ${hasUppercase ? "bg-success-50/80 border-success-200 text-success-700 dark:bg-success-500/10 dark:border-success-500/25 dark:text-success-400" : "bg-gray-50/50 border-gray-200 text-gray-400 dark:bg-gray-800/40 dark:border-gray-700 dark:text-gray-500"}`}>
                                    <span>{hasUppercase ? "✓" : "○"}</span>
                                    <span>Huruf Kapital</span>
                                </div>
                            </div>
                        </div>

                        {statusMessage && (
                            <div className={`p-3 rounded-xl border text-theme-xs font-semibold leading-relaxed transition-all ${isSuccess ? "bg-success-50/80 border-success-200 text-success-700 dark:bg-success-500/10 dark:border-success-500/20 dark:text-success-400" : "bg-error-50/80 border-error-200 text-error-700 dark:bg-error-500/10 dark:border-error-500/20 dark:text-error-400"}`}>
                                {statusMessage}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full h-11 bg-brand-500 hover:bg-brand-600 active:scale-[98%] text-white font-bold rounded-xl text-theme-sm tracking-wide transition-all shadow-md shadow-brand-500/20 disabled:bg-gray-300 disabled:shadow-none flex items-center justify-center cursor-pointer mt-2"
                        >
                            {isLoading ? (
                                <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                                "Ubah Kata Sandi Sekarang"
                            )}
                        </button>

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
                            className="w-full mt-1.5 py-2 text-theme-xs font-semibold text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition text-center cursor-pointer"
                        >
                            Batal & Keluar (Sign Out)
                        </button>
                    </form>
                </div>
            </div>
        </>
    );
}
