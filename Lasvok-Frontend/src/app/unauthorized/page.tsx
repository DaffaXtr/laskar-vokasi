"use client";

import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-950 text-white p-4">
      <div className="w-full max-w-md rounded-2xl border border-brand-red-dark/30 bg-black/60 p-8 text-center space-y-6">
        <h1 className="text-4xl font-extrabold text-brand-red">403</h1>
        <h2 className="text-xl font-bold text-brand-sand">Akses Ditolak (Unauthorized)</h2>
        <p className="text-xs text-brand-sand/60">
          Akun Anda tidak memiliki hak akses (role) yang sesuai untuk membuka halaman ini.
        </p>
        
        <Link 
          href="/login" 
          className="inline-block py-2 px-6 bg-brand-gold hover:bg-brand-yellow-light text-black text-xs font-bold rounded-lg transition"
        >
          Kembali ke Login / Dashboard
        </Link>
      </div>
    </div>
  );
}
