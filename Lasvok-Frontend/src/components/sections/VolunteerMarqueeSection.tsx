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
  {
    id: 1,
    name: "Ramadhika Restufati",
    role: "Ketua OC",
    subtext: "DESPAR '25",
    image: "/assets/BPI & BPH/Ramadhika Restufati_DESPAR_25_KOC.jpg",
  },
  {
    id: 2,
    name: "Ocha Della",
    role: "Wakil Ketua OC",
    subtext: "TI '24",
    image: "/assets/BPI & BPH/Ocha Della_TI_24_WKOC.png",
  },
  {
    id: 3,
    name: "Ridha Maulidya",
    role: "Sekretaris 1",
    subtext: "MPD '25",
    image: "/assets/BPI & BPH/Ridha Maulidya_MPD_25_SEKRETARIS 1.jpg",
  },
  {
    id: 4,
    name: "Aurora Novens",
    role: "Sekretaris 2",
    subtext: "TRP '25",
    image: "/assets/BPI & BPH/Aurora Novens_TRP_25_SEKRETARIS 2.jpg",
  },
  {
    id: 5,
    name: "Muhammad Safa",
    role: "Bendahara 1",
    subtext: "MPD '25",
    image: "/assets/BPI & BPH/Muhammad Safa_MPD_25_BENDAHARA 1.jpg",
  },
  {
    id: 6,
    name: "Aurellia Salwa",
    role: "Bendahara 2",
    subtext: "MPD '25",
    image: "/assets/BPI & BPH/Aurellia Salwa_MPD_25_BENDAHARA 2.jpg",
  },
  {
    id: 7,
    name: "Abraham Dwi",
    role: "Steering Committee",
    subtext: "FISIO '23",
    image: "/assets/BPI & BPH/Abraham Dwi_FISIO_23_SC.jpg",
  },
  {
    id: 8,
    name: "M Daffa Athaya",
    role: "Steering Committee",
    subtext: "MH '24",
    image: "/assets/BPI & BPH/M Daffa Athaya_MH_24_SC.jpg",
  },
  {
    id: 9,
    name: "M Gunawan Wibisono",
    role: "Steering Committee",
    subtext: "TEKVET '24",
    image: "/assets/BPI & BPH/M Gunawan Wibisono_TEKVET_24_SC.jpg",
  },
  {
    id: 10,
    name: "Hesty Kurnia",
    role: "Steering Committee",
    subtext: "KEP '24",
    image: "/assets/BPI & BPH/Hesty Kurnia_KEP_24_SC.jpg",
  },
  {
    id: 11,
    name: "Radithya Nafi",
    role: "Koordinator Acara",
    subtext: "MP '25",
    image: "/assets/BPI & BPH/Radithya Nafi_MP_25_ACARA.jpg",
  },
  {
    id: 12,
    name: "Fatahranu Rizqin",
    role: "Koordinator Medinfo",
    subtext: "TRIK '24",
    image: "/assets/BPI & BPH/Fatahranu Rizqin_TRIK 24_MEDINFO.jpg",
  },
  {
    id: 13,
    name: "Reyhan Maulana",
    role: "Koordinator Logistik",
    subtext: "K3 '25",
    image: "/assets/BPI & BPH/Reyhan Maulana_K3_25_LOGISTIK.jpg",
  },
  {
    id: 14,
    name: "Ali Syadzily",
    role: "Koordinator Spondan",
    subtext: "K3 '25",
    image: "/assets/BPI & BPH/Ali Syadzily_K3_25_SPONDAN.jpg",
  },
  {
    id: 15,
    name: "Zaki Nashwan",
    role: "Koordinator Korlap",
    subtext: "K3 '25",
    image: "/assets/BPI & BPH/Zaki Nashwan_K3_25_KORLAP.jpg",
  },
  {
    id: 16,
    name: "Galuh Athaya",
    role: "Koordinator Kamzin",
    subtext: "DESPAR '24",
    image: "/assets/BPI & BPH/Galuh Athaya_DESPAR_24_KAMZIN.jpg",
  },
  {
    id: 17,
    name: "Suci Rizkia",
    role: "Koordinator Medis",
    subtext: "TEKVET '25",
    image: "/assets/BPI & BPH/Suci Rizkia_TEKVET_25_MEDIS.jpg",
  },
  {
    id: 18,
    name: "Ega Pratista",
    role: "Koordinator PK",
    subtext: "EDSO '25",
    image: "/assets/BPI & BPH/Ega Pratista_EDSO_25_PK.jpg",
  },
  {
    id: 19,
    name: "Sofi Aribi",
    role: "Koordinator Siber",
    subtext: "TI '24",
    image: "/assets/BPI & BPH/Sofi Aribi_TI_24SIBER.jpg",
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
            src={encodeURI(member.image)}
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
          src="/assets/bingkai.png"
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
      className="relative w-full md:min-h-screen bg-[#1B1C21] text-white z-20 overflow-hidden flex flex-col justify-center items-center py-16 px-4 font-spartan font-medium"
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
      <div className="lasvok-marquee relative z-10 w-full overflow-hidden py-12 mask-[linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
        {/* Infinite Scrolling Track.
            Track = TEPAT dua salinan identik, masing-masing memakai gap dan
            padding-kanan yang sama besar. Dengan begitu translate -50% jatuh
            persis di batas salinan pertama sehingga loop-nya mulus. Versi lama
            memakai satu flex berisi 4 salinan: -50% meleset setengah gap dan
            menghasilkan lompatan tiap putaran, sekaligus memaksa browser
            merender 76 foto beresolusi penuh sekaligus. */}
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
        @keyframes marqueeScroll {
          from {
            transform: translate3d(0, 0, 0);
          }
          to {
            transform: translate3d(-50%, 0, 0);
          }
        }

        .lasvok-marquee-track {
          animation: marqueeScroll 60s linear infinite;
          will-change: transform;
          backface-visibility: hidden;
        }

        @media (prefers-reduced-motion: reduce) {
          .lasvok-marquee-track {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}
