import React, { useEffect } from "react";
import Apimethod from "../Hooks/Apimethod";
import { useAppSelector } from "../Hooks/Hooks";

/** Convert HEX to approximate CSS filter for PNGs */
function hexToCssFilter(hex: string) {
    if (!hex) return "none";
    hex = hex.replace("#", "");
    if (hex.length !== 6) return "none";

    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);

    // Convert RGB to HSL
    const rPct = r / 255;
    const gPct = g / 255;
    const bPct = b / 255;

    const max = Math.max(rPct, gPct, bPct);
    const min = Math.min(rPct, gPct, bPct);
    let h = 0;

    if (max !== min) {
        if (max === rPct) h = (60 * ((gPct - bPct) / (max - min)) + 360) % 360;
        else if (max === gPct) h = (60 * ((bPct - rPct) / (max - min)) + 120) % 360;
        else h = (60 * ((rPct - gPct) / (max - min)) + 240) % 360;
    }

    const brightness = ((r + g + b) / (3 * 255)) * 100 + 50;

    return `invert(0%) sepia(100%) saturate(5000%) hue-rotate(${h}deg) brightness(${brightness}%) contrast(100%)`;
}

export default function ThemeCompo() {
    const isapicall = useAppSelector((state) => state.toggle.value);
    const { loading, error, data, makeRequest } = Apimethod();

    useEffect(() => {
        makeRequest("/project_conf", null, undefined, "GET");
    }, []);

    useEffect(() => {
        if (isapicall) {
            makeRequest("/project_conf", null, undefined, "GET");
        }
    }, [isapicall]);

    useEffect(() => {
        if (!data?.data) return;

        const primaryColor = data.data.app_primary_color;
        const secondaryColor = data.data.app_secondary_color;

        if (primaryColor) {
            document.documentElement.style.setProperty("--color-maincolor", primaryColor);
            document.documentElement.style.setProperty("--primary-color-text", primaryColor);
            document.documentElement.style.setProperty("--color-filter", hexToCssFilter(primaryColor));
            document.documentElement.style.setProperty("--active-profile", `${primaryColor}1A`); // dynamic active profile
        }

        if (primaryColor && secondaryColor) {
            const angle = 141.72;
            const startPercent = -1.01;
            const endPercent = 103.86;

            document.documentElement.style.setProperty(
                "--gradient-color",
                `linear-gradient(${angle}deg, ${primaryColor} ${startPercent}%, ${secondaryColor} ${endPercent}%)`
            );
        }
    }, [data]);

    return <div />;
}
