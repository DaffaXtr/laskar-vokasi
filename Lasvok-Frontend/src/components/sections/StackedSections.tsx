"use client";

import React from "react";

export default function StackedSections() {
  return (
    <div className="relative w-full">
      {/* Section 5: Black Background Section (#000000) */}
      <section className="sticky top-0 w-full h-screen bg-[#000000] z-10 overflow-hidden">
        <img
          src="/assets/Bawahan.webp"
          alt=""
          className="absolute bottom-0 left-0 w-full h-auto object-contain pointer-events-none block z-10"
        />
      </section>

      {/* Section 6: Stacking Red Section (#761D1D) */}
      <section className="sticky top-0 w-full h-screen bg-[#761D1D] z-20 overflow-hidden" />

      {/* Section 7: Stacking Dark Section (#1C0D0A) */}
      <section className="sticky top-0 w-full h-screen bg-[#1C0D0A] z-30 overflow-hidden" />
    </div>
  );
}
