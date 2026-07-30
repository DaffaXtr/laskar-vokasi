"use client";

import React from "react";
import ScrollReveal from "@/components/common/ScrollReveal";

export default function SponsorSection() {
  return (
    <section
      id="sponsors"
      className="relative w-full h-svh overflow-hidden bg-[#000000] text-white z-30 flex flex-col justify-center items-center py-6 sm:py-10 px-6 sm:px-12 lg:px-20 select-none"
    >
      {/* Top Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] sm:w-[450px] h-[300px] sm:h-[450px] bg-red-950/20 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-5xl w-full mx-auto my-auto flex flex-col items-center text-center space-y-4 sm:space-y-6">
        {/* Header Title */}
        <ScrollReveal direction="down" delay={100}>
          <div className="space-y-2 sm:space-y-3">
            <div className="inline-flex items-center gap-3 text-[#E3A929] text-xs sm:text-sm font-cinzel font-bold uppercase tracking-[0.25em]">
              <span className="w-6 sm:w-10 h-[2px] bg-[#E3A929]" />
              SPONSOR &amp; MEDIA PARTNER
              <span className="w-6 sm:w-10 h-[2px] bg-[#E3A929]" />
            </div>

            <h2 className="font-cinzel text-2xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight uppercase leading-none drop-shadow-md">
              OFFICIAL SPONSORS
            </h2>

            <p className="font-spartan text-xs sm:text-sm text-gray-400 font-medium max-w-lg mx-auto">
              Terima kasih kepada seluruh mitra dan pendukung resmi yang berkontribusi dalam menyukseskan Laskar Vokasi 2026.
            </p>
          </div>
        </ScrollReveal>

        {/* Sponsor Banner Container */}
        <ScrollReveal direction="up" delay={250} className="w-full flex justify-center">
          <div className="w-full max-w-3xl p-4 sm:p-8 rounded-3xl bg-white/95 border border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.8)] backdrop-blur-md flex items-center justify-center">
            <img
              src="/assets/sponsor.png"
              alt="Official Sponsors Laskar Vokasi 2026"
              className="w-full h-auto max-h-[42vh] sm:max-h-[50vh] object-contain block mx-auto drop-shadow-sm"
            />
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
