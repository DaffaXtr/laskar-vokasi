"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useUiStore } from "@/store/uiStore";

interface AudioContextType {
    playClick: () => void;
    playOpening: () => void;
    playLoopBox: () => void;
    stopLoopBox: () => void;
    setIsBgmDucked: (ducked: boolean) => void;
}

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const bgmMuted = useUiStore((state) => state.bgmMuted);
    const sfxMuted = useUiStore((state) => state.sfxMuted);
    const pathname = usePathname();

    const [isBgmDucked, setIsBgmDucked] = useState(false);

    const bgmAudioRef = useRef<HTMLAudioElement | null>(null);
    const loopBoxAudioRef = useRef<HTMLAudioElement | null>(null);

    // Initialize Audio components on client-side
    useEffect(() => {
        // 1. Background Music
        const bgm = new Audio("/audio/background-music.mp3");
        bgm.preload = "auto";
        bgm.loop = true;
        bgm.volume = 0;
        bgmAudioRef.current = bgm;

        // 2. Portal loop/box ambient
        const loopBox = new Audio("/audio/loop_box.mp3");
        loopBox.preload = "auto";
        loopBox.loop = true;
        loopBox.volume = 0; // Starts silent
        loopBoxAudioRef.current = loopBox;

        return () => {
            bgm.pause();
            loopBox.pause();
        };
    }, []);

    // Sync BGM muted state and pathname with smooth fade in/out
    useEffect(() => {
        const bgm = bgmAudioRef.current;
        if (!bgm) return;

        if (bgmMuted || pathname !== "/" || isBgmDucked) {
            // Fade out
            let vol = bgm.volume;
            const interval = setInterval(() => {
                vol = Math.max(0, vol - 0.02);
                bgm.volume = vol;
                if (vol <= 0) {
                    bgm.pause();
                    clearInterval(interval);
                }
            }, 35);
            return () => clearInterval(interval);
        } else {
            // Fade in only if on landing page "/" and not ducked
            bgm.volume = 0;
            bgm.play()
                .then(() => {
                    let vol = 0;
                    const interval = setInterval(() => {
                        vol = Math.min(0.12, vol + 0.02);
                        bgm.volume = vol;
                        if (vol >= 0.12) {
                            clearInterval(interval);
                        }
                    }, 35);
                })
                .catch(() => {
                    // Fallback if blocked
                    bgm.volume = 0.12;
                });
        }
    }, [bgmMuted, pathname, isBgmDucked]);

    // Sync LoopBox muted/sfx status
    useEffect(() => {
        const loopBox = loopBoxAudioRef.current;
        if (!loopBox) return;

        if (sfxMuted && !loopBox.paused) {
            loopBox.pause();
        }
    }, [sfxMuted]);

    // Handle initial browser autoplay restriction by listening for interaction
    useEffect(() => {
        if (pathname !== "/") return;

        const handleInteraction = () => {
            const bgm = bgmAudioRef.current;
            const isMuted = useUiStore.getState().bgmMuted;
            if (bgm && !isMuted && pathname === "/" && bgm.paused) {
                bgm.play().then(() => {
                    bgm.volume = 0.12;
                    removeListeners();
                }).catch(() => { });
            } else {
                removeListeners();
            }
        };

        const removeListeners = () => {
            window.removeEventListener("click", handleInteraction);
            window.removeEventListener("keydown", handleInteraction);
            window.removeEventListener("touchstart", handleInteraction);
            window.removeEventListener("scroll", handleInteraction);
            window.removeEventListener("mousemove", handleInteraction);
        };

        window.addEventListener("click", handleInteraction);
        window.addEventListener("keydown", handleInteraction);
        window.addEventListener("touchstart", handleInteraction);
        window.addEventListener("scroll", handleInteraction);
        window.addEventListener("mousemove", handleInteraction);

        return () => removeListeners();
    }, [pathname]);

    const playClick = () => {
        if (sfxMuted) return;
        const click = new Audio("/audio/click.mp3");
        click.volume = 0.6;
        click.play().catch(() => { });
    };

    const playOpening = () => {
        if (sfxMuted) return;
        const opening = new Audio("/audio/opening.mp3");
        opening.volume = 0.75;
        opening.play().catch(() => { });
    };

    const playLoopBox = () => {
        const loopBox = loopBoxAudioRef.current;
        if (!loopBox || sfxMuted) return;
        loopBox.volume = 0.55;
        loopBox.play().catch(() => { });
    };

    const stopLoopBox = () => {
        const loopBox = loopBoxAudioRef.current;
        if (loopBox) {
            loopBox.pause();
        }
    };

    return (
        <AudioContext.Provider value={{ playClick, playOpening, playLoopBox, stopLoopBox, setIsBgmDucked }}>
            {children}
        </AudioContext.Provider>
    );
};

export const useAudio = () => {
    const context = useContext(AudioContext);
    if (context === undefined) {
        throw new Error("useAudio must be used within an AudioProvider");
    }
    return context;
};
