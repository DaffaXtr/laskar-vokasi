"use client";

import React from "react";
import Image from "next/image";

interface TeamMember {
  id: number;
  name: string;
  role: string;
  subtext?: string;
  image: string;
}

const MEMBERS: TeamMember[] = [
  // SC (Steering Committee)
  {
    id: 2,
    name: "M Gunawan Wibisono",
    role: "Steering Committee",
    subtext: "TEKVET '24",
    image: "/assets/bpi-bph/gunawan.webp",
  },
  {
    id: 3,
    name: "M Daffa Athaya",
    role: "Steering Committee",
    subtext: "MH '24",
    image: "/assets/bpi-bph/daffa.webp",
  },
  {
    id: 1,
    name: "Abraham Dwi",
    role: "Steering Committee",
    subtext: "FISIO '23",
    image: "/assets/bpi-bph/abraham.webp",
  },
  {
    id: 4,
    name: "Hesty Kurnia",
    role: "Steering Committee",
    subtext: "KEP '24",
    image: "/assets/bpi-bph/hesty.webp",
  },
  // BPI (Badan Pengurus Inti)
  {
    id: 5,
    name: "Ramadhika Restufati",
    role: "KOC",
    subtext: "DESPAR '25",
    image: "/assets/bpi-bph/ramadhika.webp",
  },
  {
    id: 6,
    name: "Ocha Della",
    role: "Wakil KOC",
    subtext: "TI '24",
    image: "/assets/bpi-bph/ocha.webp",
  },
  {
    id: 7,
    name: "Ridha Maulidya",
    role: "Sekretaris 1",
    subtext: "MPD '25",
    image: "/assets/bpi-bph/ridha.webp",
  },
  {
    id: 8,
    name: "Aurora Novens",
    role: "Sekretaris 2",
    subtext: "TRP '25",
    image: "/assets/bpi-bph/aurora.webp",
  },
  {
    id: 9,
    name: "Muhammad Safa",
    role: "Bendahara 1",
    subtext: "MPD '25",
    image: "/assets/bpi-bph/muhammad.webp",
  },
  {
    id: 10,
    name: "Aurellia Salwa",
    role: "Bendahara 2",
    subtext: "MPD '25",
    image: "/assets/bpi-bph/aurellia.webp",
  },
  // Koor (Koordinator)
  {
    id: 11,
    name: "Radithya Nafi",
    role: "Koordinator Acara",
    subtext: "MP '25",
    image: "/assets/bpi-bph/radithya.webp",
  },
  {
    id: 12,
    name: "Fatahranu Rizqin",
    role: "Koordinator Medinfo",
    subtext: "TRIK '24",
    image: "/assets/bpi-bph/fatahranu.webp",
  },
  {
    id: 13,
    name: "Reyhan Maulana",
    role: "Koordinator Logistik",
    subtext: "K3 '25",
    image: "/assets/bpi-bph/reyhan.webp",
  },
  {
    id: 14,
    name: "Ali Syadzily",
    role: "Koordinator Spondan",
    subtext: "K3 '25",
    image: "/assets/bpi-bph/ali.webp",
  },
  {
    id: 15,
    name: "Zaki Nashwan",
    role: "Koordinator Korlap",
    subtext: "K3 '25",
    image: "/assets/bpi-bph/zaki.webp",
  },
  {
    id: 16,
    name: "Galuh Athaya",
    role: "Koordinator Kamzin",
    subtext: "DESPAR '24",
    image: "/assets/bpi-bph/galuh.webp",
  },
  {
    id: 17,
    name: "Suci Rizkia",
    role: "Koordinator Medis",
    subtext: "TEKVET '25",
    image: "/assets/bpi-bph/suci.webp",
  },
  {
    id: 18,
    name: "Ega Pratista",
    role: "Koordinator PK",
    subtext: "EDSO '25",
    image: "/assets/bpi-bph/ega.webp",
  },
  {
    id: 19,
    name: "Sovia Aribi",
    role: "Koordinator Siber",
    subtext: "TI '24",
    image: "/assets/bpi-bph/sofi.webp",
  },
];

