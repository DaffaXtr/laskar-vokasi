"use client";

import React, { useState } from "react";

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

interface FaqCategory {
  category: string;
  items: FaqItem[];
}

const FAQ_DATA: FaqCategory[] = [
  {
    category: "Umum & Pengenalan",
    items: [
      {
        id: "gen-1",
        question: "Apa itu Laskar Vokasi?",
        answer:
          "Laskar Vokasi 2026 adalah sebutan untuk seluruh mahasiswa baru Fakultas Vokasi Universitas Airlangga sekaligus nama resmi untuk rangkaian kegiatan Pengenalan Kehidupan Kampus bagi Mahasiswa Baru (PKKMB) Fakultas Vokasi 2026.",
      },
      {
        id: "gen-2",
        question: "Apa bedanya Laskar Vokasi dengan Amerta / PPKMB UNAIR?",
        answer:
          "• Amerta / PPKMB UNAIR: Pengenalan kampus skala universitas untuk seluruh mahasiswa baru dari semua fakultas di UNAIR.\n• Laskar Vokasi: Pengenalan kampus skala fakultas yang berfokus pada lingkungan Fakultas Vokasi, budaya akademik, departemen (Kesehatan, Bisnis, Teknik), serta Ormawa Vokasi.",
      },
      {
        id: "gen-3",
        question: "Siapa itu Pendamping Kelompok (PK) di Laskar Vokasi?",
        answer:
          "Pendamping Kelompok (PK) adalah unit panitia yang bertanggung jawab untuk mendampingi, mengarahkan, membimbing, dan mengawasi mahasiswa baru selama seluruh rangkaian PKKMB Laskar Vokasi 2026 berlangsung.",
      },
    ],
  },
  {
    category: "Jadwal & Lokasi",
    items: [
      {
        id: "sch-1",
        question: "Kapan kegiatan Laskar Vokasi dilaksanakan?",
        answer:
          "Kegiatan dilaksanakan selama 3 hari pada 5 – 7 Agustus 2026:\n• Hari ke-1: Rabu, 5 Agustus 2026\n• Hari ke-2: Kamis, 6 Agustus 2026\n• Hari ke-3: Jumat, 7 Agustus 2026",
      },
      {
        id: "sch-2",
        question: "Di mana lokasi pelaksanaan Laskar Vokasi?",
        answer:
          "Lokasi pelaksanaan kegiatan resmi:\n• Hari ke-1: UACC Kampus C, Universitas Airlangga\n• Hari ke-2: Fakultas Vokasi Kampus B, Universitas Airlangga\n• Hari ke-3: UACC Kampus C, Universitas Airlangga",
      },
    ],
  },
  {
    category: "Ketentuan & Kehadiran",
    items: [
      {
        id: "att-1",
        question: "Apakah seluruh rangkaian acara wajib diikuti?",
        answer:
          "Ya, wajib. Setiap peserta wajib mengikuti seluruh rangkaian kegiatan dari pembukaan hingga penutupan. Peserta yang tidak mengikuti kegiatan tanpa alasan sah dinyatakan gugur dan tidak berhak memperoleh sertifikat PKKMB Fakultas Vokasi.",
      },
      {
        id: "att-2",
        question: "Bagaimana jika sakit atau berhalangan hadir karena urusan mendesak?",
        answer:
          "Peserta wajib melapor kepada panitia / Pendamping Kelompok (PK) dengan melampirkan bukti sah (seperti Surat Keterangan Dokter jika sakit). Memalsukan surat izin merupakan pelanggaran berat yang dapat berakibat sanksi pembatalan sertifikat.",
      },
    ],
  },
  {
    category: "Kelompok, Tugas & Informasi Resmi",
    items: [
      {
        id: "grp-1",
        question: "Apa yang harus dilakukan jika mengalami kendala pengerjaan tugas?",
        answer:
          "Peserta berhak meminta penjelasan dan bimbingan kepada Pendamping Kelompok (PK) masing-masing, serta disarankan untuk berdiskusi dan bekerja sama dengan sesama anggota kelompok.",
      },
      {
        id: "grp-2",
        question: "Bagaimana jika belum dimasukkan ke dalam grup kelompok?",
        answer:
          "Segera hubungi Contact Person (CP) Pendamping Kelompok atau panitia resmi Laskar Vokasi. Daftar kontak CP tiap kelompok (Kelompok 1 s.d. 20) dapat dilihat pada Guidebook Resmi.",
      },
      {
        id: "grp-3",
        question: "Di mana saya bisa mendapatkan informasi resmi mengenai penugasan dan jadwal?",
        answer:
          "Informasi resmi dapat diakses melalui Guidebook Resmi Laskar Vokasi 2026, instruksi di grup WhatsApp kelompok via Pendamping Kelompok (PK), serta akun media sosial resmi:\n• Instagram Laskar Vokasi: @laskarvokasiunair\n• Instagram Fakultas & BEM: @vokasiunair & @bemvokasiunair",
      },
    ],
  },
];

