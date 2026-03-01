"use client";

import { usePromo } from "@/data/promo";
import Link from "next/link";

function TimeBlock({ value, label }: { value: number; label: string }) {
    return (
        <div className="flex flex-col items-center">
            <span className="bg-white/20 backdrop-blur-sm rounded-lg px-2.5 py-1.5 text-xl sm:text-2xl font-bold text-white tabular-nums min-w-[3rem] text-center leading-none">
                {String(value).padStart(2, "0")}
            </span>
            <span className="text-[10px] text-white/70 mt-1 uppercase tracking-wider">{label}</span>
        </div>
    );
}

export default function CountdownBanner() {
    const { promo, timeLeft, isBannerVisible, dismissBanner } = usePromo();

    if (!promo || !isBannerVisible || timeLeft.expired) return null;

    return (
        <div className="fixed top-0 left-0 right-0 bg-gradient-to-r from-red-600 via-orange-600 to-amber-500 text-white z-[60]">
            {/* Animated background dots */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-4 -left-4 w-24 h-24 bg-white/5 rounded-full animate-pulse" />
                <div className="absolute -bottom-6 right-20 w-32 h-32 bg-white/5 rounded-full animate-pulse delay-500" />
            </div>

            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
                <div className="flex items-center justify-center gap-3 sm:gap-6 flex-wrap">
                    {/* Label */}
                    <div className="flex items-center gap-2">
                        <span className="text-lg sm:text-xl">🔥</span>
                        <div className="text-left">
                            <p className="text-xs sm:text-sm font-bold uppercase tracking-wide">
                                {promo.label}
                            </p>
                            <p className="text-[10px] sm:text-xs text-white/80">
                                {promo.discountPercent}% OFF — Code: <span className="font-bold bg-white/20 px-1.5 py-0.5 rounded text-white">{promo.code}</span>
                            </p>
                        </div>
                    </div>

                    {/* Separator */}
                    <div className="hidden sm:block w-px h-10 bg-white/20" />

                    {/* Countdown */}
                    <div className="flex items-center gap-1.5 sm:gap-2">
                        <span className="text-xs text-white/70 mr-1 hidden sm:inline">Ends in</span>
                        <TimeBlock value={timeLeft.days} label="Days" />
                        <span className="text-xl font-bold text-white/50 self-start mt-1.5">:</span>
                        <TimeBlock value={timeLeft.hours} label="Hrs" />
                        <span className="text-xl font-bold text-white/50 self-start mt-1.5">:</span>
                        <TimeBlock value={timeLeft.minutes} label="Min" />
                        <span className="text-xl font-bold text-white/50 self-start mt-1.5">:</span>
                        <TimeBlock value={timeLeft.seconds} label="Sec" />
                    </div>

                    {/* CTA */}
                    <Link
                        href="/#plans"
                        className="hidden sm:inline-flex items-center gap-1 bg-white text-orange-600 px-4 py-2 rounded-lg text-xs font-bold hover:bg-orange-50 transition-colors shadow-lg"
                    >
                        Shop Now →
                    </Link>
                </div>
            </div>

            {/* Close button */}
            <button
                onClick={dismissBanner}
                className="absolute top-1/2 -translate-y-1/2 right-2 sm:right-4 w-8 h-8 flex items-center justify-center text-white hover:text-white bg-black/10 hover:bg-black/30 rounded-full transition-colors z-10"
                aria-label="Close banner"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>
    );
}
