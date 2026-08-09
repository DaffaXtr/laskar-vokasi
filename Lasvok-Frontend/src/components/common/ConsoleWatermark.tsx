"use client";

import { useEffect, useRef } from "react";

export default function ConsoleWatermark() {
  const hasLogged = useRef(false);

  useEffect(() => {
    // Hindari duplikasi log di React StrictMode saat mode development
    if (hasLogged.current || typeof window === "undefined") return;
    hasLogged.current = true;

    const headerStyle = [
      "color: #F59E0B",
      "font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      "font-size: 13px",
      "font-weight: 700",
      "margin-top: 4px",
    ].join(";");

    const dev1Style = [
      "color: #C084FC",
      "font-family: monospace",
      "font-size: 12px",
      "font-weight: 600",
      "line-height: 1.6",
    ].join(";");

    const dev2Style = [
      "color: #818CF8",
      "font-family: monospace",
      "font-size: 12px",
      "font-weight: 600",
      "line-height: 1.6",
    ].join(";");

    const stackStyle = [
      "color: #38BDF8",
      "font-family: monospace",
      "font-size: 11px",
      "font-weight: 500",
      "line-height: 1.5",
    ].join(";");

    const footerStyle = [
      "color: #94A3B8",
      "font-size: 11px",
      "font-style: italic",
      "margin-top: 4px",
    ].join(";");

    console.log("%c👨‍💻 Engineered & Crafted by:", headerStyle);
    console.log(
      "%c1. Stevano Neovan\n" +
      "   🔗 LinkedIn -> https://www.linkedin.com/in/stevano-neovan-694472316",
      dev1Style
    );
    console.log(
      "%c2. Daffa Eka Sujianto\n" +
      "   🔗 LinkedIn -> https://www.linkedin.com/in/daffa-eka-sujianto-ba488b323",
      dev2Style
    );

    console.log(
      "%c⚡ Tech Stack: Next.js 16 (React 19) • Go (Golang) • Tailwind CSS v4 • TypeScript • GSAP • Three.js • Zustand",
      stackStyle
    );

    console.log(
      "%c✨ Platform Resmi PKKMB Fakultas Vokasi Universitas Airlangga",
      footerStyle
    );
  }, []);

  return null;
}
