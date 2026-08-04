"use client";

import React, { useState, useEffect } from "react";

export default function LoadingScreen() {
  const [progress, setProgress] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [isHidden, setIsHidden] = useState(false);

  useEffect(() => {
    // Disable scrolling during initial load
    document.body.style.overflow = "hidden";

    // Only preload essential branding assets for maximum speed
    const essentialAssets = [
      "/assets/Frame 2.gif",
      "/assets/LASKARVOKASI.webp",
    ];

    let loaded = 0;
    const total = essentialAssets.length;

    const onAssetLoad = () => {
      loaded++;
      if (loaded >= total) {
        setProgress(100);
      }
    };

    essentialAssets.forEach((src) => {
      const img = new Image();
      img.src = src;
      img.onload = onAssetLoad;
      img.onerror = onAssetLoad;
    });

    // Fast snappy progress increment interval (40ms timer)
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          return 100;
        }
        const isReady = document.readyState === "complete" || document.readyState === "interactive";
        const step = isReady ? 25 : 12;
        return Math.min(100, prev + step);
      });
    }, 40);

    const handleLoad = () => setProgress(100);

    if (document.readyState === "complete") {
      setProgress(100);
    } else {
      window.addEventListener("load", handleLoad);
    }

    return () => {
      clearInterval(timer);
      window.removeEventListener("load", handleLoad);
    };
  }, []);

  useEffect(() => {
    if (progress >= 100) {
      const finishTimer = setTimeout(() => {
        setIsFinished(true);
        document.body.style.overflow = "";

        const hideTimer = setTimeout(() => {
          setIsHidden(true);
        }, 500);

        return () => clearTimeout(hideTimer);
      }, 150);

      return () => clearTimeout(finishTimer);
    }
  }, [progress]);

  if (isHidden) return null;

  return (
    <div
      className={`fixed inset-0 z-[99999] bg-[#0A0504] text-white flex flex-col items-center justify-center p-6 transition-opacity duration-500 ease-out select-none transform-gpu ${isFinished ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
    >
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] sm:w-[420px] h-[280px] sm:h-[420px] bg-red-950/20 rounded-full blur-3xl pointer-events-none" />

      {/* Center Animation GIF Graphic */}
      <div className="relative z-10 flex items-center justify-center mb-5 sm:mb-6 max-w-xs sm:max-w-md w-full" style={{ isolation: "isolate" }}>
        <img
          src="/assets/Frame 2.gif"
          alt="Loading Animation"
          className="w-full h-auto max-h-[240px] sm:max-h-[300px] object-contain mix-blend-screen"
          style={{
            mixBlendMode: "screen",
            backgroundColor: "transparent",
            transform: "translateZ(0)",
            WebkitTransform: "translateZ(0)",
            willChange: "transform",
          }}
          loading="eager"
        />
      </div>

      {/* Title & Percentage */}
      <div className="relative z-10 text-center mb-5 space-y-1">
        <h3 className="font-cinzel text-base sm:text-xl font-bold tracking-[0.2em] text-[#D49B27] uppercase drop-shadow-md">
          LASKAR VOKASI
        </h3>
        <p className="font-spartan text-[11px] sm:text-xs text-gray-400 font-medium tracking-widest uppercase">
          MEMUAT... {progress}%
        </p>
      </div>

      {/* Lightweight Progress Bar */}
      <div className="relative z-10 max-w-xs sm:max-w-md w-full h-2.5 sm:h-3 bg-neutral-900 border border-white/15 rounded-full p-0.5 shadow-xl overflow-hidden">
        <div
          style={{ width: `${progress}%` }}
          className="h-full rounded-full bg-gradient-to-r from-[#6B221E] via-[#D1423B] to-[#D49B27] shadow-[0_0_10px_#D1423B] transition-all duration-150 ease-out"
        />
      </div>
    </div>
  );
}
