"use client";

import React, { useState, useEffect } from "react";

interface TimelineDay {
  dayNum: string;
  title: string;
  date: string;
  location: string;
  time: string;
  description: string;
  image: string;
  accentColor: string;
}

interface RoomMapping {
  prodi: string;
  ruangan: string;
  gedung: string;
}

const PRODI_ROOMS: RoomMapping[] = [
  { prodi: "D3 Fisioterapi (FISIO)", ruangan: "R. 201 - R. 202", gedung: "Gedung A" },
  { prodi: "D3 Keperawatan (KEP)", ruangan: "R. 203 - R. 204", gedung: "Gedung A" },
  { prodi: "D4 Keselamatan & Kesehatan Kerja (K3)", ruangan: "R. 301 - R. 303", gedung: "Gedung B" },
  { prodi: "D4 Teknologi Laboratorium Medik (TLM)", ruangan: "Lab Medik 1 & 2", gedung: "Gedung C" },
  { prodi: "D4 Pengobat Tradisional (BATTRA)", ruangan: "R. 102", gedung: "Gedung A" },
  { prodi: "D3 Sistem Informasi (SI)", ruangan: "Lab Komputer 1 & 2", gedung: "Gedung C" },
  { prodi: "D4 Teknologi Rekayasa Akselerasi (TRIK)", ruangan: "R. 401 - R. 402", gedung: "Gedung C" },
  { prodi: "D4 Destinasi Pariwisata (DESPAR)", ruangan: "R. 105", gedung: "Gedung B" },
  { prodi: "D3 Manajemen Pemasaran (MP)", ruangan: "R. 205 - R. 206", gedung: "Gedung B" },
  { prodi: "D4 Manajemen Perbankan & Keuangan (MPK)", ruangan: "R. 304 - R. 305", gedung: "Gedung B" },
  { prodi: "D4 Manajemen Perhotelan (MPH)", ruangan: "R. Demo Hotel 1", gedung: "Gedung B" },
  { prodi: "D3 Bahasa Inggris (EDSO)", ruangan: "Lab Bahasa 1", gedung: "Gedung A" },
];

const TIMELINE_DAYS: TimelineDay[] = [
  {
    dayNum: "DAY 01",
    title: "Pra-Acara & Orientasi Ksatria",
    date: "5 Agustus 2026",
    location: "ACC Kampus C, Universitas Airlangga",
    time: "05.00 - 15.00 WIB",
    description:
      "Awal langkah perjuangan para Ksatria Vokasi. Pengenalan nilai-nilai kebanggaan vokasi, orientasi alur kaderisasi, pengenalan pendamping kelompok (PK), serta pembekalan dasar kedisiplinan dan kebersamaan.",
    image: "/assets/DAY 1.JPG",
    accentColor: "#D49B27",
  },
  {
    dayNum: "DAY 02",
    title: "Kaderisasi & Dinamika Kelompok",
    date: "6 Agustus 2026",
    location: "ACC Kampus C, Universitas Airlangga",
    time: "05.00 - 15.00 WIB",
    description:
      "Rangkaian kegiatan inti yang menguji kekompakan, kepemimpinan, dan mental solidaritas antar Ksatria. Meliputi simulasi aksi, materi keorganisasian, dan penguatan persaudaraan antar mahasiswa baru.",
    image: "/assets/DAY 2.JPG",
    accentColor: "#D49B27",
  },
  {
    dayNum: "DAY 03",
    title: "Puncak Inaugurasi & Penutupan",
    date: "7 Agustus 2026",
    location: "ACC Kampus C, Universitas Airlangga",
    time: "05.00 - 15.00 WIB",
    description:
      "Perayaan puncak pengukuhan resmi mahasiswa baru Fakultas Vokasi. Diwarnai dengan pemutaran rekaman perjalanan, persembahan seni, selebrasi kebanggaan, dan penutupan Laskar Vokasi 2026.",
    image: "/assets/DAY 3.JPG",
    accentColor: "#D49B27",
  },
];

