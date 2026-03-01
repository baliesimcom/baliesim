"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";

interface TimeLeft {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
}

const PROMO_CONFIG = {
    active: true,
    code: "BADEK2026",
    label: "Flash Sale",
    description: "Get 50% off on all eSIM packages!",
    discountPercent: 50,
    endDate: "2026-04-30T23:59:59Z",
};

const calculateTimeLeft = (endDate: string): TimeLeft => {
    const end = new Date(endDate).getTime();
    const now = Date.now();
    const diff = end - now;

    if (diff <= 0) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    }

    return {
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
    };
};

export default function PromoBanner() {
    const [dismissed, setDismissed] = useState<boolean>(false);
    const [timeLeft, setTimeLeft] = useState<TimeLeft>({ days: 0, hours: 0, minutes: 0, seconds: 0 });

    // Clear localStorage on mount to always show banner for testing
    useEffect(() => {
        try {
            localStorage.removeItem("promoBannerDismissed");
            console.log("PromoBanner: Cleared localStorage dismissed state");
        } catch (e) {
            console.error("PromoBanner: Failed to clear localStorage:", e);
        }
    }, []);

    // Update countdown every second
    useEffect(() => {
        const updateTimer = () => {
            setTimeLeft(calculateTimeLeft(PROMO_CONFIG.endDate));
        };

        updateTimer();
        const interval = setInterval(updateTimer, 1000);

        return () => clearInterval(interval);
    }, []);

    const handleClose = () => {
        console.log("PromoBanner: Close button clicked");
        try {
            localStorage.setItem("promoBannerDismissed", PROMO_CONFIG.code);
            console.log("PromoBanner: Saved to localStorage");
        } catch (e) {
            console.error("PromoBanner: Failed to save to localStorage:", e);
        }
        setDismissed(true);
        console.log("PromoBanner: Set dismissed state to true");
    };

    // Debug log
    useEffect(() => {
        console.log("PromoBanner: dismissed state changed to:", dismissed);
    }, [dismissed]);

    // Don't show if dismissed
    if (dismissed) {
        console.log("PromoBanner: Returning null (banner hidden)");
        return null;
    }

    console.log("PromoBanner: Rendering banner");

    return (
        <div className="fixed left-0 right-0 top-0 z-[100] bg-gradient-to-r from-red-600 via-orange-500 to-red-500 text-white shadow-xl">
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
                {/* Close Button - Top right */}
                <button
                    onClick={handleClose}
                    className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 text-white/80 hover:text-white p-2 rounded-full hover:bg-white/20 transition-colors z-[110]"
                    aria-label="Close banner"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                <div className="flex items-center justify-center gap-3 sm:gap-6 flex-wrap pr-8 sm:pr-12">
                    {/* Left: Promo Info */}
                    <div className="flex items-center gap-2">
                        <span className="text-lg sm:text-xl">🔥</span>
                        <div className="text-left">
                            <p className="text-xs sm:text-sm font-bold uppercase tracking-wide">Flash Sale Limited Time!!</p>
                            <p className="text-[10px] sm:text-xs text-white/80">
                                50% OFF — Code:{" "}
                                <span className="font-bold bg-white/20 px-1.5 py-0.5 rounded text-white">{PROMO_CONFIG.code}</span>
                            </p>
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="hidden sm:block w-px h-10 bg-white/20"></div>

                    {/* Countdown Timer */}
                    <div className="flex items-center gap-1.5 sm:gap-2">
                        <span className="text-xs text-white/70 mr-1 hidden sm:inline">Ends in</span>
                        {/* Days */}
                        <div className="flex flex-col items-center">
                            <span className="bg-white/20 backdrop-blur-sm rounded-lg px-2.5 py-1.5 text-xl sm:text-2xl font-bold text-white tabular-nums min-w-[3rem] text-center leading-none">
                                {String(timeLeft.days).padStart(2, "0")}
                            </span>
                            <span className="text-[10px] text-white/70 mt-1 uppercase tracking-wider">Days</span>
                        </div>
                        <span className="text-xl font-bold text-white/50 self-start mt-1.5">:</span>
                        {/* Hours */}
                        <div className="flex flex-col items-center">
                            <span className="bg-white/20 backdrop-blur-sm rounded-lg px-2.5 py-1.5 text-xl sm:text-2xl font-bold text-white tabular-nums min-w-[3rem] text-center leading-none">
                                {String(timeLeft.hours).padStart(2, "0")}
                            </span>
                            <span className="text-[10px] text-white/70 mt-1 uppercase tracking-wider">Hrs</span>
                        </div>
                        <span className="text-xl font-bold text-white/50 self-start mt-1.5">:</span>
                        {/* Minutes */}
                        <div className="flex flex-col items-center">
                            <span className="bg-white/20 backdrop-blur-sm rounded-lg px-2.5 py-1.5 text-xl sm:text-2xl font-bold text-white tabular-nums min-w-[3rem] text-center leading-none">
                                {String(timeLeft.minutes).padStart(2, "0")}
                            </span>
                            <span className="text-[10px] text-white/70 mt-1 uppercase tracking-wider">Min</span>
                        </div>
                        <span className="text-xl font-bold text-white/50 self-start mt-1.5">:</span>
                        {/* Seconds */}
                        <div className="flex flex-col items-center">
                            <span className="bg-white/20 backdrop-blur-sm rounded-lg px-2.5 py-1.5 text-xl sm:text-2xl font-bold text-white tabular-nums min-w-[3rem] text-center leading-none">
                                {String(timeLeft.seconds).padStart(2, "0")}
                            </span>
                            <span className="text-[10px] text-white/70 mt-1 uppercase tracking-wider">Sec</span>
                        </div>
                    </div>

                    {/* Shop Now Button */}
                    <Link
                        href="/#plans"
                        className="hidden sm:inline-flex items-center gap-1 bg-white text-orange-600 px-4 py-2 rounded-lg text-xs font-bold hover:bg-orange-50 transition-colors shadow-lg"
                    >
                        Shop Now →
                    </Link>
                </div>
            </div>
        </div>
    );
}
