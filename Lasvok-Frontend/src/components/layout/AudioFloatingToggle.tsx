"use client";

import React from "react";
import { useUiStore } from "@/store/uiStore";

export default function AudioFloatingToggle() {
    const { bgmMuted, toggleBgm } = useUiStore();

    return (
        <button
            onClick={() => {
                toggleBgm();
            }}
            className="fixed bottom-6 right-6 z-[9999] w-12 h-12 rounded-full border bg-stone-900 border-[#D49B27]/40 hover:border-[#D49B27] text-[#D49B27] hover:text-[#E3A929] flex items-center justify-center shadow-2xl transition-all duration-300 pointer-events-auto cursor-pointer"
            aria-label="Toggle Background Music"
        >
            {bgmMuted ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 9.75L19.5 12m0 0l2.25 2.25M19.5 12l2.25-2.25M19.5 12l-2.25 2.25m-10.5-6L4.5 9H1.5v6h3l4.5 3.75V5.25z" />
                </svg>
            ) : (
                <svg className="w-6 h-6 animate-pulse" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
                </svg>
            )}
        </button>
    );
}
