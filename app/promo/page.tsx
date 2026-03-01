"use client";

import { useState } from "react";
import Link from "next/link";

export default function PromoPage() {
    const [promoCode, setPromoCode] = useState("");
    const [promoResult, setPromoResult] = useState<{ success: boolean; message: string; discount?: number } | null>(null);
    const [selectedPromo, setSelectedPromo] = useState<string | null>(null);

    const handlePromoClick = async (code: string) => {
        setPromoCode(code);
        const response = await fetch("/api/promo/public", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ code })
        });
        const data = await response.json();
        setPromoResult(data);

        if (data.success) {
            setSelectedPromo(code);
            localStorage.setItem("promoCode", code);
        } else {
            setSelectedPromo(null);
            localStorage.removeItem("promoCode");
        }
    };

    const clearPromo = () => {
        setPromoCode("");
        setPromoResult(null);
        setSelectedPromo(null);
        localStorage.removeItem("promoCode");

        // Remove promo code from URL
        const url = new URL(window.location.href);
        url.searchParams.delete("code");
        window.history.replaceState({}, "", url.toString());
    };

    const copyToClipboard = async (code: string) => {
        try {
            await navigator.clipboard.writeText(code);
            alert("Promo code " + code + " copied successfully!");
        } catch (err) {
            console.error("Failed to copy:", err);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-white">
            {/* Navigation */}
            <nav className="bg-white/80 backdrop-blur-xl border-b border-purple-200 shadow-sm sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16 md:h-20">
                        <Link href="/" className="flex items-center gap-2">
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center shadow-lg">
                                <span className="text-white font-bold text-sm">B</span>
                            </div>
                            <span className="text-xl font-bold bg-gradient-to-r from-orange-600 to-orange-500 bg-clip-text text-transparent">
                                BaliESIM
                            </span>
                        </Link>
                    </div>
                    <div className="hidden md:flex items-center gap-4">
                        <Link href="/plans" className="text-gray-600 hover:text-orange-600 font-medium transition-colors">
                            Packages
                        </Link>
                        <Link href="/" className="text-gray-600 hover:text-orange-600 font-medium transition-colors">
                            Home
                        </Link>
                        <Link href="/compatibility" className="text-gray-600 hover:text-orange-600 font-medium transition-colors">
                            Compatibility
                        </Link>
                    </div>
                </div>
            </nav>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
                        Promo Code{" "}
                        <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
                            BaliESIM
                        </span>
                    </h1>
                    <p className="text-lg text-gray-600">
                        Check back later for amazing discounts on your eSIM purchase!
                    </p>
                </div>

                {/* Selected Promo Display */}
                {selectedPromo && promoResult && promoResult.success && (
                    <div className="max-w-2xl mx-auto mb-8 p-6 bg-green-50 rounded-2xl border-2 border-green-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-xl font-bold text-green-900 mb-2">
                                    Promo Successfully Applied!
                                </h3>
                                <p className="text-gray-700">
                                    Code: <span className="font-mono font-bold text-green-800 bg-green-200 px-3 py-1 rounded-lg">{selectedPromo}</span>
                                </p>
                                <p className="text-gray-600 mt-1">
                                    Discount: <span className="font-bold text-green-700">{promoResult.discount}%</span>
                                </p>
                            </div>
                            <div className="flex gap-3">
                                <Link
                                    href="/plans"
                                    className="px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors"
                                >
                                    Select Package
                                </Link>
                                <button
                                    onClick={clearPromo}
                                    className="text-gray-600 hover:text-gray-800 px-4 py-2 hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* No Active Codes Message */}
                <div className="text-center py-12 bg-white rounded-2xl border-2 border-gray-100">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">
                        No Active Promo Codes
                    </h2>
                    <p className="text-gray-600 mb-6">
                        Check back later for amazing discounts on your eSIM purchase!
                    </p>
                    <p className="text-sm text-gray-500 mt-4">
                        Promo codes are currently deactivated.
                    </p>
                </div>

                {/* FAQ Section */}
                <div className="mt-12">
                    <div className="bg-white rounded-2xl border border-gray-100 p-6">
                        <h3 className="text-xl font-bold text-gray-900 mb-4">
                            Frequently Asked Questions
                        </h3>
                        <div className="space-y-4">
                            <div>
                                <h4 className="font-semibold text-gray-900 mb-1">Can I use more than one promo code?</h4>
                                <p className="text-gray-600 text-sm">No, only one promo code can be used per purchase.</p>
                            </div>
                            <div>
                                <h4 className="font-semibold text-gray-900 mb-1">What if code doesn't work?</h4>
                                <p className="text-gray-600 text-sm">Make sure code you entered is correct and still active.</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-12 text-center">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-gray-600 hover:text-orange-600 font-medium transition-colors"
                    >
                        Back to Home
                    </Link>
                </div>
            </div>
        </div>
    );
}
