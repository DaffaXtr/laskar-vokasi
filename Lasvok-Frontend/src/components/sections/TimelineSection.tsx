"use client";

import React, { useState, useEffect } from "react";
import ScrollReveal from "@/components/common/ScrollReveal";

interface TimelineDay {
  dayNum: string;
  badge: string;
  title: string;
  date: string;
  location: string;
  time: string;
  description: string;
  image: string;
}

interface HimaRoomItem {
  no: number;
  room: string;
  prodi: string;
}

interface BemBlmRoomItem {
  room: string;
  group: string;
}

const TIMELINE_DAYS: TimelineDay[] = [
  {
    dayNum: "01",
    badge: "DAY 01 · ORIENTASI AKADEMIK",
    title: "Orientasi Akademik & Keilmuan",
    date: "5 Agustus 2026",
    location: "ACC Kampus C, Universitas Airlangga",
    time: "05.00 - 15.00 WIB",
    description:
      "Langkah awal dalam menyambut ruang lingkup dan atmosfer akademik Fakultas Vokasi. Momen ini menjadi jembatan bagi mahasiswa baru untuk mengenali arah keilmuan, nilai-nilai dasar kampus, serta lanskap profesionalitas yang akan dibentuk bersama para pimpinan dan praktisi sejak hari pertama.",
    image: "/images/ACC-1.png",
  },
  {
    dayNum: "02",
    badge: "DAY 02 · HARMONI PRODI & ORGANISASI",
    title: "Harmoni Program Studi & Keorganisasian",
    date: "6 Agustus 2026",
    location: "Fakultas Vokasi Kampus B, Universitas Airlangga",
    time: "05.00 - 15.00 WIB",
    description:
      "Eksplorasi mendalam untuk memahami identitas program studi serta dinamika kehidupan kampus. Hari kedua dirancang untuk mempererat rasa memiliki terhadap rumpun keahlian masing-masing, sekaligus membuka ruang kolaborasi melalui wadah pergerakan dan organisasi mahasiswa di Fakultas Vokasi.",
    image: "/images/vokasi.png",
  },
  {
    dayNum: "03",
    badge: "DAY 03 · PUNCAK INAUGURASI",
    title: "Puncak Inaugurasi & Selebrasi Vokasi",
    date: "7 Agustus 2026",
    location: "ACC Kampus C, Universitas Airlangga",
    time: "05.00 - 15.00 WIB",
    description:
      "Momen puncak yang mempertemukan seluruh elemen Fakultas Vokasi dalam satu selebrasi besar. Diwarnai dengan panggung ekspresi, ruang inspirasi, dan apresiasi seni, hari ini dirancang sebagai titik awal yang berkesan sebelum melangkah lebih jauh di dunia perkuliahan.",
    image: "/images/ACC-1.png",
  },
];

const HIMA_ROOMS: HimaRoomItem[] = [
  { no: 1, room: "A-205", prodi: "D-3 Bahasa Inggris" },
  { no: 2, room: "A-206", prodi: "D4 Manajemen Perhotelan" },
  { no: 3, room: "A-301", prodi: "D4 Destinasi Pariwisata" },
  { no: 4, room: "A-302", prodi: "D-3 Akuntansi" },
  { no: 5, room: "A-303, A-304", prodi: "D4 Manajemen Perkantoran Digital" },
  { no: 6, room: "A-207, A-208", prodi: "D4 Perbankan dan Keuangan" },
  { no: 7, room: "A-AULA", prodi: "D4 Teknologi Radiologi Pencitraan" },
  { no: 8, room: "C-202", prodi: "D4 Teknologi Veteriner" },
  { no: 9, room: "C-201", prodi: "D4 Fisioterapi" },
  { no: 10, room: "C-204", prodi: "D4 Kearsipan dan Informasi Digital" },
  { no: 11, room: "C-317", prodi: "D4 Teknologi Rekayasa Instrumentasi dan Kontrol" },
  { no: 12, room: "C-207", prodi: "D4 Manajemen Komunikasi Pemasaran" },
  { no: 13, room: "C-301-302", prodi: "D4 Teknologi Laboratorium Medis" },
  { no: 14, room: "C-315, C-316", prodi: "D4 Teknik Informatika" },
  { no: 15, room: "C-304, C-306", prodi: "D3 Perpajakan" },
  { no: 16, room: "C-206, C-208", prodi: "D3 Keperawatan" },
  { no: 17, room: "C-309", prodi: "D4 Teknologi Kesehatan Gigi" },
  { no: 18, room: "C-310", prodi: "D4 Pengobatan Tradisional" },
  { no: 19, room: "C-AULA", prodi: "D4 Keselamatan dan Kesehatan Kerja" },
];

