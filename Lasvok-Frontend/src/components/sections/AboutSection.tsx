"use client";

import React from "react";
import Link from "next/link";
import ScrollReveal from "@/components/common/ScrollReveal";

export default function AboutSection() {
  return (
    <section
      id="about"
      className="relative w-full h-auto z-10 mt-[-20vw] sm:mt-[-24vw] md:mt-[-27vw] flex flex-col items-center overflow-hidden sm:overflow-visible"
      style={{
        background:
          "linear-gradient(to bottom, hsla(24, 98%, 61%, 1), hsla(33, 98%, 63%, 1), hsla(44, 96%, 80%, 1))",
      }}
    >
      {/* Background Image Layer */}
      <img
        src="/assets/About-bg.webp"
        alt="About Background"
        className="absolute inset-0 h-full object-cover sm:relative sm:inset-auto sm:h-auto sm:object-contain w-full block pointer-events-none"
      />

      <div className="relative sm:absolute sm:inset-0 w-full sm:h-full px-6 sm:px-12 md:px-20 lg:px-28 pt-[30vw] pb-16 sm:pb-0 sm:pt-0">
        <div className="relative w-full sm:h-full">
          {/* Header Group */}
          <ScrollReveal direction="up" delay={100} className="leading-none space-y-1 sm:space-y-2 sm:absolute sm:inset-x-0 sm:bottom-[54%]">
            <h3 className="font-cinzel text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-wider text-[#352014] uppercase drop-shadow-sm">
              GET TO KNOW
            </h3>
            <img
              src="/assets/LASKARVOKASI.webp"
              alt="Laskar Vokasi"
              className="w-[80%] sm:w-[70%] md:w-[65%] lg:w-[60%] h-auto object-contain block drop-shadow-md pointer-events-none -mt-1 sm:-mt-2"
            />
          </ScrollReveal>

          {/* Deskripsi + CTA */}
          <ScrollReveal direction="up" delay={250} className="mt-8 sm:mt-0 sm:absolute sm:inset-x-0 sm:top-[50%] space-y-6 sm:space-y-8 md:space-y-10 lg:space-y-12">
            <p className="font-spartan text-sm sm:text-base md:text-lg lg:text-xl font-normal text-white leading-relaxed sm:leading-normal md:leading-relaxed w-full drop-shadow-md">
              Laskar Vokasi merupakan kaderisasi Fakultas Vokasi Universitas Airlangga
              atas naungan BEM Fakultas Vokasi yang bertujuan memfasilitasi
              mahasiswa baru dalam mengenal lingkungan kampus, nilai-nilai
              kevokasionalan, serta membangun karakter dan jiwa kepemimpinan yang
              siap berdampak di dunia usaha dan dunia industri
            </p>

            {/* Link Button */}
            <div className="pt-1 sm:pt-2">
              <Link
                href="/about-lasvok"
                className="inline-block font-spartan font-extrabold text-xs sm:text-sm md:text-base text-white uppercase tracking-wider underline underline-offset-4 decoration-2 hover:text-[#FBD068] transition-colors"
              >
                ALL ABOUT LASVOK
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
