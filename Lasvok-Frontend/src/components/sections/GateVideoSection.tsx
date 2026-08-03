"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { runSafeAnimation } from "@/animations/helper";
import { useAudio } from "@/context/AudioContext";

// Posisi lubang arch di dalam Gate Video.png (diukur dari asetnya):
// x 39%-65,5% dan y 33%-80%. Kotak kabut penutup dibuat sedikit lebih besar
// dari angka itu supaya tidak ada celah di tepi lubang saat masih tertutup.
const FOG_BOX = "absolute left-[36%] right-[31%] top-[27%] bottom-[13%]";

// Tiga pias kabut ditumpuk vertikal karena Kabut.png sangat lebar (rasio ~4:1),
// satu pias saja tidak cukup tinggi untuk menutup lubang arch.
const FOG_STRIPS = [
  { top: "-8%", dir: -1 },
  { top: "30%", dir: 1 },
  { top: "64%", dir: -1 },
];

export default function GateVideoSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const gateRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const kabutRef = useRef<HTMLImageElement | null>(null);
  const rocksRef = useRef<HTMLImageElement | null>(null);
  const fogWrapRef = useRef<HTMLDivElement | null>(null);
  const fogVeilRef = useRef<HTMLDivElement | null>(null);

  const { setIsBgmDucked } = useAudio();

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      runSafeAnimation(() => {
        // Jarak parallax memakai satuan vw agar selaras dengan layout section
        // ini yang memang seluruhnya berbasis vw (mt-[-28vw], w-[170%], dst).
        const vw = (n: number) => () => (window.innerWidth / 100) * n;

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: section,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
            invalidateOnRefresh: true,
          },
        });

        // Gerakan dibuat simetris (+X -> -X) supaya di tengah scroll, saat
        // section paling terlihat, semua layer kembali persis ke posisi desain.
        tl
          // Gate + video digerakkan sebagai SATU unit. Video hanya tampak lewat
          // lubang arch, jadi geseran relatif sedikit saja akan membocorkan
          // tepinya ke area transparan di luar gerbang.
          //
          // Gate sengaja TIDAK simetris: ia menimpa bagian bawah hero, jadi
          // arahnya hanya naik. Kalau ikut turun di awal, ia menjauh dari hero
          // dan justru membuka batas antar section.
          .fromTo(gateRef.current, { y: 0 }, { y: vw(-4) }, 0)
          // Kabut berada di depan gerbang -> lebih cepat.
          .fromTo(kabutRef.current, { y: vw(9) }, { y: vw(-9) }, 0)
          // Batu melayang paling dekat ke kamera -> paling cepat. Jaraknya
          // dilebihkan dan diberi skala + rotasi tipis supaya pergerakannya
          // benar-benar terbaca, bukan sekadar geser halus.
          .fromTo(
            rocksRef.current,
            { y: vw(22), scale: 1.14, rotate: -2.5 },
            { y: vw(-22), scale: 0.94, rotate: 2.5 },
            0
          )
          // Zoom halus ke dalam portal. Scale membesar selalu aman karena
          // justru menutup lubang arch lebih penuh, bukan membuka celah.
          .fromTo(videoRef.current, { scale: 1 }, { scale: 1.12 }, 0);

        // --- Portal reveal -------------------------------------------------
        // Kabut menutup rapat lubang gerbang saat section baru masuk layar,
        // lalu tersibak ke kiri & kanan sampai portal terbuka penuh tepat
        // ketika gerbang berada di tengah viewport.
        // "center center" dipilih karena titik tengah section praktis berimpit
        // dengan titik tengah lubang arch (gate 95vw + kabut 36vw - overlap 20vw),
        // jadi portal selesai terbuka persis saat gerbang di tengah viewport.
        const reveal = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: section,
            start: "top bottom",
            end: "center center",
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });

        const strips = gsap.utils.toArray<HTMLImageElement>(
          fogWrapRef.current?.querySelectorAll("[data-fog-strip]") ?? []
        );

        strips.forEach((strip, i) => {
          const dir = Number(strip.dataset.dir) || 1;
          reveal.fromTo(
            strip,
            { xPercent: 0, yPercent: 0, scale: 1.15, opacity: 1 },
            {
              xPercent: 105 * dir,
              yPercent: 6 * dir,
              scale: 0.9,
              opacity: 0,
              // Pias tengah dibuka paling akhir supaya sibakannya berlapis,
              // bukan tiga lembar yang bergerak seragam.
              duration: 1,
            },
            i === 1 ? 0.18 : 0
          );
        });

        reveal.fromTo(
          fogVeilRef.current,
          { opacity: 1, scale: 1.05 },
          { opacity: 0, scale: 1.35, duration: 0.85 },
          0
        );

        // --- Idle motion ---------------------------------------------------
        // Denyut halus yang jalan terus di luar scroll, supaya kabut dan batu
        // tetap "hidup" walau pengguna berhenti menggulir. Dipisah propertinya
        // (xPercent/yPercent) dari tween scroll (y) agar tidak saling menimpa.
        gsap.to(kabutRef.current, {
          xPercent: 1.6,
          duration: 11,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });
        gsap.to(rocksRef.current, {
          yPercent: -3,
          duration: 4.5,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });

        // Trigger to unmute teaser and duck BGM on viewport scroll
        ScrollTrigger.create({
          trigger: section,
          start: "top 60%",
          end: "bottom 40%",
          onEnter: () => {
            if (videoRef.current) {
              const playPromise = videoRef.current.play();
              if (playPromise !== undefined) {
                playPromise
                  .then(() => {
                    if (videoRef.current) videoRef.current.muted = false;
                  })
                  .catch(() => {
                    if (videoRef.current) {
                      videoRef.current.muted = true;
                      videoRef.current.play().catch(() => {});
                    }
                  });
              }
            }
            setIsBgmDucked(true);
          },
          onEnterBack: () => {
            if (videoRef.current) {
              const playPromise = videoRef.current.play();
              if (playPromise !== undefined) {
                playPromise
                  .then(() => {
                    if (videoRef.current) videoRef.current.muted = false;
                  })
                  .catch(() => {
                    if (videoRef.current) {
                      videoRef.current.muted = true;
                      videoRef.current.play().catch(() => {});
                    }
                  });
              }
            }
            setIsBgmDucked(true);
          },
          onLeave: () => {
            if (videoRef.current) {
              videoRef.current.muted = true;
            }
            setIsBgmDucked(false);
          },
          onLeaveBack: () => {
            if (videoRef.current) {
              videoRef.current.muted = true;
            }
            setIsBgmDucked(false);
          },
        });
      });
    }, section);

    return () => ctx.revert();
  }, []);

  // Tinggi section ditentukan gambar yang masih async load,
  // jadi ScrollTrigger perlu menghitung ulang setelah asset siap.
  const handleAssetLoad = () => ScrollTrigger.refresh();

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-visible flex flex-col items-center mt-[-15vw] sm:mt-[-22vw] md:mt-[-28vw] z-20"
    >
      {/* Gate Video Structure Container (250% width) */}
      <div
        ref={gateRef}
        className="relative w-[170%] max-w-none overflow-visible flex justify-center items-center will-change-transform"
      >
        {/* TEASER 2026.mp4: Positioned behind Gate Video.webp frame and centered */}
        <video
          ref={videoRef}
          src="/assets/TEASER 2026.mp4"
          autoPlay
          loop
          muted
          playsInline
          onLoadedMetadata={handleAssetLoad}
          className="absolute z-0 w-[59%] h-auto top-[28.8%] left-1/2 -translate-x-1/2 object-contain pointer-events-none block will-change-transform"
        />

        {/* Kabut penutup portal.
            Disisipkan di antara video (z-0) dan bingkai gerbang (z-10), jadi ia
            hanya terlihat lewat lubang arch — bagian yang meluber ke samping
            otomatis tertutup batu gerbang, tak perlu clipping tambahan. */}
        <div
          ref={fogWrapRef}
          className="absolute inset-0 z-50 pointer-events-none"
          aria-hidden
        >
          <div className={FOG_BOX}>
            {/* Selubung padat: menutup sisa celah di tengah lubang sebelum
                pias-pias kabut mulai tersibak. */}
            <div
              ref={fogVeilRef}
              className="absolute inset-[-14%] will-change-transform"
            // style={{
            //   background:
            //     "radial-gradient(ellipse at center, #FBDCB8 0%, #F7C89B 48%, rgba(247,200,155,0.55) 68%, rgba(247,200,155,0) 82%)",
            // }}
            />

            {FOG_STRIPS.map((strip, i) => (
              <img
                key={i}
                data-fog-strip=""
                data-dir={strip.dir}
                src="/assets/Kabut.webp"
                alt=""
                onLoad={i === 0 ? handleAssetLoad : undefined}
                style={{ top: strip.top }}
                className="absolute left-[-30%] w-[160%] h-auto max-w-none block will-change-transform"
              />
            ))}
          </div>
        </div>

        {/* Gate Video.png: Ancient Stone Arch Gate Frame */}
        <img
          src="/assets/Gate Video.webp"
          alt=""
          onLoad={handleAssetLoad}
          className="relative z-10 w-full h-auto object-contain pointer-events-none max-w-none block"
        />
      </div>

      {/* Kabut & image 11 Container (Positioned identically, image 11 z-index above Kabut) */}
      <div className="relative z-30 w-[150%] max-w-none overflow-visible flex justify-center mt-[-20vw] pointer-events-none">
        {/* Kabut.png (z-30) */}
        <img
          ref={kabutRef}
          src="/assets/Kabut.webp"
          alt=""
          onLoad={handleAssetLoad}
          className="relative z-30 w-full h-auto object-contain pointer-events-none max-w-none block will-change-transform"
        />

        {/* image 11.png: Positioned over Kabut with smaller size and higher z-index (z-40) */}
        <img
          ref={rocksRef}
          src="/assets/image 11.webp"
          alt=""
          onLoad={handleAssetLoad}
          className="absolute inset-0 z-40 w-[70%] h-auto m-auto object-contain pointer-events-none max-w-none block will-change-transform"
        />
      </div>
    </section>
  );
}
