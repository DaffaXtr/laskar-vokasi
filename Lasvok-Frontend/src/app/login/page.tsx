"use client";

import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function LoginPage() {
  const { isAuthenticated, user, login, isLoading, error } = useAuthStore();
  const router = useRouter();

  // Redirect jika sudah terautentikasi (Next.js 16 Client-side Fallback)
  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.is_first_login) {
        router.push("/auth/reset-password");
      } else if (!user.is_profile_complete) {
        router.push("/auth/complete-profile");
      } else {
        const dest = user.role === "Admin" ? "/dashboard/admin" : 
                     user.role === "Siber" ? "/dashboard/siber" :
                     user.role === "PK" ? "/dashboard/pk" : "/dashboard/mahasiswa";
        router.push(dest);
      }
    }
  }, [isAuthenticated, user, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-olive/10 text-white p-4">
      <div className="w-full max-w-md rounded-2xl border border-brand-sand/20 bg-black/60 p-8 backdrop-blur-md">
        <h1 className="text-3xl font-bold tracking-tight text-brand-gold text-center mb-2">SIMO Login</h1>
        <p className="text-brand-sand/60 text-center text-sm mb-6">Sistem Manajemen Ospek Laskar Vokasi</p>
        
        <div className="p-4 border border-dashed border-brand-gold/30 rounded-lg bg-brand-gold/5 text-center text-xs text-brand-yellow-light/80">
          Placeholder untuk Form Login (NIM & Password)
        </div>
      </div>
    </div>
  );
}
