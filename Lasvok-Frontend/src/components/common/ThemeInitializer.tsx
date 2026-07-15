"use client";

import { useEffect } from "react";
import { useUiStore } from "@/store/uiStore";

export default function ThemeInitializer() {
    const detectSystemPreferences = useUiStore((state) => state.detectSystemPreferences);

    useEffect(() => {
        detectSystemPreferences();
    }, [detectSystemPreferences]);

    return null;
}
