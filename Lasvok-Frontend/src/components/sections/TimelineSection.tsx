"use client";

import React, { useState } from "react";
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

const TIMELINE_DAYS: TimelineDay[] = [
  {
    dayNum: "01",
    badge: "DAY 01 · ORIENTASI KSATRIA",
    title: "Pra-Acara & Orientasi Ksatria",
    date: "5 Agustus 2026",
    location: "ACC Kampus C, Universitas Airlangga",
    time: "05.00 - 15.00 WIB",
    description:
      "Awal langkah perjuangan para Ksatria Vokasi. Pengenalan nilai-nilai kebanggaan vokasi, orientasi alur kaderisasi, pengenalan pendamping kelompok (PK), serta pembekalan dasar kedisiplinan dan kebersamaan.",
    image: "/assets/DAY 1.JPG",
  },
  {
    dayNum: "02",
    badge: "DAY 02 · KADERISASI INTI",
    title: "Kaderisasi & Dinamika Kelompok",
    date: "6 Agustus 2026",
    location: "ACC Kampus C, Universitas Airlangga",
    time: "05.00 - 15.00 WIB",
    description:
      "Rangkaian kegiatan inti yang menguji kekompakan, kepemimpinan, dan mental solidaritas antar Ksatria. Meliputi simulasi aksi, materi keorganisasian, dan penguatan persaudaraan antar mahasiswa baru.",
    image: "/assets/DAY 2.JPG",
  },
  {
    dayNum: "03",
    badge: "DAY 03 · PUNCAK INAUGURASI",
    title: "Puncak Inaugurasi & Penutupan",
    date: "7 Agustus 2026",
    location: "ACC Kampus C, Universitas Airlangga",
    time: "05.00 - 15.00 WIB",
    description:
      "Perayaan puncak pengukuhan resmi mahasiswa baru Fakultas Vokasi. Diwarnai dengan pemutaran rekaman perjalanan, persembahan seni, selebrasi kebanggaan, dan penutupan Laskar Vokasi 2026.",
    image: "/assets/DAY 3.JPG",
  },
];

export default function TimelineSection() {
  const [isRoomOpen, setIsRoomOpen] = useState(false);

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

                {/* Day 02 Accordion: Lihat Ruangan Prodi (WITH COMING SOON CONTENT) */}
                {isDay2 && (
                  <div className="relative z-10 pt-3">
                    <button
                      onClick={() => setIsRoomOpen(!isRoomOpen)}
                      className="inline-flex items-center gap-3 text-[#D49B27] hover:text-[#f3b538] font-cinzel font-bold text-sm sm:text-base group cursor-pointer transition-colors duration-300 py-1"
                    >
                      <span>Lihat Ruangan Prodi Anda</span>
                      <svg
                        className={`w-4 h-4 transition-transform duration-300 ${
                          isRoomOpen ? "rotate-90" : "group-hover:translate-x-1"
                        }`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2.5}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    </button>

                    {/* Accordion Content: COMING SOON */}
                    {isRoomOpen && (
                      <div className="mt-3 p-5 sm:p-6 rounded-2xl bg-neutral-950/90 border border-[#D49B27]/40 shadow-2xl font-spartan animate-in fade-in duration-300 space-y-2 max-w-md">
                        <div className="inline-block px-3 py-1 rounded-full bg-[#D49B27]/20 border border-[#D49B27]/50 text-[#D49B27] font-cinzel font-extrabold text-xs tracking-[0.2em] uppercase">
                          COMING SOON
                        </div>
                        <p className="text-xs sm:text-sm text-gray-300 font-medium leading-relaxed pt-1">
                          Informasi pembagian ruangan per Program Studi akan segera diumumkan mendekati pelaksanaan acara.
                        </p>
                      </div>
                    )}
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
    </section>
  );
}
