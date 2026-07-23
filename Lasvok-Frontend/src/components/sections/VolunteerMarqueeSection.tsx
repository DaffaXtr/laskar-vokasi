"use client";

import React from "react";

interface TeamMember {
  id: number;
  name: string;
  role: string;
  image: string;
  posY: string;
  accentGradient: string;
}

const MEMBERS: TeamMember[] = [
  {
    id: 1,
    name: "Alex Johnson",
    role: "Ketua Pelaksana",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
    posY: "-translate-y-5",
    accentGradient: "radial-gradient(circle, rgba(227, 169, 41, 0.3) 0%, #121212 100%)",
  },
  {
    id: 2,
    name: "Maria Garcia",
    role: "Koordinator Logistik",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80",
    posY: "translate-y-4",
    accentGradient: "radial-gradient(circle, rgba(213, 95, 82, 0.3) 0%, #121212 100%)",
  },
  {
    id: 3,
    name: "David Kim",
    role: "Dukungan Teknis",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    posY: "-translate-y-6",
    accentGradient: "radial-gradient(circle, rgba(125, 198, 126, 0.3) 0%, #121212 100%)",
  },
  {
    id: 4,
    name: "Emma Watson",
    role: "Hubungan Masyarakat",
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=400&q=80",
    posY: "translate-y-5",
    accentGradient: "radial-gradient(circle, rgba(224, 122, 57, 0.3) 0%, #121212 100%)",
  },
  {
    id: 5,
    name: "Sarah Connor",
    role: "Staf Acara",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    posY: "-translate-y-4",
    accentGradient: "radial-gradient(circle, rgba(254, 0, 0, 0.3) 0%, #121212 100%)",
  },
  {
    id: 6,
    name: "Michael Chang",
    role: "Dokumentasi & Foto",
    image: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80",
    posY: "translate-y-4",
    accentGradient: "radial-gradient(circle, rgba(213, 95, 82, 0.3) 0%, #121212 100%)",
  },
  {
    id: 7,
    name: "Sophia Martinez",
    role: "Pengelola Media Sosial",
    image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80",
    posY: "-translate-y-5",
    accentGradient: "radial-gradient(circle, rgba(125, 198, 126, 0.3) 0%, #121212 100%)",
  },
  {
    id: 8,
    name: "James Carter",
    role: "Koordinator Keamanan",
    image: "https://images.unsplash.com/photo-1500048993953-d23a436266cf?auto=format&fit=crop&w=400&q=80",
    posY: "translate-y-3",
    accentGradient: "radial-gradient(circle, rgba(227, 169, 41, 0.3) 0%, #121212 100%)",
  },
];

export default function VolunteerMarqueeSection() {
  // Duplicate members to create a 100% seamless marquee loop
  const duplicatedMembers = [...MEMBERS, ...MEMBERS];

  return (
    <section
      id="volunteer"
      className="sticky top-0 w-full min-h-screen bg-[#761D1D] text-white z-20 overflow-hidden flex flex-col justify-center items-center py-16 px-4"
    >
      {/* Background Glow */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-[#FE0000]/20 via-transparent to-transparent blur-3xl" />

      {/* Header Info */}
      <div className="relative z-10 text-center max-w-3xl mb-12 space-y-4">
        <span className="inline-block text-[#FBD068] text-xs sm:text-sm font-semibold uppercase tracking-widest">
          RELAWAN &amp; TIM PELAKSANA
        </span>
        <h2 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-tight">
          Digerakkan Oleh Talenta Muda &amp; Kolaborator Hebat
        </h2>
        <p className="text-sm sm:text-base md:text-lg text-gray-200 max-w-2xl mx-auto leading-relaxed">
          Kenali tim berdedikasi di balik kesuksesan Laskar Vokasi yang bekerja keras menyelenggarakan setiap rangkaian acara.
        </p>
      </div>

      {/* Marquee Outer Container with Edge Masking Fade */}
      <div className="relative z-10 w-full overflow-hidden py-12 group [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
        {/* Infinite Scrolling Track */}
        <div
          className="flex gap-6 sm:gap-8 w-max group-hover:[animation-play-state:paused]"
          style={{
            animation: "marqueeScroll 35s linear infinite",
            willChange: "transform",
          }}
        >
          {duplicatedMembers.map((member, idx) => (
            <div
              key={`${member.id}-${idx}`}
              style={{ background: member.accentGradient }}
              className={`relative w-[180px] sm:w-[220px] h-[260px] sm:h-[300px] rounded-3xl overflow-hidden border border-white/20 backdrop-blur-md shadow-2xl flex flex-col justify-end p-5 transition-all duration-300 hover:scale-105 hover:border-white/50 hover:shadow-[#FBD068]/20 hover:z-30 cursor-pointer ${member.posY}`}
            >
              {/* Avatar Background Image */}
              <img
                src={member.image}
                alt={member.name}
                className="absolute inset-0 w-full h-full object-cover mix-blend-overlay transition-transform duration-500 hover:scale-110 opacity-70"
              />

              {/* Dark Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none" />

              {/* Card Info */}
              <div className="relative z-10 space-y-1">
                <span className="block text-base sm:text-lg font-bold text-white leading-tight">
                  {member.name}
                </span>
                <span className="block text-xs font-medium text-[#FBD068]">
                  {member.role}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Keyframes style tag */}
      <style jsx global>{`
        @keyframes marqueeScroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
      `}</style>
    </section>
  );
}
