"use client";

import React, { useState } from "react";

interface StylePanel {
  id: number;
  styleNum: string;
  verticalLabel: string;
  title: string;
  date: string;
  items: string[];
  image: string;
  radialGradient: string;
  accentColor: string;
}

const PANELS_DATA: StylePanel[] = [
  {
    id: 1,
    styleNum: "DAY 01",
    verticalLabel: "RABU",
    title: "Rabu, 5 Agustus 2026",
    date: "5 Agustus 2026",
    items: [
      "Kemeja Putih;",
      "Celana atau rok berwarna hitam;",
      "Jilbab Putih;",
      "Ikat Pinggang;",
      "Kaos Kaki Putih; dan",
      "Sepatu Hitam (Model Bebas)",
    ],
    image: "/assets/DAY 1.JPG",
    radialGradient:
      "radial-gradient(circle, rgba(227, 169, 41, 0.25) 0%, #121212 100%)",
    accentColor: "#E3A929",
  },
  {
    id: 2,
    styleNum: "DAY 02",
    verticalLabel: "KAMIS",
    title: "Kamis, 6 Agustus 2026",
    date: "6 Agustus 2026",
    items: [
      "Kaos putih;",
      "Celana training (hitam);",
      "Jilbab putih;",
      "Topi Universitas Airlangga;",
      "Kaos kaki Putih; dan",
      "Sepatu olahraga (model bebas).",
    ],
    image: "/assets/DAY 2.JPG",
    radialGradient:
      "radial-gradient(circle, rgba(213, 95, 82, 0.25) 0%, #121212 100%)",
    accentColor: "#D55F52",
  },
  {
    id: 3,
    styleNum: "DAY 03",
    verticalLabel: "JUMAT",
    title: "Jumat, 7 Agustus 2026",
    date: "7 Agustus 2026",
    items: [
      "Kemeja Batik (Model bebas sopan);",
      "Celana atau rok berwarna hitam;",
      "Jilbab hitam;",
      "Ikat pinggang;",
      "Kaos kaki putih, dan",
      "Sepatu Hitam (Model bebas).",
    ],
    image: "/assets/DAY 3.JPG",
    radialGradient:
      "radial-gradient(circle, rgba(125, 198, 126, 0.25) 0%, #121212 100%)",
    accentColor: "#7DC67E",
  },
];

export default function GalleryCoverflowSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isFading, setIsFading] = useState(false);

  const activePanel = PANELS_DATA[activeIndex];

  const handleSelectPanel = (index: number) => {
    if (index === activeIndex) return;
    setIsFading(true);
    setTimeout(() => {
      setActiveIndex(index);
      setIsFading(false);
    }, 180);
  };

  return (
    <section
      id="dresscode"
      className="relative w-full min-h-screen bg-[#000000] text-white z-30 overflow-visible flex flex-col justify-center items-center py-12 px-6 sm:px-12 lg:px-20"
    >
      {/* Top Hiasan Layer */}
      <div className="absolute top-[-5vw] sm:top-[-11vw] md:top-[-16vw] inset-x-0 w-full pointer-events-none z-30 flex justify-center">
        <img
          src="/assets/hiasan.png"
          alt=""
          className="w-[120%] h-auto object-contain block pointer-events-none max-w-none"
        />
      </div>

      <div className="relative z-50 max-w-7xl w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center my-auto">
        {/* Left Column: Dynamic Title & Attribute Guidelines */}
        <div className="lg:col-span-5 space-y-6">
          <div className="inline-flex items-center gap-3 text-[#E3A929] text-xs sm:text-sm font-cinzel font-bold uppercase tracking-[0.25em]">
            <span className="w-8 sm:w-12 h-[2px] bg-[#E3A929]" />
            DRESSCODE &amp; ATRIBUT 2026
          </div>

          <div
            className={`space-y-4 transition-all duration-300 ${
              isFading
                ? "opacity-0 translate-y-2"
                : "opacity-100 translate-y-0"
            }`}
          >
            <h2 className="font-cinzel text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-tight">
              {activePanel.title}
            </h2>

            {/* List of Attribute Requirements */}
            <div className="pt-2">
              <h3 className="font-cinzel text-xs sm:text-sm font-bold text-[#E3A929] uppercase tracking-wider mb-3">
                KETENTUAN PAKAIAN &amp; ATRIBUT:
              </h3>
              <ul className="space-y-2.5 font-spartan text-sm sm:text-base text-gray-200 leading-relaxed max-w-md">
                {activePanel.items.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="font-cinzel font-bold text-xs sm:text-sm text-[#E3A929] mt-0.5 min-w-[20px]">
                      {idx + 1}.
                    </span>
                    <span className="text-gray-200">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Right Column: 3-Panel Expanding Flex Accordion */}
        <div className="lg:col-span-7 w-full">
          <div className="flex flex-col md:flex-row h-[78svh] min-h-125 md:h-135 gap-4 w-full">
            {PANELS_DATA.map((panel, index) => {
              const isActive = index === activeIndex;

              return (
                <div
                  key={panel.id}
                  tabIndex={0}
                  onClick={() => handleSelectPanel(index)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      handleSelectPanel(index);
                    }
                  }}
                  style={{
                    background: panel.radialGradient,
                  }}
                  className={`relative rounded-3xl overflow-hidden cursor-pointer border transition-all duration-500 cubic-bezier(0.25, 1, 0.5, 1) flex flex-col justify-end p-6 select-none ${
                    isActive
                      ? "flex-[3.5] border-white/30 shadow-2xl"
                      : "flex-1 border-white/10 hover:border-white/25 opacity-70 hover:opacity-100"
                  }`}
                >
                  {/* Panel Background Image */}
                  <img
                    src={panel.image}
                    alt={panel.title}
                    className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
                      isActive
                        ? "scale-105 opacity-100"
                        : "scale-100 opacity-80"
                    }`}
                  />

                  {/* Dark Radial Gradient Overlay */}
                  <div className="absolute inset-0 bg-linear-to-t from-[#0D0D0D] via-transparent to-transparent pointer-events-none" />

                  {/* Vertical Label (Shown when INACTIVE) */}
                  {!isActive && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <span className="font-cinzel text-sm sm:text-base font-bold tracking-[0.3em] text-white/70 uppercase whitespace-nowrap md:[writing-mode:vertical-rl] md:rotate-180">
                        {panel.verticalLabel} · {panel.styleNum}
                      </span>
                    </div>
                  )}

                  {/* Horizontal Label & Badge (Shown when ACTIVE) */}
                  {isActive && (
                    <div className="relative z-10 space-y-2 transition-all duration-300">
                      <span
                        style={{
                          color: panel.accentColor,
                        }}
                        className="inline-block font-cinzel text-xs font-bold uppercase tracking-[0.2em]"
                      >
                        {panel.styleNum}
                      </span>
                      <h3 className="font-cinzel text-2xl sm:text-3xl font-bold text-white leading-tight">
                        {panel.title}
                      </h3>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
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
