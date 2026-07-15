"use client";

import React, { useState } from "react";
import { useAuthStore } from "@/store/authStore";

interface DevBypassPanelProps {
    onBypassStart: () => void;
    onBypassEnd: (dest: string) => void;
}

export default function DevBypassPanel({ onBypassStart, onBypassEnd }: DevBypassPanelProps) {
    const [showBypassTray, setShowBypassTray] = useState(false);

    const handleBypass = (role: "Mhs-First" | "Mhs-Incomplete" | "Mhs-Done" | "Admin" | "Siber" | "PK") => {
        onBypassStart();
        let mockUser: any = {
            id: 101,
            nim: "23/412345/SV/10203",
            nama: "Daffa Xandro",
            role: "Mhs",
            is_first_login: false,
            is_profile_complete: true,
            no_whatsapp: "6281234567890",
            pas_foto: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150",
            nama_kelompok: "Mendut 3",
            created_at: new Date().toISOString(),
        };

        if (role === "Mhs-First") {
            mockUser.is_first_login = true;
            mockUser.is_profile_complete = false;
            mockUser.nama = "Ahmad Dani";
            mockUser.nim = "23/456781/SV/12345";
        } else if (role === "Mhs-Incomplete") {
            mockUser.is_first_login = false;
            mockUser.is_profile_complete = false;
            mockUser.nama = "Stevano Christian";
            mockUser.nim = "23/419875/SV/10999";
            mockUser.no_whatsapp = "";
            mockUser.pas_foto = "";
        } else if (role === "Admin") {
            mockUser.role = "Admin";
            mockUser.nama = "Budi Admin BPI";
            mockUser.nim = "NIM-991102";
        } else if (role === "Siber") {
            mockUser.role = "Siber";
            mockUser.nama = "Panitia Siber";
            mockUser.nim = "NIM-882203";
        } else if (role === "PK") {
            mockUser.role = "PK";
            mockUser.nama = "Kakak PK Mendut";
            mockUser.nim = "NIM-773304";
        }

        if (typeof window !== "undefined") {
            localStorage.setItem("token", "mock-access-token");
            localStorage.setItem("refresh_token", "mock-refresh-token");
            localStorage.setItem("user_data", JSON.stringify(mockUser));
            document.cookie = "token=mock-access-token; path=/; max-age=604800; SameSite=Lax; Secure";
        }

        useAuthStore.setState({
            user: mockUser,
            accessToken: "mock-access-token",
            refreshToken: "mock-refresh-token",
            isAuthenticated: true,
            isLoading: false,
            error: null,
        });

        let dest = "/dashboard/mahasiswa";
        if (mockUser.role === "Admin") dest = "/dashboard/admin";
        else if (mockUser.role === "Siber") dest = "/dashboard/siber";
        else if (mockUser.role === "PK") dest = "/dashboard/pk";
        else if (mockUser.role === "Mhs") {
            if (mockUser.is_first_login) dest = "/change-password";
            else if (!mockUser.is_profile_complete) dest = "/complete-profile";
        }

        setTimeout(() => {
            onBypassEnd(dest);
        }, 300);
    };

    const bypassBtnClass =
        "py-2.5 px-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-brand-200 dark:hover:border-brand-500/30 rounded-xl text-[10px] font-medium text-left text-gray-600 dark:text-gray-300 transition flex items-center gap-1.5";

    return (
        <div className="pt-4 border-t border-gray-100 dark:border-gray-800 space-y-3">
            <div className="flex justify-between items-center">
                <span className="text-theme-xs text-gray-400 uppercase tracking-widest font-medium">Dev Mode</span>
                <button
                    type="button"
                    onClick={() => setShowBypassTray(!showBypassTray)}
                    className="text-theme-xs text-brand-500 hover:text-brand-600 font-medium transition underline decoration-dashed"
                >
                    {showBypassTray ? "Tutup" : "Pilih Akun Penguji"}
                </button>
            </div>
            {showBypassTray && (
                <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => handleBypass("Mhs-First")} className={bypassBtnClass}>
                        🔑 Mhs: Login Awal
                    </button>
                    <button type="button" onClick={() => handleBypass("Mhs-Incomplete")} className={bypassBtnClass}>
                        📝 Mhs: Isi Profil
                    </button>
                    <button type="button" onClick={() => handleBypass("Mhs-Done")} className={bypassBtnClass}>
                        🎓 Mhs: Dashboard
                    </button>
                    <button type="button" onClick={() => handleBypass("Admin")} className={bypassBtnClass}>
                        🛡️ BPI / Admin
                    </button>
                    <button type="button" onClick={() => handleBypass("Siber")} className={bypassBtnClass}>
                        🔎 Siber Evaluator
                    </button>
                    <button type="button" onClick={() => handleBypass("PK")} className={bypassBtnClass}>
                        🤝 Pendamping PK
                    </button>
                </div>
            )}
        </div>
    );
}
