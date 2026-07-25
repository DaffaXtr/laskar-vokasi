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
    category: "General Info",
    items: [
      {
        id: "gen-1",
        question: "Apa itu Laskar Vokasi 2026?",
        answer:
          "Laskar Vokasi merupakan rangkaian kegiatan kaderisasi resmi Fakultas Vokasi Universitas Airlangga untuk menyambut dan membimbing mahasiswa baru.",
      },
      {
        id: "gen-2",
        question: "Siapa saja yang wajib mengikuti Laskar Vokasi?",
        answer:
          "Seluruh mahasiswa baru Fakultas Vokasi Universitas Airlangga angkatan 2026 wajib mengikuti seluruh alur kegiatan Laskar Vokasi.",
      },
      {
        id: "gen-3",
        question: "Apakah kegiatan ini dipungut biaya?",
        answer:
          "Tidak, seluruh rangkaian kegiatan Laskar Vokasi 2026 diselenggarakan secara gratis tanpa dipungut biaya apapun.",
      },
    ],
  },
  {
    category: "Schedule & Venue",
    items: [
      {
        id: "sch-1",
        question: "Kapan rangkaian acara Laskar Vokasi dilaksanakan?",
        answer:
          "Rangkaian acara Laskar Vokasi akan dilaksanakan sesuai jadwal resmi yang dipublikasikan melalui kanal informasi dan media sosial resmi.",
      },
      {
        id: "sch-2",
        question: "Di mana lokasi pelaksanaan acara?",
        answer:
          "Kegiatan dilaksanakan di lingkungan Kampus Fakultas Vokasi Universitas Airlangga dan area sekitar kampus yang telah ditentukan.",
      },
    ],
  },
  {
    category: "Attendance & Regulations",
    items: [
      {
        id: "att-1",
        question: "Bagaimana jika berhalangan hadir karena sakit?",
        answer:
          "Mahasiswa yang berhalangan hadir wajib mengirimkan surat izin resmi disertai surat keterangan dokter kepada panitia kesiswaan.",
      },
      {
        id: "att-2",
        question: "Aturan dresscode dan perlengkapan apa saja yang harus dibawa?",
        answer:
          "Ketentuan dresscode dan daftar perlengkapan harian dapat dilihat pada seksi Dresscode & Style Guide situs ini.",
      },
    ],
  },
  {
    category: "Groups & Mentors",
    items: [
      {
        id: "grp-1",
        question: "Bagaimana cara mengetahui kelompok dan pendamping kelompok (PK)?",
        answer:
          "Pembagian kelompok dan kontak pendamping kelompok akan diumumkan menjelang pelaksanaan pra-acara melalui grup resmi.",
      },
      {
        id: "grp-2",
        question: "Apa fungsi dari Pendamping Kelompok (PK)?",
        answer:
          "PK bertugas membimbing, memandu, dan membantu setiap Ksatria Vokasi selama mengikuti seluruh alur kegiatan kaderisasi.",
      },
      {
        id: "grp-3",
        question: "Bagaimana cara menghubungi panitia jika mengalami masalah?",
        answer:
          "Anda dapat langsung menghubungi tim panitia melalui tombol Contact Us atau melalui media sosial resmi Laskar Vokasi.",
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
      className="relative w-full min-h-screen bg-[#761D1D] text-white z-20 pt-28 sm:pt-36 md:pt-44 lg:pt-52 pb-16 sm:pb-24 px-6 sm:px-12 lg:px-20 flex flex-col justify-start items-center"
    >
      <div className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start my-auto">
        {/* Left Column: Title, Subtitles, and Contact Button */}
        <div className="lg:col-span-5 space-y-6 sm:space-y-8">
          <h2 className="font-cinzel text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white uppercase leading-tight">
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

        {/* Right Column: Grouped Interactive Accordions */}
        <div className="lg:col-span-7 w-full space-y-8 sm:space-y-10">
          {FAQ_DATA.map((catGroup) => (
            <div key={catGroup.category} className="space-y-3">
              <h3 className="font-spartan font-bold text-lg sm:text-xl text-[#D49B27] tracking-wide">
                {catGroup.category}
              </h3>
              <div className="border-t border-white/20 divide-y divide-white/20">
                {catGroup.items.map((item) => {
                  const isOpen = openId === item.id;
                  return (
                    <div key={item.id} className="py-3 sm:py-4">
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
                        <div className="pt-2 pb-1 text-xs sm:text-sm font-spartan text-white/75 leading-relaxed pr-6">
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
