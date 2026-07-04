"use client";

import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, logout, isAuthenticated } = useAuthStore();
  const router = useRouter();

  // Proteksi client-side tambahan
  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, router]);

  if (!user) return null;

  return (
    <div className="flex h-screen bg-neutral-950 text-white overflow-hidden">
      {/* Sidebar Placeholder */}
      <aside className="w-64 border-r border-brand-sand/10 bg-black/40 flex flex-col p-6">
        <div className="mb-8">
          <span className="text-xl font-bold text-brand-gold">SIMO Laskar Vokasi</span>
          <p className="text-xs text-brand-sand/50">{user.role} Panel</p>
        </div>
        <nav className="flex-1 space-y-2 text-sm text-brand-sand/80">
          <div className="p-3 bg-white/5 rounded-lg text-xs text-brand-sand/70">
            Menu Navigasi Placeholder
          </div>
        </nav>
        <button 
          onClick={() => logout()}
          className="w-full py-2 px-4 rounded-lg bg-brand-red-dark hover:bg-brand-red text-sm font-semibold transition"
        >
          Logout
        </button>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        <header className="h-16 border-b border-brand-sand/10 px-8 flex items-center justify-between bg-black/20">
          <span className="font-semibold text-brand-sand">Selamat Datang, {user.nama}</span>
          <span className="text-xs py-1 px-3 bg-brand-bronze/30 text-brand-yellow-light rounded-full border border-brand-gold/30">
            NIM: {user.nim}
          </span>
        </header>
        <div className="p-8 flex-1">
          {children}
        </div>
      </main>
    </div>
  );
}
