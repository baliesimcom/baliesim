"use client";

// Promo codes are currently deactivated - hide the section
// Uncomment the code below to re-enable when needed

/*
import Link from "next/link";
import { useState, useEffect } from "react";

interface PromoCode {
    code: string;
    discount: number;
    expiresAt: string | null;
    active: boolean;
    maxUses: number | null;
    useCount: number;
    description: string;
}

export default function PromoSection() {
    const [isActive, setIsActive] = useState(true);
    const [promoCodes, setPromoCodes] = useState<PromoCode[]>([]);
    const [loading, setLoading] = useState(true);
    const [promoResult, setPromoResult] = useState<{ success: boolean; message: string; discount?: number } | null>(null);

    // Fetch promo codes from API
    useEffect(() => {
        const fetchPromoCodes = async () => {
            try {
                const response = await fetch("/api/promo/public");
                const data = await response.json();
                if (data.success) {
                    setPromoCodes(data.promos);
                }
            } catch (error) {
                console.error("Error fetching promo codes:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchPromoCodes();
    }, []);

    const handlePromoClick = async (code: string) => {
        try {
            const response = await fetch("/api/promo/public", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ code })
            });
            const data = await response.json();
            setPromoResult(data);

            if (data.success) {
                localStorage.setItem("promoCode", code);
            }
        } catch (error) {
            console.error("Error applying promo code:", error);
        }
    };

    const copyToClipboard = async (code: string) => {
        try {
            await navigator.clipboard.writeText(code);
            alert("Promo code " + code + " copied successfully!");
        } catch (err) {
            console.error("Failed to copy:", err);
        }
    };

    if (loading) {
        return null;
    }

    return (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            {/!* Header with Toggle *!/}
            <div className="text-center mb-12">
                <div className="flex items-center justify-center gap-4 mb-6">
                    <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
                        Promo Code{" "}
                        <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
                            Special
                        </span>
                    </h2>
                </div>
            </div>

            {/!* Active Promo Codes *!/}
            {isActive && promoCodes.length > 0 ? (
                <div className="text-center py-12 bg-white rounded-2xl border-2 border-gray-200">
                    <p className="text-gray-500">No active promo codes at this time.</p>
                </div>
            )}
        </section>
    );
}
*/
