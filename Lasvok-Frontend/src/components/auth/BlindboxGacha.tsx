"use client";

import React, { useState, useEffect, useRef } from "react";
import { useAuthStore } from "@/store/authStore";
import { useAudio } from "@/context/AudioContext";

// =========================================================================
// KONFIGURASI TIMING ANIMASI WEB M (SESUAIKAN DI SINI)
// =========================================================================
const TEXT_REVEAL_TIMESTAMP_SECONDS = 1.5; // Detik ke berapa teks kelompok mulai muncul/bounce di video opening
// =========================================================================

interface BlindboxGachaProps {
    onComplete: () => void;
    mockGroupName?: string;
}

export default function BlindboxGacha({ onComplete, mockGroupName }: BlindboxGachaProps) {
    const { user } = useAuthStore();
    const [step, setStep] = useState<'LOOP' | 'OPENING' | 'FINISHED'>('LOOP');
    const [showText, setShowText] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);
    const { playClick, playOpening, playLoopBox, stopLoopBox } = useAudio();

    // Deteksi jika berjalan di peranti mobile iOS/Android (karena mobile GPU layer & AVPlayer memblokir mix-blend-mode pada tag video)
    useEffect(() => {
        if (typeof window !== "undefined") {
            const ua = window.navigator.userAgent;
            const isMobileDevice = /Android|iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
            setIsMobile(isMobileDevice);
        }
    }, []);

    // Manage loop box audio loop based on the step state
    useEffect(() => {
        if (step === 'LOOP') {
            playLoopBox();
        } else {
            stopLoopBox();
        }
        return () => {
            stopLoopBox();
        };
    }, [step, playLoopBox, stopLoopBox]);

    // Timer fallback khusus untuk GIF di perangkat mobile (iOS & Android)
    useEffect(() => {
        if (isMobile && step === 'OPENING') {
            const textTimer = setTimeout(() => {
                setShowText(true);
            }, 1400);
            const finishTimer = setTimeout(() => {
                setStep('FINISHED');
                setShowText(true);
            }, 2600);
            return () => {
                clearTimeout(textTimer);
                clearTimeout(finishTimer);
            };
        }
    }, [isMobile, step]);

    // Ambil data kelompok dari Skenario A (Auth Store) / Fallback mock untuk testing
    const groupName = user?.group?.name || mockGroupName || "KELOMPOK ARCHIMEDES";

    const handleTimeUpdate = () => {
        if (videoRef.current && step === 'OPENING') {
            if (videoRef.current.currentTime >= TEXT_REVEAL_TIMESTAMP_SECONDS) {
                setShowText(true);
            }
        }
    };

    const handleVideoEnded = () => {
        setStep('FINISHED');
        setShowText(true); // Pastikan teks tetap aktif saat animasi selesai
    };

    const handleOpenClick = () => {
        playClick();
        playOpening();
        setStep('OPENING');
    };

    const handleOverlayClick = () => {
        if (step === 'FINISHED') {
            onComplete();
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs select-none transition-all duration-500 cursor-pointer"
            style={{ isolation: "isolate" }}
            onClick={handleOverlayClick}
        >

            {/* CSS Animasi Bouncing Teks untuk efek kemunculan pop-up yang premium */}
            <style>{`
        @keyframes text-bounce {
          0% {
            transform: scale(0.6);
            opacity: 0;
          }
          65% {
            transform: scale(1.05);
            opacity: 1;
          }
          85% {
            transform: scale(0.98);
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
        .animate-text-bounce {
          animation: text-bounce 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
      `}</style>

            {/* Pembungkus Video/GIF Fullscreen seutuhnya */}
            <div className="relative w-full h-full flex items-center justify-center pointer-events-none" style={{ isolation: "isolate" }}>

                {/* STEP 1: Loop Box (Di Mobile menggunakan GIF + mix-blend-screen; Di Desktop menggunakan MP4/WebM) */}
                {step === 'LOOP' && (
                    <div
                        className="absolute inset-0 flex items-center justify-center cursor-pointer pointer-events-auto"
                        style={{ isolation: "isolate" }}
                        onClick={(e) => {
                            e.stopPropagation();
                            handleOpenClick();
                        }}
                    >
                        {isMobile ? (
                            <img
                                src="/animation/loop_box.gif"
                                alt="Loop Box"
                                className="w-full h-full object-contain max-w-[500px] mix-blend-screen"
                                style={{
                                    mixBlendMode: "screen",
                                    backgroundColor: "transparent",
                                    transform: "translateZ(0)",
                                    WebkitTransform: "translateZ(0)",
                                    willChange: "transform",
                                }}
                            />
                        ) : (
                            <video
                                autoPlay
                                loop
                                muted
                                playsInline
                                className="w-full h-full object-contain lg:object-cover mix-blend-screen"
                                style={{
                                    backgroundColor: "transparent",
                                    mixBlendMode: "screen",
                                    transform: "translateZ(0)",
                                    WebkitTransform: "translateZ(0)",
                                    willChange: "transform",
                                }}
                            >
                                <source src="/animation/loop_box.mp4" type="video/mp4" />
                                <source src="/animation/loop_box.webm" type="video/webm" />
                            </video>
                        )}
                    </div>
                )}

                {/* STEP 2 & 3: Opening Animation (Di Mobile menggunakan GIF + mix-blend-screen) */}
                {(step === 'OPENING' || step === 'FINISHED') && (
                    <div
                        className={`absolute inset-0 flex items-center justify-center ${step === 'FINISHED' ? 'pointer-events-none' : 'pointer-events-auto'
                            }`}
                        style={{ isolation: "isolate" }}
                        onClick={(e) => {
                            e.stopPropagation();
                        }}
                    >
                        {isMobile ? (
                            <img
                                src={step === 'FINISHED' ? "/animation/reveal_paper.png" : "/animation/opening.gif"}
                                alt="Opening Animation"
                                className="w-full h-full object-contain max-w-[520px] mix-blend-screen"
                                style={{
                                    mixBlendMode: "screen",
                                    backgroundColor: "transparent",
                                    transform: "translateZ(0)",
                                    WebkitTransform: "translateZ(0)",
                                    willChange: "transform",
                                }}
                            />
                        ) : (
                            <video
                                ref={videoRef}
                                autoPlay
                                muted
                                playsInline
                                onTimeUpdate={handleTimeUpdate}
                                onEnded={handleVideoEnded}
                                className="w-full h-full object-contain lg:object-cover mix-blend-screen"
                                style={{
                                    backgroundColor: "transparent",
                                    mixBlendMode: "screen",
                                    transform: "translateZ(0)",
                                    WebkitTransform: "translateZ(0)",
                                    willChange: "transform",
                                }}
                            >
                                <source src="/animation/opening.mp4" type="video/mp4" />
                                <source src="/animation/opening.webm" type="video/webm" />
                            </video>
                        )}
                    </div>
                )}

                {/* OVERLAY TEKS DINAMIS DI ATAS KERTAS VIDEO */}
                {showText && (
                    <div className="absolute inset-0 flex items-center justify-center p-4 pointer-events-none">

                        {/* Box area klik transparan yang responsif memetakan bidang gulungan kertas visual */}
                        <div
                            className="w-[280px] sm:w-[380px] md:w-[440px] lg:w-[500px] xl:w-[520px] aspect-[1.5/1] flex items-center justify-center pointer-events-auto"
                            onClick={(e) => e.stopPropagation()} // Mencegah klik pada area teks menutup modal
                        >
                            <div
                                // A) ADJUST POSISI (Top Padding):
                                // Teks diatur memakai padding pt-5 (mobile) atau sm:pt-14 (desktop/tab) agar sejajar di tengah gulungan kertas
                                className="w-[80%] text-center text-[#371f0c] flex flex-col justify-center items-center pt-5 sm:pt-10 md:pt-5 lg:pt-8 pb-4 px-2"
                            >

                                {/* B) ADJUST UKURAN TEKS "Selamat Bergabung!": */}
                                <span className="text-[5px] sm:text-xs font-black tracking-widest uppercase text-brand-900/60 mb-0.5 font-cinzel">
                                    Selamat Bergabung!
                                </span> 

                                {/* C) ADJUST UKURAN TEKS "LASKAR VOKASI": */}
                                <h2 className="text-[6px] sm:text-sm md:text-base font-extrabold tracking-widest font-cinzel mb-1.5 sm:mb-4 text-brand-900 border-b border-amber-950/15 pb-1 w-[80%] mx-auto">
                                    LASKAR VOKASI
                                </h2>

                                {/* D) ADJUST UKURAN LABEL "KELOMPOK ANDA": */}
                                <span className="block text-[7px] sm:text-[9px] md:text-[10px] font-bold tracking-widest text-[#7c5b3f] uppercase mb-1 font-cinzel">
                                    KELOMPOK ANDA
                                </span>

                                {/* E) NAMA KELOMPOK:
                                    Menggunakan ukuran progresif agar di HP/Tablet tidak kebesaran, dan sangat besar di layar lebar */}
                                <span className="block text-[8px] sm:text-base md:text-2xl lg:text-4xl xl:text-5xl font-black tracking-wide text-[#781919] font-cinzel uppercase drop-shadow-xs leading-[1.1] max-w-[95%] break-words animate-text-bounce">
                                    {groupName}
                                </span>

                                {/* F) ADJUST LABEL PETUNJUK TUTUP MODAL: */}
                                {step === 'FINISHED' && (
                                    <p className="absolute bottom-[10%] text-[7px] sm:text-[9px] text-[#7d5c3f]/50 font-sans tracking-wide animate-pulse">
                                        *Ketuk di mana saja di luar kertas untuk lanjut
                                    </p>
                                )}
                            </div>
                        </div>

                    </div>
                )}

            </div>
        </div>
    );
}
