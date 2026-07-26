"use client";

import React, { useState } from "react";

interface StylePanel {
  id: number;
  styleNum: string;
  verticalLabel: string;
  title: string;
  desc: string;
  image: string;
  radialGradient: string;
  accentColor: string;
}

const PANELS_DATA: StylePanel[] = [
  {
    id: 1,
    styleNum: "Style 01",
    verticalLabel: "CASUAL",
    title: "Casual Elegant.",
    desc: "Perpaduan kenyamanan kasual dengan sentuhan elegan. Padukan blazer rapi, denim premium, dan aksesori minimalis untuk penampilan santai namun tetap profesional.",
    image: "/assets/DAY 1.JPG",
    radialGradient: "radial-gradient(circle, rgba(227, 169, 41, 0.25) 0%, #121212 100%)",
    accentColor: "#E3A929",
  },
  {
    id: 2,
    styleNum: "Style 02",
    verticalLabel: "FORMAL",
    title: "Formal Chic.",
    desc: "Busana malam formal yang didesain mewah dan menawan. Setelan jas gelap yang rapi, gaun malam anggun, serta sepatu formal bernuansa premium.",
    image: "/assets/DAY 2.JPG",
    radialGradient: "radial-gradient(circle, rgba(213, 95, 82, 0.25) 0%, #121212 100%)",
    accentColor: "#D55F52",
  },
  {
    id: 3,
    styleNum: "Style 03",
    verticalLabel: "CREATIVE",
    title: "Smart Avant-Garde.",
    desc: "Siluet artistik dan pola busana non-konvensional. Gaya kreatif yang menonjolkan asimetri, lapisan bertekstur, serta detail kustom unik.",
    image: "/assets/DAY 3.JPG",
    radialGradient: "radial-gradient(circle, rgba(125, 198, 126, 0.25) 0%, #121212 100%)",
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
      <div className="relative z-50 max-w-7xl w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center my-auto">
        {/* Left Column: Dynamic Title & Description */}
        <div className="lg:col-span-5 space-y-6">
          <div className="inline-flex items-center gap-2 text-[#E3A929] text-xs sm:text-sm font-semibold uppercase tracking-widest">
            <span className="w-2 h-2 rounded-full bg-[#E3A929] animate-pulse" />
            DRESSCODE &amp; STYLE GUIDE
          </div>

          <div
            className={`space-y-4 transition-all duration-300 ${
              isFading ? "opacity-0 translate-y-2" : "opacity-100 translate-y-0"
            }`}
          >
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight">
              {activePanel.title}
            </h2>
            <p className="text-base sm:text-lg text-gray-300 leading-relaxed max-w-md">
              {activePanel.desc}
            </p>
          </div>
        </div>

        {/* Right Column: 3-Panel Expanding Flex Accordion */}
        <div className="lg:col-span-7 w-full">
          {/* Mobile/tablet masih menumpuk vertikal, jadi tinggi total dibagi
              bertiga. Dengan h-100 lama panel aktif hanya kebagian ~250px dan
              gambarnya terpotong; 78svh memberi panel aktif ~420px sehingga
              fotonya terbaca utuh dari atas ke bawah. md+ (layout baris) tetap. */}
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
                      isActive ? "scale-105 opacity-100" : "scale-100 opacity-80"
                    }`}
                  />

                  {/* Dark Radial Gradient Overlay */}
                  <div className="absolute inset-0 bg-linear-to-t from-[#0D0D0D] via-transparent to-transparent pointer-events-none" />

                  {/* Vertical Label (Shown when INACTIVE) */}
                  {!isActive && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <span className="text-sm font-bold tracking-[0.3em] text-white/60 uppercase whitespace-nowrap md:[writing-mode:vertical-rl] md:rotate-180">
                        {panel.verticalLabel}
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
                        className="inline-block text-xs font-bold uppercase tracking-widest"
                      >
                        {panel.styleNum}
                      </span>
                      <h3 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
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