export default function TimelineSection() {
  const [isRoomOpen, setIsRoomOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const section = document.getElementById("timeline");
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const totalHeight = rect.height - windowHeight;
      if (totalHeight <= 0) return;

      const scrolled = Math.max(0, Math.min(1, -rect.top / totalHeight));
      setScrollProgress(scrolled);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <section
      id="timeline"
      className="relative w-full bg-[#000000] text-white z-30 overflow-visible flex flex-col items-center py-12"
    >
      {/* Top Hiasan Layer */}
      <div className="absolute top-[-5vw] sm:top-[-11vw] md:top-[-16vw] inset-x-0 w-full pointer-events-none z-30 flex justify-center">
        <img
          src="/assets/hiasan.png"
          alt=""
          className="w-[120%] h-auto object-contain block pointer-events-none max-w-none"
        />
      </div>

      {/* Header Section: TIMELINE LASKAR VOKASI */}
      <div className="relative z-30 flex items-center justify-center gap-3 sm:gap-4 pt-16 sm:pt-24 pb-8 sm:pb-12">
        <h2 className="font-cinzel text-3xl sm:text-5xl md:text-6xl font-bold tracking-wider text-[#D49B27] uppercase leading-none drop-shadow-md">
          TIMELINE
        </h2>
        <img
          src="/assets/LASKARVOKASI.png"
          alt="Laskar Vokasi"
          className="h-8 sm:h-12 md:h-14 w-auto object-contain drop-shadow-md"
        />
      </div>

      {/* 3 Day Fullscreen Alternating Blocks */}
      <div className="relative w-full flex flex-col space-y-12 sm:space-y-24 z-35">
        {/* Central Vertical Connecting Line (Background Track & Scroll Active Fill) */}
        <div className="absolute left-1/2 -translate-x-1/2 top-24 bottom-24 w-1 hidden lg:block z-10 pointer-events-none bg-white/10 rounded-full overflow-hidden">
          <div
            style={{ height: `${scrollProgress * 100}%` }}
            className="w-full bg-[#D49B27] shadow-[0_0_15px_#D49B27] transition-all duration-150 ease-out"
          />
        </div>

        {TIMELINE_DAYS.map((day, index) => {
          const isEven = index % 2 === 0;
          const isDay2 = day.dayNum === "DAY 02";

          // Calculate node active state based on scroll progress thresholds
          const nodeThresholds = [0.15, 0.48, 0.82];
          const isActive = scrollProgress >= nodeThresholds[index];

          return (
            <div
              key={day.dayNum}
              className="min-h-screen flex items-center justify-center py-12 sm:py-20 px-6 sm:px-12 lg:px-20 relative"
            >
              {/* Central Timeline Node (Steady Glow following Scroll) */}
              <div className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 hidden lg:flex flex-col items-center justify-center z-30 pointer-events-none">
                <div
                  className={`w-12 h-12 rounded-full border-2 bg-neutral-950 flex items-center justify-center transition-all duration-500 ${
                    isActive
                      ? "border-[#D49B27] shadow-[0_0_25px_#D49B27] scale-110"
                      : "border-white/20 shadow-none scale-100"
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full transition-all duration-500 ${
                      isActive
                        ? "bg-[#D49B27] shadow-[0_0_10px_#D49B27]"
                        : "bg-white/20"
                    }`}
                  />
                </div>
              </div>

              <div className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0 items-start my-auto">
                {/* Photo Column */}
                <div className={`lg:col-span-5 self-start ${isEven ? "lg:order-1" : "lg:order-3"}`}>
                  <div className="relative rounded-3xl overflow-hidden border border-white/15 shadow-2xl group bg-neutral-900/60 backdrop-blur-md p-3 sm:p-4">
                    <div className="relative aspect-4/3 rounded-2xl overflow-hidden">
                      <img
                        src={day.image}
                        alt={day.title}
                        className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white/90">
                        <span className="text-xs font-bold font-spartan tracking-widest px-3 py-1 rounded-full bg-black/60 border border-white/20">
                          DOKUMENTASI EVENT
                        </span>
                        <span className="text-xs font-semibold font-spartan text-[#D49B27]">
                          LASKAR VOKASI 2026
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Central Spacer Column for Node Clear Space */}
                <div className="hidden lg:block lg:col-span-2 lg:order-2" />

                {/* Text Content Column */}
                <div className={`lg:col-span-5 space-y-6 ${isEven ? "lg:order-3" : "lg:order-1"}`}>
                  {/* Day Badge */}
                  <div className="inline-flex items-center gap-3">
                    <span
                      style={{ color: day.accentColor }}
                      className="text-xs sm:text-sm font-extrabold tracking-widest uppercase font-cinzel px-4 py-1.5 rounded-full bg-black/40 backdrop-blur-xs"
                    >
                      {day.dayNum}
                    </span>
                    <span className="w-12 h-px bg-white/20" />
                  </div>

                  {/* Main Title */}
                  <h3 className="font-cinzel text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-tight">
                    {day.title}
                  </h3>

                  {/* Date, Location & Time Chips */}
                  <div className="flex flex-wrap gap-3 sm:gap-4 font-spartan text-xs sm:text-sm text-white/90">
                    <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10">
                      <svg className="w-4 h-4 text-[#E3A929]" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2z" />
                      </svg>
                      <span className="font-semibold">{day.date}</span>
                    </div>

                    <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10">
                      <svg className="w-4 h-4 text-white/80" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z" />
                      </svg>
                      <span className="font-semibold">{day.time}</span>
                    </div>

                    <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 w-full sm:w-auto">
                      <svg className="w-4 h-4 text-[#E3A929]" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                      </svg>
                      <span className="font-semibold">{day.location}</span>
                    </div>
                  </div>

                  {/* Description Paragraph */}
                  <p className="font-spartan text-base sm:text-lg text-gray-300 leading-relaxed pt-2">
                    {day.description}
                  </p>

                  {/* Special FAQ-style Accordion for Day 2: Lihat Ruangan Prodi Anda */}
                  {isDay2 && (
                    <div className="pt-4 border-t border-white/15">
                      <button
                        onClick={() => setIsRoomOpen(!isRoomOpen)}
                        className="w-full flex items-center justify-between p-4 rounded-2xl bg-neutral-900/90 border border-[#D49B27]/40 hover:border-[#D49B27] transition-all duration-300 group cursor-pointer text-left shadow-lg"
                      >
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 rounded-xl bg-[#D49B27]/20 text-[#D49B27] shrink-0">
                            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                            </svg>
                          </div>
                          <div>
                            <h4 className="font-spartan font-bold text-sm sm:text-base text-white group-hover:text-[#D49B27] transition-colors">
                              Lihat Ruangan Prodi Anda
                            </h4>
                            <p className="text-xs text-gray-400 font-spartan">
                              Klik untuk melihat daftar pembagian ruangan tiap program studi
                            </p>
                          </div>
                        </div>
                        <span className="text-2xl font-bold text-[#D49B27] px-2 shrink-0">
                          {isRoomOpen ? "−" : "+"}
                        </span>
                      </button>

                      {/* Expanded Accordion Content */}
                      {isRoomOpen && (
                        <div className="mt-3 p-4 sm:p-5 rounded-2xl bg-neutral-950/90 border border-white/10 shadow-xl font-spartan">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {PRODI_ROOMS.map((item, pIdx) => (
                              <div
                                key={pIdx}
                                className="p-3 rounded-xl bg-white/5 border border-white/10 flex flex-col justify-between hover:bg-white/10 transition-colors"
                              >
                                <span className="text-xs font-bold text-white leading-snug">
                                  {item.prodi}
                                </span>
                                <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/10 text-[11px]">
                                  <span className="text-[#E3A929] font-semibold">
                                    {item.ruangan}
                                  </span>
                                  <span className="text-gray-400 font-medium">
                                    {item.gedung}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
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
    </section>
  );
}
