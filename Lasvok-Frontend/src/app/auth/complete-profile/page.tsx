"use client";

import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import Image from "next/image";

export default function CompleteProfilePage() {
  const { user, updateUser } = useAuthStore();
  const router = useRouter();

  const [whatsapp, setWhatsapp] = useState("");
  const [kelompok, setKelompok] = useState("Kelompok 5"); // Mock default
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(true);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    if (!whatsapp.trim()) {
      setIsSuccess(false);
      setStatusMessage("Nomor WhatsApp wajib diisi.");
      return;
    }

    if (!photoFile) {
      setIsSuccess(false);
      setStatusMessage("Wajib mengunggah Pas Foto formal.");
      return;
    }

    setStatusMessage("Menghubungi S3 Object Storage untuk tanda tangan digital & mengunggah berkas...");
    setIsSuccess(true);

    setTimeout(() => {
      // Simulate successful upload and activation
      setStatusMessage("Unggah pas foto sukses! Menyimpan data diri lengkap...");

      setTimeout(() => {
        updateUser({
          is_profile_complete: true,
          no_whatsapp: whatsapp,
          nama_kelompok: kelompok,
          pas_foto: photoPreview || undefined
        });

        setStatusMessage("Profil lengkap! Selamat datang di Laskar Vokasi.");

        setTimeout(() => {
          router.push("/dashboard/mahasiswa");
        }, 1000);
      }, 1200);
    }, 1500);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-neutral-900 via-neutral-950 to-black text-white p-4 select-none relative overflow-hidden">

      {/* Background grid overlays */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px] pointer-events-none" />

      <div className="w-full max-w-lg rounded-2xl border border-brand-sand/15 bg-neutral-900/40 p-8 backdrop-blur-xl space-y-6 shadow-2xl relative z-10 animate-fade-in">

        <div className="text-center space-y-1">
          <span className="text-[10px] tracking-[0.2em] font-extrabold text-brand-orange uppercase">LANGKAH TERAKHIR ONBOARDING</span>
          <h1 className="text-2xl font-black tracking-tight text-white">LENGKAPI DATA PROFIL</h1>
          <p className="text-xs text-neutral-400">Isi kontak aktif dan pas foto maba untuk aktivasi akun dashboard.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Pas Foto Upload Drag and Drop box */}
          <div className="space-y-1.5 flex flex-col items-center">
            <label className="text-[10px] uppercase font-bold text-neutral-400 block tracking-wider self-start">Pas Foto Identitas (Pas Foto 3x4 formal)</label>

            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`w-full max-w-xs border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition relative flex flex-col items-center justify-center min-h-40 ${isDragActive ? "border-brand-gold bg-brand-gold/5" : "border-brand-sand/10 hover:border-brand-orange/30 bg-neutral-950/20"
                }`}
            >
              {photoPreview ? (
                <div className="relative h-28 w-28 rounded-full overflow-hidden border border-brand-sand/20 bg-neutral-950">
                  <Image
                    fill
                    src={photoPreview}
                    alt="Pas Foto Preview"
                    className="object-cover"
                  />
                  <div
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setPhotoFile(null);
                      setPhotoPreview(null);
                    }}
                    className="absolute inset-0 bg-black/60 hover:opacity-100 opacity-0 transition flex items-center justify-center text-[10px] font-bold text-red-400"
                  >
                    Ganti Foto
                  </div>
                </div>
              ) : (
                <div className="space-y-1 flex flex-col items-center">
                  <svg className="w-8 h-8 text-neutral-500 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-xs text-neutral-300">Letakkan Pas Foto Anda di sini</span>
                  <span className="text-[9px] text-neutral-500 font-bold uppercase">PNG, JPG atau JPEG</span>
                </div>
              )}

              <input
                type="file"
                id="photo-file-selector"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <label htmlFor="photo-file-selector" className="absolute inset-0 cursor-pointer" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* NIM read-only */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold text-neutral-400 block tracking-wider">Nomor Induk Mahasiswa (NIM)</label>
              <div className="w-full h-11 rounded-xl border border-brand-sand/5 bg-neutral-950/20 px-4 text-xs text-neutral-500 font-mono flex items-center">
                {user?.nim || "23/419875/SV/10999"}
              </div>
            </div>

            {/* Nama Lengkap read-only */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold text-neutral-400 block tracking-wider">Nama Lengkap</label>
              <div className="w-full h-11 rounded-xl border border-brand-sand/5 bg-neutral-950/20 px-4 text-xs text-neutral-500 flex items-center truncate">
                {user?.nama || "Stevano Christian"}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* WhatsApp input */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold text-neutral-400 block tracking-wider">Nomor WhatsApp Aktif</label>
              <input
                type="text"
                required
                placeholder="cth: 08123456789"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="w-full h-11 rounded-xl border border-brand-sand/10 bg-neutral-950/30 px-4 text-xs text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-brand-gold transition"
              />
            </div>

            {/* Kelompok select */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold text-neutral-400 block tracking-wider">Kelompok Bimbingan (PK)</label>
              <select
                value={kelompok}
                onChange={(e) => setKelompok(e.target.value)}
                className="w-full h-11 rounded-xl border border-brand-sand/10 bg-neutral-950/30 px-3 text-xs text-neutral-300 focus:outline-none transition"
              >
                <option value="Kelompok Mendut 1">Mendut 1</option>
                <option value="Kelompok Mendut 2">Mendut 2</option>
                <option value="Kelompok Mendut 3">Mendut 3</option>
                <option value="Kelompok Borobudur 1">Borobudur 1</option>
                <option value="Kelompok Prambanan 2">Prambanan 2</option>
              </select>
            </div>
          </div>

          {statusMessage && (
            <div className={`p-3 rounded-xl border text-[11px] font-bold leading-relaxed ${isSuccess ? "bg-green-500/10 border-green-500/30 text-green-400" : "bg-red-500/10 border-red-500/20 text-red-400"
              }`}>
              {statusMessage}
            </div>
          )}

          <button
            type="submit"
            className="w-full h-11 bg-brand-orange hover:bg-brand-orange/90 text-black text-xs font-bold rounded-xl transition"
          >
            Aktifkan Profil & Masuk Dashboard
          </button>
        </form>

      </div>
    </div>
  );
}
