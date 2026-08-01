"use client";

import React from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import ScrollReveal from "@/components/common/ScrollReveal";

interface LogoPhilosophy {
  title: string;
  description: string;
}

const PHILOSOPHIES: LogoPhilosophy[] = [
  {
    title: "HELM SPARTAN",
    description:
      "Helm Spartan melambangkan keberanian, ketangguhan, dan semangat juang yang tinggi. Simbol ini menggambarkan mahasiswa baru Fakultas Vokasi yang siap menghadapi berbagai tantangan selama masa perkuliahan dengan penuh percaya diri dan tidak mudah menyerah",
  },
  {
    title: "TAMENG",
    description:
      "Tameng merupakan simbol perlindungan dan integritas. Elemen ini menggambarkan kemampuan mahasiswa untuk menjaga nilai-nilai moral, etika, dan nama baik Fakultas Vokasi maupun Universitas Airlangga.",
  },
  {
    title: "SANSEKERTA",
    description:
      "Aksara Sansekerta yang terinspirasi dari semboyan Universitas Airlangga ini memiliki makna keberanian, keunggulan, dan kemuliaan. Penggunaan elemen ini menjadi pengingat bahwa mahasiswa diharapkan mampu terus berkembang, berprestasi, dan memberikan manfaat bagi lingkungan sekitar dengan menjunjung tinggi nilai-nilai yang dimiliki Universitas Airlangga.",
  },
  {
    title: "ANGKA 12",
    description:
      "Angka 12 melambangkan usia Fakultas Vokasi Universitas Airlangga yang memasuki tahun ke-12. Angka ini menjadi simbol perjalanan, perkembangan, dan berbagai pencapaian yang telah diraih Fakultas Vokasi dalam mencetak lulusan yang kompeten dan siap menghadapi dunia kerja.",
  },
  {
    title: "ANGKA 3",
    description:
      "Angka 3 melambangkan tiga departemen yang ada di Fakultas Vokasi Universitas Airlangga. Yaitu Departemen Kesehatan, Departemen Bisnis, Departemen Teknik",
  },
  {
    title: "PENA",
    description:
      "Simbol pena memiliki makna sebagai wajah baru PKKMB Fakultas Vokasi yang lebih modern dan penuh semangat untuk terus berkembang.",
  },
];

export default function AboutLasvokPage() {
  return (
    <main
      className="relative w-full min-h-screen text-white overflow-x-hidden pt-28 sm:pt-36 pb-12 sm:pb-16 px-6 sm:px-12 lg:px-20"
      style={{
        background:
          "linear-gradient(135deg, #F59E2B 0%, #FA9D28 45%, #FCD34D 100%)",
      }}
    >
      {/* Floating Header Navbar */}
      <Navbar />

      {/* Top Header & Back Button Container */}
      <ScrollReveal direction="down" delay={100} className="max-w-7xl mx-auto w-full flex items-center justify-between mb-8 sm:mb-12">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-full bg-black/30 hover:bg-black/50 text-white font-spartan font-bold text-xs sm:text-sm backdrop-blur-md border border-white/20 transition-all duration-300 shadow-xl hover:scale-105 group"
        >
          <svg
            className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-1"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
          <span>Kembali ke Beranda</span>
        </Link>
      </ScrollReveal>

      {/* Main Content Grid: Left Logo Graphic & Right Philosophies */}
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start my-auto">
        {/* Left Column: Logo Graphic */}
        <ScrollReveal direction="left" delay={200} className="lg:col-span-5 flex flex-col items-center justify-center lg:sticky lg:top-28">
          <div className="relative group p-4">
            <img
              src="/assets/Logo.webp"
              alt="Logo Laskar Vokasi"
              className="w-full max-w-[340px] sm:max-w-[420px] lg:max-w-[480px] h-auto object-contain drop-shadow-[0_20px_35px_rgba(0,0,0,0.35)] transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        </ScrollReveal>

        {/* Right Column: Philosophy Details */}
        <div className="lg:col-span-7 space-y-6 sm:space-y-8">
          <ScrollReveal direction="up" delay={250}>
            <div className="border-b border-black/10 pb-4 mb-2">
              <h1 className="font-cinzel text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#761D1D] tracking-wider uppercase drop-shadow-xs">
                MAKNA LOGO
              </h1>
              <p className="font-spartan font-bold text-sm sm:text-base text-[#352014] tracking-widest uppercase mt-1">
                FILOSOFI & SIMBOLISME LASKAR VOKASI
              </p>
            </div>
          </ScrollReveal>

          <div className="space-y-6 sm:space-y-7">
            {PHILOSOPHIES.map((item, idx) => (
              <ScrollReveal key={idx} direction="up" delay={300 + idx * 80} className="space-y-1.5">
                <h2 className="font-cinzel text-xl sm:text-2xl font-black text-[#761D1D] tracking-wide uppercase drop-shadow-xs">
                  {item.title}
                </h2>
                <p className="font-spartan text-sm sm:text-base lg:text-lg text-white font-medium leading-relaxed drop-shadow-sm">
                  {item.description}
                </p>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
