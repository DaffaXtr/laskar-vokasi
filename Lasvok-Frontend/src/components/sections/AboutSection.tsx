"use client";

import React from "react";

export default function AboutSection() {
  return (
    <section id="about" className="relative w-full h-auto z-20 mt-[-25vw] sm:mt-[-36vw] md:mt-[-46vw] flex flex-col items-center">
      {/* Background Image Layer */}
      <img
        src="/assets/About-bg.png"
        alt="About Background"
        className="w-full h-auto object-contain block pointer-events-none"
      />

      {/* Overlay Content Container */}
      <div className="absolute inset-0 w-full h-full flex flex-col justify-start px-6 sm:px-12 md:px-20 lg:px-28 pt-[25vw] sm:pt-[27vw] md:pt-[23vw]">
        <div className="w-full space-y-8 sm:space-y-12 md:space-y-16 lg:space-y-20">
          {/* Header Group */}
          <div className="leading-none space-y-1 sm:space-y-2">
            <h3 className="font-cinzel text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-wider text-[#352014] uppercase drop-shadow-sm">
              GET TO KNOW
            </h3>
            <img
              src="/assets/LASKARVOKASI.png"
              alt="Laskar Vokasi"
              className="w-[80%] sm:w-[70%] md:w-[65%] lg:w-[60%] h-auto object-contain block drop-shadow-md pointer-events-none -mt-1 sm:-mt-2"
            />
          </div>

          {/* Paragraph Text in League Spartan */}
          <p className="font-spartan text-xs sm:text-base md:text-lg lg:text-xl font-normal text-white leading-relaxed sm:leading-normal md:leading-relaxed w-full drop-shadow-md">
            Laskar Vokasi merupakan kaderisasi Fakultas Vokasi Universitas Airlangga
            atas naungan BEM Fakultas Vokasi yang bertujuan memfasilitasi
            mahasiswa baru dalam mengenal lingkungan kampus, nilai-nilai
            kevokasionalan, serta membangun karakter dan jiwa kepemimpinan yang
            siap berdampak di dunia usaha dan dunia industri
          </p>

          {/* Link Button */}
          <div className="pt-1 sm:pt-2">
            <a
              href="#about"
              className="inline-block font-spartan font-extrabold text-xs sm:text-sm md:text-base text-white uppercase tracking-wider underline underline-offset-4 decoration-2 hover:text-[#FBD068] transition-colors"
            >
              ALL ABOUT LASVOK
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
