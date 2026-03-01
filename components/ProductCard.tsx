import { Product, formatIDR } from "@/data/products";
import { useState, useEffect } from "react";

interface PromoCode {
    code: string;
    discount: number;
    active: boolean;
    expiresAt: string | null;
}

interface ProductCardProps {
    product: Product;
    onBuy?: (product: Product) => void;
}

export default function ProductCard({ product, onBuy }: ProductCardProps) {
    const isEsim = product.type === "ESIM";
    const [showTooltip, setShowTooltip] = useState(false);
    const [activePromo, setActivePromo] = useState<PromoCode | null>(null);

    // Fetch active promo from Supabase
    useEffect(() => {
        const fetchPromo = async () => {
            try {
                const response = await fetch("/api/promo/public", {
                    cache: "no-store"
                });
                if (!response.ok) {
                    console.error("Failed to fetch promo:", response.status);
                    return;
                }
                const contentType = response.headers.get("content-type");
                if (!contentType?.includes("application/json")) {
                    console.error("Invalid response content-type:", contentType);
                    return;
                }
                const data = await response.json();
                if (data.success && data.promos) {
                    // Find first active promo that hasn't expired
                    const now = new Date();
                    const active = data.promos.find((p: PromoCode) =>
                        p.active &&
                        (!p.expiresAt || new Date(p.expiresAt) > now)
                    );
                    setActivePromo(active || null);
                }
            } catch (error) {
                console.error("Failed to fetch promo:", error);
            }
        };
        fetchPromo();
    }, []);

    return (
        <div className="group relative bg-white rounded-2xl border border-gray-100 hover:border-orange-200 shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 overflow-hidden h-full flex flex-col">
            {/* Badge */}
            {product.badge && (
                <div className="absolute top-2 sm:top-3 right-2 sm:right-3 z-10">
                    <span
                        className={`px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-xs font-bold rounded-full whitespace-nowrap ${product.badge === "Best Seller"
                            ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white"
                            : product.badge === "Premium"
                                ? "bg-gradient-to-r from-gray-800 to-gray-900 text-white"
                                : product.badge === "Best Value"
                                    ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white"
                                    : "bg-orange-100 text-orange-700"
                            }`}
                    >
                        {product.badge}
                    </span>
                </div>
            )}

            {/* Top gradient bar */}
            <div
                className={`h-1.5 w-full ${isEsim
                    ? "bg-gradient-to-r from-orange-400 to-amber-400"
                    : "bg-gradient-to-r from-blue-400 to-cyan-400"
                    }`}
            ></div>

            <div className="p-4 sm:p-6 flex-1 flex flex-col pr-8 sm:pr-12">
                {/* Header */}
                <div className="flex items-start gap-2.5 sm:gap-3 mb-3 sm:mb-4">
                    <div
                        className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center text-xl sm:text-2xl ${isEsim ? "bg-orange-50" : "bg-blue-50"
                            }`}
                    >
                        {product.emoji}
                    </div>
                    <div className="flex-1 min-w-0 pr-6 sm:pr-8">
                        <div
                            className="relative group"
                            onMouseEnter={() => setShowTooltip(true)}
                            onMouseLeave={() => setShowTooltip(false)}
                        >
                            <h3 className="text-base sm:text-lg font-bold text-gray-900 group-hover:text-orange-600 transition-colors truncate cursor-help">
                                {product.name}
                            </h3>
                            {/* Tooltip */}
                            <div className={`
                                absolute left-0 top-full mt-2 z-50
                                bg-gray-900 text-white text-xs sm:text-sm
                                px-3 py-2 rounded-lg shadow-xl
                                whitespace-nowrap max-w-xs
                                transition-opacity duration-200 pointer-events-none
                                ${showTooltip ? 'opacity-100 visible' : 'opacity-0 invisible'}
                            `}>
                                <div className="font-semibold mb-1">{product.name}</div>
                                <div className="text-gray-300 text-[10px]">{product.dataAmount} GB • {product.duration} Days</div>
                            </div>
                        </div>
                        <span
                            className={`inline-flex items-center gap-1 text-[11px] sm:text-xs font-medium px-1.5 sm:px-2 py-0.5 rounded-full ${isEsim
                                    ? "bg-orange-50 text-orange-600"
                                    : "bg-blue-50 text-blue-600"
                                    }`}
                        >
                            <span
                                className={`w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full ${isEsim ? "bg-orange-500" : "bg-blue-500"
                                    }`}
                            ></span>
                            {isEsim ? "eSIM" : "Physical SIM"}
                        </span>
                    </div>
                </div>

                {/* Description */}
                <p className="text-xs sm:text-sm text-gray-500 mb-3 sm:mb-5 leading-relaxed line-clamp-2">
                    {product.description}
                </p>

                {/* Specs */}
                <div className="space-y-2 sm:space-y-3 mb-3 sm:mb-4 flex-1">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="text-gray-500 flex items-center gap-1.5 sm:gap-2">
                            <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                            </svg>
                            Data
                        </span>
                        <span className="font-semibold text-gray-900">
                            {product.dataAmount} GB
                        </span>
                    </div>
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="text-gray-500 flex items-center gap-1.5 sm:gap-2">
                            <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Duration
                        </span>
                        <span className="font-semibold text-gray-900">
                            {product.duration} Days
                        </span>
                    </div>
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="text-gray-500 flex items-center gap-1.5 sm:gap-2">
                            <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                            Speed
                        </span>
                        <span className="font-semibold text-gray-900">{product.speed}</span>
                    </div>
                </div>

                {/* Divider */}
                <div className="border-t border-gray-100 pt-3 sm:pt-5">
                    {/* Discount Badge */}
                    {activePromo && (
                        <div className="bg-gradient-to-r from-orange-500 to-amber-500 text-white text-[10px] sm:text-xs font-semibold px-2 py-1 rounded-t-xl -mt-6 sm:-mt-7 mb-2">
                            🔥 {activePromo.discount}% OFF - Code: {activePromo.code}
                        </div>
                    )}

                    <div className="flex items-end justify-between mb-3 sm:mb-4">
                        <div>
                            {activePromo ? (
                                <>
                                    <span className="text-gray-400 text-sm line-through mr-2">
                                        {formatIDR(product.price)}
                                    </span>
                                    <span className="text-xl sm:text-2xl font-bold text-green-600">
                                        {formatIDR(Math.round(product.price * (1 - activePromo.discount / 100)))}
                                    </span>
                                </>
                            ) : (
                                <span className="text-xl sm:text-2xl font-bold text-gray-900">
                                    {formatIDR(product.price)}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* CTA Button - Touch friendly (min 44px) */}
                    <button
                        onClick={() => onBuy?.(product)}
                        className={`w-full h-11 sm:h-[52px] px-4 sm:px-6 rounded-xl font-semibold text-xs sm:text-sm transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] ${isEsim
                            ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40"
                            : "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40"
                            }`}
                    >
                        🛒 Buy Now
                    </button>

                    {/* Quick trust */}
                    <div className="flex items-center justify-center gap-2 sm:gap-4 mt-2 sm:mt-3">
                        <span className="text-[11px] sm:text-xs text-gray-400 flex items-center gap-1">
                            <svg className="w-3 h-3 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                <path
                                    fillRule="evenodd"
                                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                    clipRule="evenodd"
                                />
                            </svg>
                            <span className="hidden sm:inline">{isEsim ? "Instant Delivery" : "Airport Pickup"}</span>
                            <span className="sm:hidden">{isEsim ? "Instant" : "Pickup"}</span>
                        </span>
                        <span className="text-[11px] sm:text-xs text-gray-400 flex items-center gap-1">
                            <svg className="w-3 h-3 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                <path
                                    fillRule="evenodd"
                                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                    clipRule="evenodd"
                                />
                            </svg>
                            Guaranteed
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
