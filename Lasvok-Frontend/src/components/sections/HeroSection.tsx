"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { runSafeAnimation } from "@/animations/helper";

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLDivElement | null>(null);
  const fgRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();

    // Satu ScrollTrigger per breakpoint, dipakai bersama oleh semua layer agar
    // tetap sinkron. Nilai berbasis fungsi -> dihitung ulang tiap refresh.
    const trigger = () =>
      ({
        trigger: section,
        start: "top top",
        end: "bottom top",
        scrub: true,
        invalidateOnRefresh: true,
      }) as const;

    // DESKTOP: parallax berlapis penuh.
    mm.add("(min-width: 640px)", () => {
      runSafeAnimation(() => {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: trigger(),
        });

        // Background bergerak TURUN saat scroll -> terasa paling lambat (paling jauh).
        tl.to(bgRef.current, { y: () => section.offsetHeight * 0.2 }, 0)
          // Teks bergerak naik sedikit lebih cepat dari scroll (kedalaman menengah).
          .to(textRef.current, { y: () => section.offsetHeight * -0.12 }, 0)
          // Foreground sengaja hanya bergerak sedikit. Ia adalah penyambung visual
          // ke GateVideoSection yang menimpa hero dari bawah; naik terlalu jauh
          // membuat batas bawah gambarnya terekspos di sela puncak gerbang yang
          // transparan. Kesan "paling cepat" tetap didapat dari selisihnya
          // terhadap background yang turun jauh (total ~17vw).
          .to(fgRef.current, { y: () => section.offsetHeight * -0.04 }, 0);
      });
    });

    // MOBILE: background sengaja DIAM. Di layar potret gambar sudah ter-crop
    // kuat oleh object-cover, sehingga geseran vertikal sekecil apa pun terbaca
    // sebagai efek zoom/melar. Teks memakai nilai y yang sama persis dengan
    // foreground supaya keduanya bergerak sebagai satu bidang.
    mm.add("(max-width: 639.98px)", () => {
      runSafeAnimation(() => {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: trigger(),
        });

        tl.to(
          [textRef.current, fgRef.current],
          { y: () => section.offsetHeight * -0.05 },
          0
        );
      });
    });

    return () => mm.revert();
  }, []);

  // Tinggi section ditentukan oleh gambar yang masih async load,
  // jadi ScrollTrigger perlu menghitung ulang setelah asset siap.
  const handleAssetLoad = () => ScrollTrigger.refresh();

  return (
    <section
      ref={sectionRef}
      className="relative w-full h-svh sm:h-auto overflow-hidden sm:overflow-visible z-10 bg-[#180905]"
    >
      {/* Background Layer (Sky, Sunset, Colosseum) - ONLY Background visual pixels shift up.
          Mobile (<sm): section setinggi layar dan background jadi layer cover penuh.
          Tanpa buffer -20%/+20% lagi: karena di mobile background tidak dianimasikan,
          buffer itu hanya memperbesar tinggi container sehingga object-cover ikut
          memperbesar skala gambar (terbaca sebagai zoom). inset-0 menekan skala
          cover ke titik terkecil yang masih menutup layar. */}
      <div
        ref={bgRef}
        className="absolute inset-0 sm:static sm:inset-auto will-change-transform"
      >
        <img
          src="/assets/Background.webp"
          alt="Hero Background"
          onLoad={handleAssetLoad}
          className="w-full h-full sm:h-auto object-cover block pointer-events-none sm:translate-y-[-12vw] md:translate-y-[-16vw]"
        />
      </div>

      {/* Hero Text Content Overlay Layer - Raised higher up */}
      <div className="absolute inset-0 w-full h-full z-20 flex flex-col justify-center px-6 sm:px-12 md:px-16 lg:px-24 -translate-y-12 lg:-translate-y-24 pointer-events-none">
        <div
          ref={textRef}
          className="pointer-events-auto max-w-4xl space-y-4 sm:space-y-6 will-change-transform"
        >
          {/* Main Title: LASKAR VOKASI 2026 using font-tropika (Larger Font Size).
              tracking-wider dilepas: Tropika Island Int mengandalkan ligatur
              (liga/dlig) untuk menyambung huruf, dan letter-spacing tambahan
              memisahkan pasangan glif sehingga substitusinya tidak terpicu.
              Jarak antar huruf sekarang murni dari kerning bawaan font. */}
          <div className="font-tropika font-normal text-5xl sm:text-7xl md:text-8xl lg:text-[7.5vw] xl:text-[8.5vw] uppercase leading-[0.92] space-y-1">
            <h1
              className="text-[#8B1E1E] drop-shadow-[0_8px_16px_rgba(0,0,0,0.9)]"
              style={{ WebkitTextStroke: "2.5px #D49B27" }}
            >
              LASKAR
            </h1>
            <h1
              className="text-[#8B1E1E] drop-shadow-[0_8px_16px_rgba(0,0,0,0.9)]"
              style={{ WebkitTextStroke: "2.5px #D49B27" }}
            >
              VOKASI 2026
            </h1>
          </div>

          {/* Subtitle */}
          <p className="font-spartan font-semibold text-lg sm:text-2xl md:text-3xl lg:text-4xl text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] tracking-wide">
            Mengabdi Menembus Durasi, Menuju Cita-Cita Negeri
          </p>

          {/* Action Buttons: Main CTA (Wider Width) + Disabled Guidebook Button */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-4 sm:pt-6">
            {/* Main Action Button: SIAP MENJADI KSATRIA (Spacious 290px Banner) */}
            <Link
              href="/signin"
              className="relative inline-flex items-center justify-center group cursor-pointer"
            >
              <svg
                width="290"
                height="54"
                viewBox="0 0 290 54"
                className="w-64 sm:w-72 lg:w-80 h-12 sm:h-14 lg:h-15 drop-shadow-xl transition-transform duration-300 group-hover:scale-105"
              >
                <path
                  d="M 22,2 L 268,2 L 288,27 L 268,52 L 22,52 L 2,27 Z"
                  fill="#761D1D"
                  stroke="#D49B27"
                  strokeWidth="2"
                  className="transition-colors duration-300 group-hover:fill-[#8A2323]"
                />
                <text
                  x="145"
                  y="32"
                  textAnchor="middle"
                  className="font-spartan font-bold text-xs sm:text-sm lg:text-base fill-[#D49B27] group-hover:fill-[#E3A929] uppercase tracking-widest transition-colors select-none"
                >
                  SIAP MENJADI KSATRIA
                </text>
              </svg>
            </Link>

            {/* Secondary Action Button: GUIDEBOOK */}
            <a
              href="https://drive.google.com/file/d/1DpMsLUFTYDdPb0ciimZaIPg8k68l42P_/view?usp=drivesdk"
              target="_blank"
              rel="noopener noreferrer"
              className="relative inline-flex items-center justify-center group cursor-pointer"
            >
              <svg
                width="190"
                height="54"
                viewBox="0 0 190 54"
                className="w-44 sm:w-52 lg:w-56 h-12 sm:h-14 lg:h-15 drop-shadow-xl transition-transform duration-300 group-hover:scale-105"
              >
                <path
                  d="M 18,2 L 172,2 L 188,27 L 172,52 L 18,52 L 2,27 Z"
                  fill="rgba(212, 155, 39, 0.2)"
                  stroke="#D49B27"
                  strokeWidth="2"
                  className="transition-colors duration-300 group-hover:fill-[rgba(212,155,39,0.35)]"
                />
                <text
                  x="95"
                  y="32"
                  textAnchor="middle"
                  className="font-spartan font-bold text-xs sm:text-sm fill-[#D49B27] group-hover:fill-[#E3A929] uppercase tracking-widest transition-colors select-none"
                >
                  GUIDEBOOK
                </text>
              </svg>
            </a>
          </div>
        </div>
      </div>

      {/* Foreground Layer Container - Raised up */}
      <div className="absolute inset-0 w-full h-full pointer-events-none flex items-end translate-y-[-3vw] sm:translate-y-[-5vw] md:translate-y-[-7vw] z-10">
        <div ref={fgRef} className="relative w-full will-change-transform">
          <img
            src="/assets/Frame 1 (3).webp"
            alt="Hero Foreground"
            onLoad={handleAssetLoad}
            className="w-full h-auto object-contain block max-w-none pointer-events-none"
          />
        </div>
      </div>

      {/* Peredam batas bawah section.
          Sengaja DI LUAR wrapper foreground dan tidak ikut parallax: dulu gradient
          ini menempel di dalam fgRef, jadi begitu foreground bergeser naik ia ikut
          naik dan menyisakan strip langit terang di dasar section — itulah garis
          potong yang terlihat antara hero dan GateVideoSection. Dipatok ke dasar
          section, area itu selalu tertutup berapa pun geseran layer di atasnya. */}
      <div className="absolute inset-x-0 bottom-0 h-[30vw] sm:h-[18vw] z-15 pointer-events-none bg-linear-to-b from-transparent via-[#180905] via-45% to-[#180905]" />
    </section>
  );
}
