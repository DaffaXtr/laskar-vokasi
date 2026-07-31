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
        question: "Bagaimana jika belum dimasukkan ke dalam grup kelompok atau butuh bantuan?",
        answer:
          "Segera hubungi CP Helpdesk Laskar Vokasi:\n• CP Helpdesk: +62 857-3882-1516 (Defa)\nAtau hubungi Contact Person (CP) Pendamping Kelompok (PK) masing-masing yang tertera pada Guidebook Resmi.",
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
    <section
      id="faq"
      className="relative w-full min-h-screen lg:min-h-0 lg:h-full lg:overflow-y-auto bg-[#761D1D] text-white z-20 pt-28 sm:pt-36 md:pt-44 lg:pt-16 pb-16 sm:pb-24 lg:pb-14 px-6 sm:px-12 lg:px-20 flex flex-col justify-start items-center"
    >
      <div className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start my-auto">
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
              langsung menghubungi panitia melalui WhatsApp!
            </p>
          </div>

          <div className="pt-2 sm:pt-4">
            <a
              href="https://wa.me/6285738821516"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 border-2 border-[#D49B27] bg-[#D49B27]/10 hover:bg-[#D49B27] text-[#D49B27] hover:text-[#761D1D] px-6 py-3 rounded-2xl font-spartan font-bold text-xs sm:text-sm tracking-wider uppercase transition-all duration-300 shadow-md group cursor-pointer"
            >
              <svg className="w-5 h-5 fill-current shrink-0" viewBox="0 0 24 24">
                <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.705 1.754zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-1.007 3.676 3.75-1.009zm11.383-6.945c-.328-.164-1.94-.957-2.24-1.066-.3-.11-.518-.164-.737.164-.219.328-.848 1.066-1.039 1.285-.191.219-.383.246-.711.082s-1.387-.511-2.641-1.629c-.977-.87-1.637-1.945-1.828-2.273-.191-.328-.02-.505.144-.668.148-.147.328-.383.492-.574.164-.191.219-.328.328-.547.11-.219.055-.41-.027-.574-.082-.164-.737-1.777-1.011-2.436-.266-.64-.537-.552-.737-.562l-.629-.01c-.219 0-.574.082-.875.41-.301.328-1.148 1.121-1.148 2.734 0 1.613 1.175 3.172 1.339 3.391.164.219 2.311 3.529 5.599 4.952.781.338 1.39.54 1.865.691.785.249 1.499.214 2.063.13.629-.094 1.94-.793 2.213-1.559.273-.766.273-1.422.191-1.559-.082-.136-.301-.219-.629-.383z"/>
              </svg>
              <span>CP Helpdesk: +62 857-3882-1516 (Defa)</span>
            </a>
          </div>
        </div>

        {/* Right Column: Grouped Interactive Accordions */}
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
