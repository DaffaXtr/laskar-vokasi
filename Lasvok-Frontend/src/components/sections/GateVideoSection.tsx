"use client";

import React from "react";

export default function GateVideoSection() {
  return (
    <section className="relative w-full overflow-visible flex flex-col items-center mt-[-15vw] sm:mt-[-22vw] md:mt-[-28vw] z-20">
      {/* Gate Video Structure Container (250% width) */}
      <div className="relative w-[170%] max-w-none overflow-visible flex justify-center items-center">
        {/* Dalam Video.gif: Positioned behind Gate Video.png frame and centered */}
        <img
          src="/assets/Dalam Video.gif"
          alt=""
          className="absolute inset-0 z-0 w-[37%] h-auto m-auto object-contain pointer-events-none block"
        />

        {/* Gate Video.png: Ancient Stone Arch Gate Frame */}
        <img
          src="/assets/Gate Video.png"
          alt=""
          className="relative z-10 w-full h-auto object-contain pointer-events-none max-w-none block"
        />
      </div>

      {/* Kabut & image 11 Container (Positioned identically, image 11 z-index above Kabut) */}
      <div className="relative z-30 w-[150%] max-w-none overflow-visible flex justify-center mt-[-20vw] pointer-events-none">
        {/* Kabut.png (z-30) */}
        <img
          src="/assets/Kabut.png"
          alt=""
          className="relative z-30 w-full h-auto object-contain pointer-events-none max-w-none block"
        />

        {/* image 11.png: Positioned over Kabut with smaller size and higher z-index (z-40) */}
        <img
          src="/assets/image 11.png"
          alt=""
          className="absolute inset-0 z-40 w-[70%] h-auto m-auto object-contain pointer-events-none max-w-none block"
        />
      </div>
    </section>
  );
}
