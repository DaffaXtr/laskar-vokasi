"use client";

import React from "react";

// Disamakan persis dengan menu di Navbar (Tentang, Rundown, Dresscode, FAQ,
// Login) supaya tidak ada lagi tautan footer yang menunjuk ke section yang
// tidak pernah ada — sebelumnya "Work"/"Partner" mengarah ke #gallery dan
// #volunteer, dua id yang bukan bagian dari navigasi utama.
const FOOTER_MENU: { label: string; href: string }[] = [
  { label: "Beranda", href: "#" },
  { label: "Tentang", href: "#about" },
  { label: "Rundown", href: "#timeline" },
  { label: "Dresscode", href: "#dresscode" },
  { label: "FAQ", href: "#faq" },
  // Route halaman masuk adalah /signin; /login tidak pernah terdaftar.
  { label: "Login", href: "/signin" },
];

export default function FooterSection() {
  return (
    // lg+ jadi lapisan teratas tumpukan sticky: tingginya dikunci ke
    // pembungkus supaya tidak melebihi satu layar dan merusak tumpukan.
    <footer
      id="footer"
      className="relative w-full min-h-svh lg:min-h-0 lg:h-full lg:overflow-y-auto bg-[#D5120E] text-white z-30 overflow-hidden flex flex-col justify-between gap-10 py-10 px-6 sm:px-14 lg:px-20 select-none"
    >
      {/* Top Main Section: Left Information Rows & Right Giant Menu */}
      <div className="relative z-10 max-w-7xl w-full mx-auto my-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
        {/* Left Column: Rows of Follow Us, Mail Us, Meet Us */}
        <div className="lg:col-span-7 space-y-8 sm:space-y-10">
          {/* Row 1: Follow Us */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-start">
            <h3 className="sm:col-span-4 text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
              Follow Us
            </h3>
            <div className="sm:col-span-8 space-y-1 text-sm sm:text-base font-medium text-white/90">
              <p>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:underline"
                >
                  Instagram
                </a>
              </p>
              <p>
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:underline"
                >
                  Linkedin
                </a>
              </p>
            </div>
          </div>

          {/* Row 2: Mail Us */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-start">
            <h3 className="sm:col-span-4 text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
              Mail Us
            </h3>
            <div className="sm:col-span-8 space-y-1 text-sm sm:text-base font-medium text-white/90">
              <p>
                <span className="font-bold">Info:</span> halo@laskarvokasi.id
              </p>
              <p>
                <span className="font-bold">Relawan:</span> join@laskarvokasi.id
              </p>
              <p>
                <span className="font-bold">Kemitraan:</span> partner@laskarvokasi.id
              </p>
              <p>
                <span className="font-bold">Press:</span> media@laskarvokasi.id
              </p>
            </div>
          </div>

          {/* Row 3: Meet Us */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-start">
            <h3 className="sm:col-span-4 text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
              Meet us
            </h3>
            <div className="sm:col-span-8 text-sm sm:text-base font-medium text-white/90 leading-relaxed">
              <p>Gedung Fakultas Vokasi Universitas Airlangga,</p>
              <p>Kampus B UNAIR, Jl. Srikana No. 65,</p>
              <p>Surabaya, Jawa Timur 60286</p>
            </div>
          </div>
        </div>

        {/* Right Column: Giant Stacked Navigation Menu */}
        <nav className="lg:col-span-5 flex flex-col items-start lg:items-end justify-end text-left lg:text-right space-y-0.5 sm:space-y-1">
          {FOOTER_MENU.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tighter text-white hover:opacity-75 transition-opacity"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>

      {/* Bottom Bar: Thin Line + Copyright Attribution */}
      <div className="relative z-10 max-w-7xl w-full mx-auto pt-4 border-t border-white/30 flex flex-col sm:flex-row items-center justify-between text-xs text-white/80 font-mono gap-2">
        <div className="flex items-center gap-6">
          <span>Design by Laskar Vokasi.</span>
          <span>Built by Vokasi Team.</span>
        </div>
        <div>©2026 Laskar Vokasi</div>
      </div>
    </footer>
  );
}