function MemberCard({
  member,
  eager,
}: {
  member: TeamMember;
  eager: boolean;
}) {
  return (
    <div className="relative flex shrink-0 flex-col items-center justify-between w-56 sm:w-72 p-2">
      {/* Top Text: Role / Division */}
      <div className="text-center mb-2">
        <span className="text-base sm:text-lg font-medium text-white tracking-wide font-spartan drop-shadow-md">
          {member.role}
        </span>
      </div>

      {/* Center Frame + Photo Container */}
      <div className="relative w-full aspect-4/3 flex items-center justify-center my-1">
        {/* Inner Photo clipped strictly inside frame window.
            next/image dipakai (bukan <img> mentah) karena file sumber di
            /assets/BPI & BPH rata-rata 15-20 MB; optimizer Next menurunkannya
            ke WebP seukuran bingkai sehingga marquee tidak lagi tersendat. */}
        <div className="absolute top-[14.5%] bottom-[14.5%] left-[14.5%] right-[14.5%] overflow-hidden z-0 bg-black/40">
          {/* quality sengaja dibiarkan default (75). Next 16 hanya mengizinkan
              nilai yang terdaftar di images.qualities, dan menambah varian ke-2
              di sana cuma menggandakan cache optimizer demi selisih ukuran yang
              tak berarti — sumbernya sudah turun dari belasan MB ke belasan KB. */}
          <Image
            src={member.image}
            alt={member.name}
            fill
            unoptimized
            sizes="(max-width: 639px) 160px, 208px"
            loading={eager ? "eager" : "lazy"}
            className="object-cover"
          />
        </div>

        {/* Bingkai Frame Overlay */}
        <img
          src="/assets/bingkai.webp"
          alt=""
          className="relative z-10 w-full h-full object-contain pointer-events-none drop-shadow-xl"
        />
      </div>

      {/* Bottom Text: Name & Subtext */}
      <div className="text-center mt-2 space-y-0.5">
        <h4 className="text-lg sm:text-xl font-medium text-white tracking-wide leading-tight drop-shadow-md font-spartan">
          {member.name}
        </h4>
        <span className="block text-xs sm:text-sm font-medium text-gray-300 tracking-wide font-spartan">
          {member.subtext || "VOKASI '24"}
        </span>
      </div>
    </div>
  );
}

export default function VolunteerMarqueeSection() {
  return (
    <section
      id="volunteer"
      className="relative w-full md:min-h-screen bg-[#1B1C21] text-white z-20 overflow-hidden flex flex-col justify-center items-center pt-[10vw] sm:pt-[12vw] md:pt-[15vw] pb-[8vw] sm:pb-[10vw] md:pb-[12vw] px-4 font-spartan font-medium"
    >
      {/* Background Image Layer */}
      <img
        src="/assets/bg-panit.webp"
        alt=""
        className="absolute inset-0 w-full h-full object-cover pointer-events-none z-0 opacity-10"
      />

      {/* Background Glow */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,var(--tw-gradient-stops))] from-[#FE0000]/20 via-transparent to-transparent blur-3xl" />

      {/* Header Info */}
      <div className="relative z-10 text-center space-y-3 px-4">
        <h2 className="font-cinzel text-3xl sm:text-5xl md:text-6xl font-bold tracking-wider text-white uppercase leading-none drop-shadow-md">
          Panitia Laskar Vokasi
        </h2>
        <p className="max-w-xl mx-auto text-sm sm:text-base text-gray-300 leading-relaxed">
          Barisan yang menyiapkan setiap langkah perjalanan Ksatria Vokasi 2026.
        </p>
      </div>

      {/* Marquee Outer Container with Edge Masking Fade */}
      <div
        className="lasvok-marquee relative z-10 w-full overflow-hidden py-12"
        style={{
          WebkitMaskImage: "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
          maskImage: "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
        }}
      >
        {/* Infinite Scrolling Track. */}
        <div className="lasvok-marquee-track flex w-max items-center">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              aria-hidden={copy === 1}
              className="flex shrink-0 items-center gap-8 sm:gap-12 pr-8 sm:pr-12"
            >
              {MEMBERS.map((member) => (
                <MemberCard
                  key={`${copy}-${member.id}`}
                  member={member}
                  eager={copy === 0}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Hardware Accelerated Keyframes */}
      <style jsx global>{`
        @-webkit-keyframes marqueeScroll {
          0% {
            -webkit-transform: translate3d(0, 0, 0);
            transform: translate3d(0, 0, 0);
          }
          100% {
            -webkit-transform: translate3d(-50%, 0, 0);
            transform: translate3d(-50%, 0, 0);
          }
        }

        @keyframes marqueeScroll {
          0% {
            -webkit-transform: translate3d(0, 0, 0);
            transform: translate3d(0, 0, 0);
          }
          100% {
            -webkit-transform: translate3d(-50%, 0, 0);
            transform: translate3d(-50%, 0, 0);
          }
        }

        .lasvok-marquee-track {
          -webkit-animation: marqueeScroll 60s linear infinite;
          animation: marqueeScroll 60s linear infinite;
          will-change: transform;
          -webkit-backface-visibility: hidden;
          backface-visibility: hidden;
        }

        @media (prefers-reduced-motion: reduce) {
          .lasvok-marquee-track {
            -webkit-animation: none;
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}
