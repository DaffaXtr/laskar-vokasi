"use client";

import React, { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    if (pathname !== "/") {
      router.push(`/#${id}`);
      return;
    }
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleLogoClick = () => {
    if (pathname !== "/") {
      router.push("/");
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <header className="fixed top-4 sm:top-6 inset-x-0 z-50 flex justify-center px-4 sm:px-8 pointer-events-none">
      {/* Floating Pill-shaped Glass Container with Scrolled Dynamic Transition */}
      <nav
        className={`pointer-events-auto max-w-342.5 w-full h-16 sm:h-20 px-5 sm:px-10 rounded-full border transition-all duration-500 flex items-center justify-between shadow-2xl ${isScrolled
          ? "bg-stone-900 border-[#D49B27] shadow-[#D49B27]/10 backdrop-blur-sm"
          : "bg-stone-900/30 border-[#D49B27]/20 backdrop-blur-md shadow-lg"
          }`}
      >
        {/* Left: Brand Logo & Title */}
        <div
          className="flex items-center gap-3 cursor-pointer group"
          onClick={handleLogoClick}
        >
          <img
            src="/assets/Logo.webp"
            alt="Laskar Vokasi Logo"
            className="w-8 h-10 sm:w-10 sm:h-12 object-contain drop-shadow-md transition-transform duration-300 group-hover:scale-105"
          />
          <span className="font-tropika text-lg sm:text-2xl lg:text-3xl text-white uppercase leading-none drop-shadow-md">
            LASKARVOKASI
          </span>
        </div>

        {/* Center: Desktop Navigation Links */}
        <div className="hidden md:flex items-center gap-7 lg:gap-10">
          <button
            onClick={() => scrollToSection("about")}
            className="font-spartan text-xs lg:text-sm font-medium text-white/90 hover:text-[#D49B27] uppercase tracking-wider transition-colors cursor-pointer"
          >
            TENTANG
          </button>
          <button
            onClick={() => scrollToSection("timeline")}
            className="font-spartan text-xs lg:text-sm font-medium text-white/90 hover:text-[#D49B27] uppercase tracking-wider transition-colors cursor-pointer"
          >
            RUNDOWN
          </button>
          <button
            onClick={() => scrollToSection("dresscode")}
            className="font-spartan text-xs lg:text-sm font-medium text-white/90 hover:text-[#D49B27] uppercase tracking-wider transition-colors cursor-pointer"
          >
            DRESSCODE
          </button>
          <button
            onClick={() => scrollToSection("faq")}
            className="font-spartan text-xs lg:text-sm font-medium text-white/90 hover:text-[#D49B27] uppercase tracking-wider transition-colors cursor-pointer"
          >
            FAQ
          </button>
        </div>

        {/* Right: Login Button */}
        <div className="hidden sm:flex items-center">
          <a
            href="/signin"
            className="relative inline-flex items-center justify-center group cursor-pointer"
          >
            <svg
              width="160"
              height="44"
              viewBox="0 0 160 44"
              className="w-36 lg:w-40 h-10 lg:h-11 drop-shadow-md transition-transform duration-300 group-hover:scale-105"
            >
              <path
                d="M 16,2 L 144,2 L 158,22 L 144,42 L 16,42 L 2,22 Z"
                fill={isScrolled ? "#761D1D" : "none"}
                stroke="#D49B27"
                strokeWidth="2"
                className="transition-colors duration-500"
              />
              <text
                x="80"
                y="26"
                textAnchor="middle"
                className="font-spartan font-medium text-xs lg:text-sm fill-[#D49B27] group-hover:fill-[#E3A929] uppercase tracking-widest transition-colors select-none"
              >
                LOGIN
              </text>
            </svg>
          </a>
        </div>

        {/* Mobile Hamburger Toggle Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-white/90 hover:text-[#D49B27] transition-colors cursor-pointer"
          aria-label="Toggle Menu"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {mobileMenuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </nav>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-20 left-4 right-4 bg-stone-950/95 backdrop-blur-2xl border border-[#D49B27]/30 rounded-3xl p-6 shadow-2xl flex flex-col gap-4 pointer-events-auto font-spartan animate-in fade-in slide-in-from-top-4 duration-300">
          <button
            onClick={() => scrollToSection("about")}
            className="text-left text-sm font-semibold text-white/90 hover:text-[#D49B27] uppercase tracking-wider py-2 border-b border-white/10"
          >
            TENTANG
          </button>
          <button
            onClick={() => scrollToSection("timeline")}
            className="text-left text-sm font-semibold text-white/90 hover:text-[#D49B27] uppercase tracking-wider py-2 border-b border-white/10"
          >
            RUNDOWN
          </button>
          <button
            onClick={() => scrollToSection("dresscode")}
            className="text-left text-sm font-semibold text-white/90 hover:text-[#D49B27] uppercase tracking-wider py-2 border-b border-white/10"
          >
            DRESSCODE
          </button>
          <button
            onClick={() => scrollToSection("faq")}
            className="text-left text-sm font-semibold text-white/90 hover:text-[#D49B27] uppercase tracking-wider py-2 border-b border-white/10"
          >
            FAQ
          </button>
          <a
            href="/signin"
            className="mt-2 relative inline-flex items-center justify-center group cursor-pointer self-center"
          >
            <svg
              width="180"
              height="44"
              viewBox="0 0 180 44"
              className="w-48 h-11 drop-shadow-md transition-transform duration-300 group-hover:scale-105"
            >
              <path
                d="M 16,2 L 164,2 L 178,22 L 164,42 L 16,42 L 2,22 Z"
                fill={isScrolled ? "#761D1D" : "none"}
                stroke="#D49B27"
                strokeWidth="2"
                className="transition-colors duration-500"
              />
              <text
                x="90"
                y="26"
                textAnchor="middle"
                className="font-spartan font-medium text-sm fill-[#D49B27] group-hover:fill-[#E3A929] uppercase tracking-widest transition-colors select-none"
              >
                LOGIN
              </text>
            </svg>
          </a>
        </div>
      )}
    </header>
  );
}
