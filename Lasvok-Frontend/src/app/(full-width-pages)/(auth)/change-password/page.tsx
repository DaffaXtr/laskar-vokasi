"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore, normalizeUser } from "@/store/authStore";
import { apiClient } from "@/lib/api/client";
import InputField from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";

export default function ResetPasswordPage() {
    const { user, updateUser, logout } = useAuthStore();
    const router = useRouter();

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [statusMessage, setStatusMessage] = useState<string | null>(null);
    const [isSuccess, setIsSuccess] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [mounted, setMounted] = useState(false);

    React.useEffect(() => {
        setMounted(true);
    }, []);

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
            document.cookie = `token=${token}; path=/; max-age=604800; SameSite=Lax; Secure`;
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
        <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950 p-4 select-none">
            <div className="w-full max-w-lg rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-dark p-8 shadow-theme-xl space-y-6">
                <div className="text-center space-y-1">
                    <span className="text-theme-xs tracking-wider font-semibold text-brand-500 uppercase">Keamanan Akun</span>
                    <h1 className="text-title-sm font-semibold text-gray-800 dark:text-white/90">Ubah Password Wajib</h1>
                    <p className="text-theme-sm text-gray-500 dark:text-gray-400">Harap reset kata sandi default sebelum melanjutkan.</p>
                </div>

                {/* Read-only info */}
                <div className="p-4 bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700 rounded-xl space-y-2 text-theme-sm">
                    <div className="flex justify-between">
                        <span className="text-gray-400 dark:text-gray-500 font-medium text-theme-xs uppercase">Nama</span>
                        <span className="text-gray-700 dark:text-gray-200 font-medium">{mounted && user?.name ? user.name : "..."}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-gray-100 dark:border-gray-700">
                        <span className="text-gray-400 dark:text-gray-500 font-medium text-theme-xs uppercase">NIM</span>
                        <span className="text-gray-500 dark:text-gray-400 font-mono">{mounted && user?.nim ? user.nim : "..."}</span>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <Label>Kata Sandi Baru</Label>
                            <InputField
                                type="password"
                                placeholder="Buat sandi baru..."
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                disabled={isLoading}
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Konfirmasi Sandi Baru</Label>
                            <InputField
                                type="password"
                                placeholder="Ketik ulang sandi..."
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                disabled={isLoading}
                            />
                        </div>
                    </div>

                    {password && confirmPassword && (
                        <div className="flex justify-between items-center text-theme-xs font-medium">
                            <span className="text-gray-400 dark:text-gray-500">Apakah Sandi Cocok?</span>
                            {password === confirmPassword ? (
                                <span className="text-success-600 dark:text-success-400">✓ Cocok</span>
                            ) : (
                                <span className="text-error-600 dark:text-error-400">✗ Belum Cocok</span>
                            )}
                        </div>
                    )}

                    <div className="space-y-2 pt-1">
                        <div className="flex justify-between items-center text-theme-xs font-medium">
                            <span className="text-gray-400 dark:text-gray-500">Kekuatan Sandi</span>
                            <span className={`font-semibold uppercase ${strength.color}`}>{strength.text}</span>
                        </div>
                        <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                            <div className={`h-full transition-all duration-300 ${strength.bar}`} style={{ width: `${pct}%` }} />
                        </div>
                        <div className="grid grid-cols-3 gap-2 pt-1 text-theme-xs">
                            <div className={`p-1.5 border rounded-lg text-center text-[10px] font-medium ${hasMinLength ? "bg-success-50 border-success-200 text-success-700 dark:bg-success-500/10 dark:border-success-500/20 dark:text-success-400" : "bg-gray-50 border-gray-200 text-gray-400 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-500"}`}>Min. 8 Karakter</div>
                            <div className={`p-1.5 border rounded-lg text-center text-[10px] font-medium ${hasNumber ? "bg-success-50 border-success-200 text-success-700 dark:bg-success-500/10 dark:border-success-500/20 dark:text-success-400" : "bg-gray-50 border-gray-200 text-gray-400 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-500"}`}>Ada Angka</div>
                            <div className={`p-1.5 border rounded-lg text-center text-[10px] font-medium ${hasUppercase ? "bg-success-50 border-success-200 text-success-700 dark:bg-success-500/10 dark:border-success-500/20 dark:text-success-400" : "bg-gray-50 border-gray-200 text-gray-400 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-500"}`}>Huruf Kapital</div>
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
                            "Ubah Kata Sandi Sekarang"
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
