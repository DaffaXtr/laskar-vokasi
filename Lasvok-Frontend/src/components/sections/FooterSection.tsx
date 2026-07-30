"use client";

import React from "react";

const FOOTER_MENU: { label: string; href: string }[] = [
  { label: "Beranda", href: "#" },
  { label: "Tentang", href: "#about" },
  { label: "Rundown", href: "#timeline" },
  { label: "Dresscode", href: "#dresscode" },
  { label: "FAQ", href: "#faq" },
  { label: "Login", href: "/signin" },
];

const SOCIAL_LINKS = [
  {
    name: "Instagram @vokasi.unair",
    url: "https://www.instagram.com/vokasi.unair?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==",
  },
  {
    name: "Instagram @bemvokasi.unair",
    url: "https://www.instagram.com/bemvokasi.unair?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==",
  },
  {
    name: "Instagram @psdm.bemvokasiunair",
    url: "https://www.instagram.com/psdm.bemvokasiunair?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==",
  },
  {
    name: "Instagram @laskarvokasiunair",
    url: "https://www.instagram.com/laskarvokasiunair?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==",
  },
  {
    name: "Tiktok @laskarvokasiunair26",
    url: "https://www.tiktok.com/@laskarvokasiunair26?_r=1&_t=ZS-98N5xpKXZA4",
  },
];

export default function FooterSection() {
  return (
    <footer
      id="footer"
      className="relative w-full min-h-svh lg:min-h-0 lg:h-full lg:overflow-y-auto bg-[#D5120E] text-white z-30 overflow-hidden flex flex-col justify-between gap-8 py-8 sm:py-10 px-6 sm:px-14 lg:px-20 select-none"
    >
      {/* Top Main Section: Left Social Media & Right Navigation Menu */}
      <div className="relative z-10 max-w-7xl w-full mx-auto my-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
        {/* Left Column: Social Media, Mail Us, Meet Us */}
        <div className="lg:col-span-7 space-y-6 sm:space-y-8">
          {/* Row 1: Link Social Media */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-start">
            <h3 className="sm:col-span-4 text-xl sm:text-2xl font-black uppercase tracking-tight text-white">
              Social Media
            </h3>
            <div className="sm:col-span-8 space-y-1.5 text-xs sm:text-sm font-medium text-white/95">
              {SOCIAL_LINKS.map((item, idx) => (
                <p key={idx}>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:underline inline-flex items-center gap-1.5 text-white/90 hover:text-white transition-colors"
                  >
                    <span>{item.name}</span>
                  </a>
                </p>
              ))}
            </div>
          </div>

          {/* Row 3: Meet Us */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-start">
            <h3 className="sm:col-span-4 text-xl sm:text-2xl font-black uppercase tracking-tight text-white">
              Meet us
            </h3>
            <div className="sm:col-span-8 text-xs sm:text-sm font-medium text-white/90 leading-relaxed">
              <p>Gedung Fakultas Vokasi Universitas Airlangga,</p>
              <p>Kampus B UNAIR, Jl. Srikana No. 65,</p>
              <p>Surabaya, Jawa Timur 60286</p>
            </div>
          </div>
        </div>

        {/* Right Column: Navigation Menu */}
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

      {/* Bottom Bar */}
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
