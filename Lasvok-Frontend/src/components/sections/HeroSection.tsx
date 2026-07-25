"use client";

import React from "react";

export default function HeroSection() {
  return (
    <section className="relative w-full overflow-visible z-10 bg-[#180905]">
      {/* Background Layer (Sky, Sunset, Colosseum) - ONLY Background visual pixels shift up */}
      <img
        src="/assets/Background.png"
        alt="Hero Background"
        className="w-full h-auto block pointer-events-none -translate-y-[8vw] sm:-translate-y-[12vw] md:-translate-y-[16vw]"
      />

      {/* Hero Text Content Overlay Layer - Raised higher up */}
      <div className="absolute inset-0 w-full h-full z-20 flex flex-col justify-center px-6 sm:px-12 md:px-16 lg:px-24 -translate-y-12 sm:-translate-y-18 lg:-translate-y-24 pointer-events-none">
        <div className="pointer-events-auto max-w-4xl space-y-4 sm:space-y-6">
          {/* Main Title: LASKAR VOKASI 2026 using font-tropika (Larger Font Size) */}
          <div className="font-tropika font-normal text-6xl sm:text-8xl md:text-9xl lg:text-[7.5vw] xl:text-[8.5vw] uppercase tracking-wider leading-[0.92] space-y-1">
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
            Ksatria Vokasi, Siap Berdampak untuk Negeri
          </p>

          {/* Action Buttons: Main CTA (Wider Width) + Disabled Guidebook Button */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-4 sm:pt-6">
            {/* Main Action Button: SIAP MENJADI KSATRIA (Spacious 290px Banner) */}
            <a
              href="#about"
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
            </a>

            {/* Secondary Disabled Button: GUIDEBOOK */}
            <div
              className="relative inline-flex items-center justify-center cursor-not-allowed opacity-65 transition-opacity"
              title="Guidebook Belum Tersedia"
            >
              <svg
                width="190"
                height="54"
                viewBox="0 0 190 54"
                className="w-44 sm:w-52 lg:w-56 h-12 sm:h-14 lg:h-15 drop-shadow-md"
              >
                <path
                  d="M 18,2 L 172,2 L 188,27 L 172,52 L 18,52 L 2,27 Z"
                  fill="#262626"
                  stroke="#737373"
                  strokeWidth="2"
                />
                <text
                  x="95"
                  y="32"
                  textAnchor="middle"
                  className="font-spartan font-bold text-xs sm:text-sm fill-gray-400 uppercase tracking-widest select-none"
                >
                  GUIDEBOOK 🔒
                </text>
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Foreground Layer Container - Raised up */}
      <div className="absolute inset-0 w-full h-full pointer-events-none flex items-end -translate-y-[3vw] sm:-translate-y-[5vw] md:-translate-y-[7vw] z-10">
        <img
          src="/assets/Frame 1 (3).png"
          alt="Hero Foreground"
          className="w-full h-auto object-contain block max-w-none pointer-events-none"
        />
      </div>
    </section>
  );
}