const BEM_BLM_ROOMS: BemBlmRoomItem[] = [
  { room: "A-205", group: "Kelompok 1: Manokwari Menari" },
  { room: "A-206", group: "Kelompok 2: Sentani Menanti" },
  { room: "A-301", group: "Kelompok 3: Bingkai Mentawai, Kelompok 4: Berirama Bima" },
  { room: "A-302", group: "Kelompok 5: Mappi Berapi, Kelompok 6: Teriak Biak" },
  { room: "A-303", group: "Kelompok 7: Fakfak Beranjak" },
  { room: "A-207", group: "Kelompok 8: Menyongsong Sorong" },
  { room: "A-208", group: "Kelompok 9: Bersinar Tanimbar" },
  { room: "A-AULA", group: "Kelompok 10: Senja Mimika, Kelompok 11: Lentera Lembata, Kelompok 12: Sorai Waisai" },
  { room: "C-202", group: "Kelompok 13: Maybrat Hebat" },
  { room: "C-204", group: "Kelompok 14: Harmoni Halmahera" },
  { room: "C-205", group: "Kelompok 15: Terikat Asmat" },
  { room: "C-207", group: "Kelompok 16: Asa Jayapura" },
  { room: "C-301-302", group: "Kelompok 17: Senada Ngada, Kelompok 18: Galang Galela" },
  { room: "C-AULA", group: "Kelompok 19: Mengukir Samosir, Kelompok 20: Kilau Kaimana" },
];

