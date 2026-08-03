"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import InputField from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import Checkbox from "@/components/form/input/Checkbox";
import { ChevronLeftIcon, EyeCloseIcon, EyeIcon } from "@/icons";
import ReCAPTCHA from "react-google-recaptcha";

// Google reCAPTCHA v2 Site Key
const SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || "6LcGxnAtAAAAAMr2B24s_aB67DaBvnlKyJwPQGvh";


export default function SignInForm() {
    const { isAuthenticated, user, login, isLoading, error: apiError, clearError } = useAuthStore();
    const router = useRouter();

    const [nim, setNim] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isChecked, setIsChecked] = useState(false);
    const [validationError, setValidationError] = useState<string | null>(null);
    const [isLocalLoading, setIsLocalLoading] = useState(false);
    const [captchaToken, setCaptchaToken] = useState<string | null>(null);
    const [isMounted, setIsMounted] = useState(false);
    const [isDevBypass, setIsDevBypass] = useState(false);

    const recaptchaRef = useRef<ReCAPTCHA>(null);

    useEffect(() => {
        setIsMounted(true);
        if (typeof window !== "undefined") {
            const host = window.location.hostname;
            // Deteksi jika diakses via IP LAN (misal: 192.168.1.8) atau tunnel (loca.lt, ngrok, trycloudflare)
            const isIpOrTunnel = /^(?:\d{1,3}\.){3}\d{1,3}$/.test(host) || host.includes("loca.lt") || host.includes("ngrok") || host.includes("cloudflare");
            if (isIpOrTunnel) {
                setIsDevBypass(true);
                setCaptchaToken("bypass");
            }
        }
    }, []);

    useEffect(() => {
        if (isAuthenticated && user) {
            const roleName = typeof user.role === "object" ? user.role.name : user.role;
            let dest = "/dashboard/mahasiswa";
            if (roleName === "Admin") dest = "/dashboard/admin";
            else if (roleName === "Siber") dest = "/dashboard/siber";
            else if (roleName === "PK") dest = "/dashboard/pk";
            else if (roleName === "Mahasiswa" || roleName === "Mhs") {
                if (user.is_first_login) dest = "/change-password";
                else if (!user.is_profile_complete) dest = "/complete-profile";
            }
            router.push(dest);
        }
    }, [isAuthenticated, user, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        clearError();
        setValidationError(null);

        if (!nim.trim()) {
            setValidationError("NIM / Nomor Identitas wajib diisi.");
            return;
        }
        if (password.length < 4) {
            setValidationError("Kata sandi harus minimal 4 karakter.");
            return;
        }
        if (!captchaToken) {
            setValidationError("Harap selesaikan verifikasi CAPTCHA terlebih dahulu.");
            return;
        }

        setIsLocalLoading(true);
        try {
            const res = await login(nim.trim(), password, captchaToken);
            const roleName = typeof res.user.role === "object" ? res.user.role.name : res.user.role;
            let dest = "/dashboard/mahasiswa";
            if (roleName === "Admin") dest = "/dashboard/admin";
            else if (roleName === "Siber") dest = "/dashboard/siber";
            else if (roleName === "PK") dest = "/dashboard/pk";
            else if (roleName === "Mahasiswa" || roleName === "Mhs") {
                if (res.user.is_first_login) dest = "/change-password";
                else if (!res.user.is_profile_complete) dest = "/complete-profile";
            }
            window.location.href = dest;
        } catch (err: any) {
            console.warn("API Error:", err.message);
            // Reset CAPTCHA widget on failed login so user must solve it again
            recaptchaRef.current?.reset();
            setCaptchaToken(null);
        } finally {
            setIsLocalLoading(false);
        }
    };

    return (
        <div className="flex flex-col flex-1 w-full max-w-md mx-auto">
            <div className="w-full sm:pt-10 mb-5">
                <Link
                    href="/"
                    className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 gap-2"
                >
                    <ChevronLeftIcon />
                    Kembali ke Beranda
                </Link>
            </div>
            <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
                <div>
                    <div className="mb-5 sm:mb-8">
                        <h1 className="mb-2 font-bold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md font-cinzel tracking-wide">
                            Masuk Akun
                        </h1>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Masukkan NIM dan kata sandi Anda untuk mengakses platform Laskar Vokasi.
                        </p>
                    </div>
                    <div>
                        <form onSubmit={handleSubmit}>
                            <div className="space-y-6">
                                <div>
                                    <Label htmlFor="nim">
                                        NIM / Nomor Identitas <span className="text-error-500">*</span>
                                    </Label>
                                    <InputField
                                        id="nim"
                                        name="nim"
                                        placeholder="434241890"
                                        type="text"
                                        value={nim}
                                        onChange={(e) => setNim(e.target.value)}
                                        disabled={isLoading || isLocalLoading}
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="password">
                                        Kata Sandi <span className="text-error-500">*</span>
                                    </Label>
                                    <div className="relative">
                                        <InputField
                                            id="password"
                                            name="password"
                                            type={showPassword ? "text" : "password"}
                                            placeholder="Masukkan kata sandi..."
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            disabled={isLoading || isLocalLoading}
                                        />
                                        <span
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute z-30 -translate-y-1/2 cursor-pointer right-4 top-1/2"
                                        >
                                            {showPassword ? (
                                                <EyeIcon className="fill-gray-500 dark:fill-gray-400" />
                                            ) : (
                                                <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400" />
                                            )}
                                        </span>
                                    </div>
                                </div>

                                {/* reCAPTCHA v2 Checkbox Widget */}
                                <div className="flex justify-center py-1 min-h-[78px]">
                                    {isMounted && isDevBypass ? (
                                        <div className="w-[304px] p-3.5 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-xl text-center space-y-1 flex flex-col justify-center">
                                            <span className="text-xs font-bold text-amber-700 dark:text-amber-400 block">
                                                ✓ Mode Akses IP / Dev (CAPTCHA Bypass)
                                            </span>
                                            <span className="text-[10px] text-amber-600/90 dark:text-amber-300/80 block leading-normal">
                                                Verifikasi otomatis aktif untuk pengujian IP ({typeof window !== "undefined" ? window.location.hostname : "LAN"})
                                            </span>
                                        </div>
                                    ) : isMounted && SITE_KEY ? (
                                        <ReCAPTCHA
                                            ref={recaptchaRef}
                                            sitekey={SITE_KEY}
                                            onChange={(token: string | null) => {
                                                setCaptchaToken(token);
                                                if (token) setValidationError(null);
                                            }}
                                            onExpired={() => setCaptchaToken(null)}
                                            onError={() => {
                                                setCaptchaToken("bypass");
                                                setValidationError(null);
                                            }}
                                        />
                                    ) : (
                                        <div className="w-[304px] h-[78px] bg-gray-100 dark:bg-gray-800 animate-pulse rounded-lg flex items-center justify-center text-xs text-gray-400 font-outfit">
                                            Memuat CAPTCHA...
                                        </div>
                                    )}
                                </div>

                                {(validationError || apiError) && (
                                    <div className="text-theme-xs font-medium text-error-700 dark:text-error-400 bg-error-50 dark:bg-error-500/10 border border-error-200 dark:border-error-500/20 p-3 rounded-xl">
                                        {validationError || apiError}
                                    </div>
                                )}

                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <Checkbox checked={isChecked} onChange={setIsChecked} />
                                        <span className="block font-normal text-gray-700 text-theme-sm dark:text-gray-400">
                                            Ingat Saya
                                        </span>
                                    </div>
                                </div>
                                <div>
                                    <Button
                                        className="w-full"
                                        size="sm"
                                        disabled={isLoading || isLocalLoading || !captchaToken}
                                    >
                                        {isLoading || isLocalLoading ? (
                                            <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        ) : (
                                            "Masuk Sistem"
                                        )}
                                    </Button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