export default function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(null);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    // lg+ jadi salah satu lapisan tumpukan sticky, jadi tingginya dikunci ke
    // pembungkus (h-full) dan padding atas yang besar dilepas: padding itu dulu
    // hanya untuk memberi ruang bagi hiasan.png galeri yang menjulur ke bawah,
    // sedangkan pada mode tumpukan section ini justru menutupi galeri.
    // overflow-y-auto cuma katup pengaman kalau satu jawaban akordeon dibuka
    // pada layar laptop pendek — dalam keadaan normal tak ada scrollbar.
    <section
      id="faq"
      className="relative w-full min-h-screen lg:min-h-0 lg:h-full lg:overflow-y-auto bg-[#761D1D] text-white z-20 pt-28 sm:pt-36 md:pt-44 lg:pt-16 pb-16 sm:pb-24 lg:pb-14 px-6 sm:px-12 lg:px-20 flex flex-col justify-start items-center"
    >
      <div className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start my-auto">
        {/* Left Column: Title, Subtitles, and Contact Button */}
        {/* Kolom kiri sengaja diperketat di lg (judul turun satu tingkat,
            jarak antar blok dirapatkan) karena kolom inilah yang menentukan
            tinggi baris grid — tanpa ini isi FAQ tidak muat satu layar di
            laptop 768px. */}
        <div className="lg:col-span-5 space-y-6 sm:space-y-8 lg:space-y-6">
          <h2 className="font-cinzel text-4xl sm:text-5xl font-bold tracking-tight text-white uppercase leading-tight">
            FREQUENTLY<br />
            ASKED <span className="text-[#D49B27]">QUESTIONS</span>
          </h2>

          <div className="space-y-4 font-spartan text-sm sm:text-base text-white/90 leading-relaxed max-w-md">
            <p>
              Punya pertanyaan seputar Laskar Vokasi 2026? Kami sudah merangkum
              jawaban atas pertanyaan-pertanyaan yang paling sering ditanyakan oleh
              para Ksatria Vokasi.
            </p>
            <p>
              Masih bingung atau punya pertanyaan lain? Jangan ragu untuk
              langsung menghubungi panitia!
            </p>
          </div>

          <div className="pt-2 sm:pt-4">
            <a
              href="#contact"
              className="inline-block border-2 border-[#D49B27] text-[#D49B27] hover:bg-[#D49B27] hover:text-[#761D1D] px-8 py-3 rounded-full font-spartan font-bold text-xs sm:text-sm uppercase tracking-widest transition-all duration-300 shadow-md"
            >
              CONTACT US
            </a>
          </div>
        </div>

        {/* Right Column: Grouped Interactive Accordions.
            Di lg+ empat kategori dipecah jadi dua kolom sehingga tinggi kolom
            ini kira-kira separuhnya — itu yang membuat seluruh isi FAQ muat
            dalam satu layar saat jadi lapisan tumpukan. */}
        <div className="lg:col-span-7 w-full space-y-8 sm:space-y-10 lg:space-y-0 lg:grid lg:grid-cols-2 lg:gap-x-8 lg:gap-y-6 lg:content-start">
          {FAQ_DATA.map((catGroup) => (
            <div key={catGroup.category} className="space-y-3 lg:space-y-2">
              <h3 className="font-spartan font-bold text-lg sm:text-xl text-[#D49B27] tracking-wide">
                {catGroup.category}
              </h3>
              <div className="border-t border-white/20 divide-y divide-white/20">
                {catGroup.items.map((item) => {
                  const isOpen = openId === item.id;
                  return (
                    <div key={item.id} className="py-3 sm:py-4 lg:py-2.5">
                      <button
                        onClick={() => toggleItem(item.id)}
                        className="w-full flex items-center justify-between text-left group gap-4 py-1 focus:outline-none"
                      >
                        <span className="font-spartan text-sm sm:text-base font-medium text-white/90 group-hover:text-white transition-colors">
                          {item.question}
                        </span>
                        <span className="text-lg font-bold text-white/80 shrink-0 ml-2">
                          {isOpen ? "−" : "+"}
                        </span>
                      </button>
                      {isOpen && (
                        <div className="pt-2 pb-1 text-xs sm:text-sm font-spartan text-white/75 leading-relaxed pr-6 whitespace-pre-line">
                          {item.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