export default function TimelineSection() {
  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
  const [activeSession, setActiveSession] = useState<"hima" | "bem_blm">("hima");
  const [searchQuery, setSearchQuery] = useState("");

  // Lock body scroll when modal is open
  useEffect(() => {
    if (isRoomModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isRoomModalOpen]);

  // Filter HIMA rooms based on query
  const filteredHimaRooms = HIMA_ROOMS.filter(
    (item) =>
      item.prodi.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.room.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Filter BEM & BLM rooms based on query
  const filteredBemBlmRooms = BEM_BLM_ROOMS.filter(
    (item) =>
      item.group.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.room.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <section
      id="timeline"
      className="relative w-full bg-[#000000] text-white z-30 overflow-visible flex flex-col items-center py-16 sm:py-24"
    >
      {/* Top Hiasan Layer */}
      <div className="absolute top-[-5vw] sm:top-[-11vw] md:top-[-16vw] inset-x-0 w-full pointer-events-none z-30 flex justify-center">
        <img
          src="/assets/hiasan.png"
          alt=""
          className="w-[120%] h-auto object-contain block pointer-events-none max-w-none"
        />
      </div>

      {/* Header Section */}
      <ScrollReveal direction="down" delay={100} className="relative z-30 flex flex-col sm:flex-row items-center justify-center text-center gap-2 sm:gap-4 pt-12 sm:pt-20 pb-12 sm:pb-20 max-w-7xl mx-auto px-6">
        <h2 className="font-cinzel text-3xl sm:text-5xl md:text-6xl font-bold tracking-wider text-[#D49B27] uppercase leading-none drop-shadow-md">
          TIMELINE
        </h2>
        <img
          src="/assets/LASKARVOKASI.png"
          alt="Laskar Vokasi"
          className="h-10 sm:h-12 md:h-14 w-auto object-contain drop-shadow-md"
        />
      </ScrollReveal>

      {/* Timeline Items */}
      <div className="relative w-full max-w-7xl mx-auto px-6 sm:px-12 space-y-24 sm:space-y-36 z-35">
        {TIMELINE_DAYS.map((day, index) => {
          const isEven = index % 2 === 0;
          const isDay2 = day.dayNum === "02";

          return (
            <ScrollReveal
              key={day.dayNum}
              direction={isEven ? "left" : "right"}
              delay={150}
              className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center"
            >
              {/* Image Column */}
              <div className={`lg:col-span-5 ${isEven ? "lg:order-1" : "lg:order-2"}`}>
                <div className="relative">
                  {/* Ambient gold glow */}
                  <div className="absolute -inset-1.5 rounded-3xl bg-gradient-to-r from-[#D49B27]/25 to-amber-500/10 blur-xl opacity-60 pointer-events-none" />

                  <div className="relative rounded-3xl overflow-hidden border border-white/15 bg-neutral-950/80 backdrop-blur-sm shadow-2xl">
                    <div className="relative aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/5] overflow-hidden">
                      <img
                        src={day.image}
                        alt={day.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20 opacity-80" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Text Content Column */}
              <div className={`lg:col-span-7 space-y-5 relative ${isEven ? "lg:order-2" : "lg:order-1"}`}>
                {/* Giant Translucent Background Step Number */}
                <div className="relative">
                  <span className="absolute -top-10 sm:-top-16 -left-3 sm:-left-6 font-cinzel text-7xl sm:text-9xl lg:text-[160px] font-extrabold text-white/[0.08] select-none leading-none pointer-events-none z-0">
                    {day.dayNum}
                  </span>

                  {/* Subhead / Category Badge */}
                  <div className="relative z-10 flex items-center gap-3 pt-2 sm:pt-4">
                    <span className="w-8 sm:w-12 h-[2px] bg-[#D49B27]" />
                    <span className="font-cinzel text-xs sm:text-sm font-bold tracking-[0.25em] text-[#D49B27] uppercase">
                      {day.badge}
                    </span>
                  </div>
                </div>

                {/* Main Headline */}
                <h3 className="relative z-10 font-cinzel text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-[1.2]">
                  {day.title}
                </h3>

                {/* Metadata Row (Date, Time, Location) */}
                <div className="relative z-10 flex flex-wrap gap-2.5 sm:gap-3 text-xs sm:text-sm font-spartan text-gray-300 pt-1">
                  <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white/5 border border-white/10 backdrop-blur-xs">
                    <svg className="w-4 h-4 text-[#D49B27]" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2z" />
                    </svg>
                    <span className="font-medium text-white/90">{day.date}</span>
                  </div>

                  <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white/5 border border-white/10 backdrop-blur-xs">
                    <svg className="w-4 h-4 text-[#D49B27]" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z" />
                    </svg>
                    <span className="font-medium text-white/90">{day.time}</span>
                  </div>

                  <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white/5 border border-white/10 backdrop-blur-xs">
                    <svg className="w-4 h-4 text-[#D49B27]" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                    </svg>
                    <span className="font-medium text-white/90">{day.location}</span>
                  </div>
                </div>

                {/* Description Paragraph */}
                <p className="relative z-10 font-spartan text-sm sm:text-base lg:text-lg text-gray-300/90 leading-relaxed pt-2">
                  {day.description}
                </p>

                {/* Day 02 Button: Lihat Ruangan Sesi HIMA & BEM/BLM */}
                {isDay2 && (
                  <div className="relative z-10 pt-3">
                    <button
                      onClick={() => setIsRoomModalOpen(true)}
                      className="inline-flex items-center gap-3 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D49B27] to-[#b37f1b] hover:from-[#f3b538] hover:to-[#d49b27] text-neutral-950 font-cinzel font-bold text-xs sm:text-sm tracking-wider uppercase shadow-lg hover:shadow-[#D49B27]/30 transition-all duration-300 group cursor-pointer"
                    >
                      <span>Lihat Ruangan Sesi HIMA & BEM / BLM</span>
                      <svg
                        className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2.5}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    </button>
                  </div>
                )}
              </div>
            </ScrollReveal>
          );
        })}
      </div>

      {/* Bottom Hiasan Layer */}
      <div className="absolute bottom-[-6vw] sm:bottom-[-10vw] md:bottom-[-14vw] inset-x-0 w-full pointer-events-none z-30 flex justify-center">
        <img
          src="/assets/hiasan.png"
          alt=""
          className="w-[120%] h-auto object-contain block pointer-events-none max-w-none"
        />
      </div>

      {/* MODAL DIALOG: Pembagian Ruangan 2 Sesi */}
      {isRoomModalOpen && (
        <div
          className="fixed inset-0 h-screen w-screen z-[100] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 pt-24 sm:pt-28 pb-6 overflow-hidden animate-in fade-in duration-300"
          onClick={() => setIsRoomModalOpen(false)}
        >
          <div
            className="relative w-full max-w-4xl h-[72vh] sm:h-[75vh] bg-neutral-950 border border-[#D49B27]/40 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden font-spartan flex flex-col my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 sm:p-6 border-b border-white/10 bg-gradient-to-r from-neutral-900 via-neutral-950 to-neutral-900 shrink-0">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#D49B27] animate-pulse" />
                  <span className="font-cinzel text-xs font-bold tracking-widest text-[#D49B27] uppercase">
                    DAY 02 · HARMONI PRODI & ORGANISASI
                  </span>
                </div>
                <h3 className="font-cinzel text-lg sm:text-2xl font-bold text-white tracking-wide">
                  Pembagian Ruangan Sesi Day 2
                </h3>
              </div>

              <button
                onClick={() => setIsRoomModalOpen(false)}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white border border-white/10 transition cursor-pointer"
                aria-label="Tutup modal"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Session Tabs & Search Bar Container */}
            <div className="p-5 sm:p-6 border-b border-white/10 bg-neutral-950/80 space-y-4 shrink-0">
              {/* Tab Switcher */}
              <div className="grid grid-cols-2 gap-2 p-1.5 bg-neutral-900 border border-white/10 rounded-2xl">
                <button
                  onClick={() => {
                    setActiveSession("hima");
                    setSearchQuery("");
                  }}
                  className={`py-2.5 px-4 rounded-xl font-cinzel text-xs sm:text-sm font-bold tracking-wider uppercase transition-all duration-300 cursor-pointer ${
                    activeSession === "hima"
                      ? "bg-gradient-to-r from-[#D49B27] to-[#b37f1b] text-neutral-950 shadow-md"
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  Sesi HIMA (Per Prodi)
                </button>

                <button
                  onClick={() => {
                    setActiveSession("bem_blm");
                    setSearchQuery("");
                  }}
                  className={`py-2.5 px-4 rounded-xl font-cinzel text-xs sm:text-sm font-bold tracking-wider uppercase transition-all duration-300 cursor-pointer ${
                    activeSession === "bem_blm"
                      ? "bg-gradient-to-r from-[#D49B27] to-[#b37f1b] text-neutral-950 shadow-md"
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  Sesi BEM & BLM (Per Kelompok)
                </button>
              </div>

              {/* Search Bar */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    activeSession === "hima"
                      ? "Cari nama Program Studi atau Ruangan (contoh: Informatika, A-205)..."
                      : "Cari Nomor Kelompok atau Ruangan (contoh: Kelompok 5, C-AULA)..."
                  }
                  className="w-full pl-10 pr-4 py-2.5 bg-neutral-900/90 border border-white/15 focus:border-[#D49B27] rounded-xl text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#D49B27] transition"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-xs text-gray-400 hover:text-white"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Modal Body: Table Content */}
            <div className="p-5 sm:p-6 overflow-y-auto flex-1 custom-scrollbar">
              {activeSession === "hima" ? (
                /* TAB 1: SESI HIMA (Per Prodi) */
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span>
                      Menampilkan <strong className="text-[#D49B27]">{filteredHimaRooms.length}</strong> dari 19 Program Studi
                    </span>
                    <span className="hidden sm:inline text-gray-500">
                      Gedung A & Gedung C Kampus Vokasi
                    </span>
                  </div>

                  <div className="rounded-2xl border border-white/10 overflow-hidden bg-neutral-900/50">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-white/10 bg-neutral-900 text-xs font-cinzel tracking-wider text-[#D49B27] uppercase">
                            <th className="py-3 px-4 w-12 text-center">No</th>
                            <th className="py-3 px-4">Ruang / Gedung</th>
                            <th className="py-3 px-4">Program Studi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 text-xs sm:text-sm text-gray-300">
                          {filteredHimaRooms.length > 0 ? (
                            filteredHimaRooms.map((item) => (
                              <tr key={item.no} className="hover:bg-white/[0.03] transition">
                                <td className="py-3 px-4 text-center font-mono text-gray-500">{item.no}</td>
                                <td className="py-3 px-4">
                                  <span className="inline-block px-3 py-1 rounded-lg bg-[#D49B27]/15 border border-[#D49B27]/30 text-[#D49B27] font-mono font-bold text-xs tracking-wide whitespace-nowrap">
                                    {item.room}
                                  </span>
                                </td>
                                <td className="py-3 px-4 font-medium text-white/90">{item.prodi}</td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan={3} className="py-8 text-center text-gray-500 text-xs sm:text-sm">
                                Tidak ada Program Studi atau Ruangan yang sesuai dengan kata kunci "{searchQuery}".
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ) : (
                /* TAB 2: SESI BEM & BLM (Per Kelompok) */
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span>
                      Menampilkan <strong className="text-[#D49B27]">{filteredBemBlmRooms.length}</strong> lokasi ruangan kelompok (Kelompok 1 - 20)
                    </span>
                    <span className="hidden sm:inline text-gray-500">
                      Gedung A & Gedung C Kampus Vokasi
                    </span>
                  </div>

                  <div className="rounded-2xl border border-white/10 overflow-hidden bg-neutral-900/50">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-white/10 bg-neutral-900 text-xs font-cinzel tracking-wider text-[#D49B27] uppercase">
                            <th className="py-3 px-4 w-40">Ruang / Gedung</th>
                            <th className="py-3 px-4">Daftar Kelompok</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 text-xs sm:text-sm text-gray-300">
                          {filteredBemBlmRooms.length > 0 ? (
                            filteredBemBlmRooms.map((item, idx) => (
                              <tr key={idx} className="hover:bg-white/[0.03] transition">
                                <td className="py-3 px-4">
                                  <span className="inline-block px-3 py-1 rounded-lg bg-[#D49B27]/15 border border-[#D49B27]/30 text-[#D49B27] font-mono font-bold text-xs tracking-wide whitespace-nowrap">
                                    {item.room}
                                  </span>
                                </td>
                                <td className="py-3 px-4 font-semibold text-white/90">{item.group}</td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan={2} className="py-8 text-center text-gray-500 text-xs sm:text-sm">
                                Tidak ada Kelompok atau Ruangan yang sesuai dengan kata kunci "{searchQuery}".
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 sm:p-5 border-t border-white/10 bg-neutral-900/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-400 shrink-0">
              <span className="text-center sm:text-left text-gray-400">
                💡 Harap hadir tepat waktu sesuai lokasi ruangan dan jadwal sesi masing-masing.
              </span>
              <button
                onClick={() => setIsRoomModalOpen(false)}
                className="py-2 px-5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-cinzel font-bold text-xs uppercase transition cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
