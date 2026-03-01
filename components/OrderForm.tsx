"use client";

import { useState, useEffect, useRef } from "react";
import { Product, formatIDR } from "@/data/products";

export interface OrderPaymentData {
    orderId: string;
    name: string;
    email: string;
    nationality: string;
    whatsapp: string;
    arrivalDate: string;
    flightNumber: string;
    packageName: string;
    originalPrice: number;
    discount: number;
    totalPaid: number;
    midtransId: string;
}

interface OrderFormProps {
    selectedProduct: Product;
    onClose: () => void;
    onChangePackage: () => void;
    onPaymentSuccess?: (data: OrderPaymentData) => void;
}

interface PromoCode {
    code: string;
    discount: number;
    active: boolean;
    expiresAt: string | null;
}

const nationalities = [
    "Australian", "American", "British", "Canadian", "Chinese", "Dutch",
    "French", "German", "Indian", "Indonesian", "Italian", "Japanese",
    "Korean", "Malaysian", "New Zealander", "Russian", "Singaporean",
    "Spanish", "Swedish", "Thai", "Other",
];

export default function OrderForm({ selectedProduct, onClose, onChangePackage, onPaymentSuccess }: OrderFormProps) {
    const [promo, setPromo] = useState<PromoCode | null>(null);
    const [userPromoCode, setUserPromoCode] = useState<string | null>(null);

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
                    const now = new Date();
                    const active = data.promos.find((p: PromoCode) =>
                        p.active &&
                        (!p.expiresAt || new Date(p.expiresAt) > now)
                    );
                    setPromo(active || null);
                }
            } catch (error) {
                console.error("Failed to fetch promo:", error);
            }
        };
        fetchPromo();

        // Check for user's promo code from localStorage
        const storedCode = localStorage.getItem("promoCode");
        if (storedCode) {
            setUserPromoCode(storedCode);
        }
    }, []);

    const discountedPrice = promo
        ? Math.round(selectedProduct.price * (1 - promo.discount / 100))
        : selectedProduct.price;
    const hasDiscount = promo && discountedPrice < selectedProduct.price;
    const discountAmount = selectedProduct.price - discountedPrice;
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        nationality: "",
        whatsapp: "",
        arrivalDate: "",
        flightNumber: "",
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [paymentError, setPaymentError] = useState<string | null>(null);
    const orderDataRef = useRef<OrderPaymentData | null>(null);

    const isEsim = selectedProduct.type === "ESIM";

    // Load Midtrans Snap.js
    useEffect(() => {
        const clientKey = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY;
        if (!clientKey) return;

        const existingScript = document.getElementById("midtrans-snap");
        if (existingScript) return;

        const script = document.createElement("script");
        script.id = "midtrans-snap";
        script.src = "https://app.sandbox.midtrans.com/snap/snap.js";
        script.setAttribute("data-client-key", clientKey);
        script.async = true;
        document.head.appendChild(script);
    }, []);

    const validate = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.name.trim()) newErrors.name = "Full name is required";
        if (!formData.email.trim()) {
            newErrors.email = "Email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = "Please enter a valid email";
        }
        if (!formData.nationality) newErrors.nationality = "Nationality is required";
        if (!formData.arrivalDate) newErrors.arrivalDate = "Arrival date is required";
        if (!formData.flightNumber.trim()) newErrors.flightNumber = "Flight number is required";

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;

        setIsSubmitting(true);
        setPaymentError(null);

        try {
            // Generate unique order ID
            const orderId = `BALI-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

            // Request Snap token from our API
            const response = await fetch("/api/payment/midtrans", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    orderId,
                    amount: discountedPrice,
                    packageName: `${selectedProduct.name} (${selectedProduct.dataAmount}GB / ${selectedProduct.duration} Days)`,
                    customerName: formData.name,
                    customerEmail: formData.email,
                    customerPhone: formData.whatsapp,
                    packageId: selectedProduct.id,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Failed to create payment");
            }

            // Open Midtrans Snap popup
            if (window.snap) {
                setIsSubmitting(false);
                window.snap.pay(data.token, {
                    onSuccess: (result) => {
                        const orderPaymentData: OrderPaymentData = {
                            orderId,
                            name: formData.name,
                            email: formData.email,
                            nationality: formData.nationality,
                            whatsapp: formData.whatsapp,
                            arrivalDate: formData.arrivalDate,
                            flightNumber: formData.flightNumber,
                            packageName: `${selectedProduct.name} (${selectedProduct.dataAmount}GB / ${selectedProduct.duration} Days)`,
                            originalPrice: selectedProduct.price,
                            discount: hasDiscount ? discountAmount : 0,
                            totalPaid: discountedPrice,
                            midtransId: result?.transaction_id || orderId,
                        };
                        orderDataRef.current = orderPaymentData;
                        setIsSubmitted(true);
                        if (onPaymentSuccess) {
                            onPaymentSuccess(orderPaymentData);
                        }
                    },
                    onPending: () => {
                        setPaymentError("Payment is pending. Please complete your payment.");
                    },
                    onError: () => {
                        setPaymentError("Payment failed. Please try again.");
                    },
                    onClose: () => {
                        // User closed the popup without paying
                    },
                });
            } else {
                throw new Error("Payment system is loading. Please try again.");
            }
        } catch (err) {
            setIsSubmitting(false);
            setPaymentError(err instanceof Error ? err.message : "Something went wrong");
        }
    };

    const handleChange = (field: string, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors((prev) => {
                const next = { ...prev };
                delete next[field];
                return next;
            });
        }
    };

    // Success state - payment confirmed, proceed to KYC
    if (isSubmitted) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                <div className="bg-white rounded-3xl max-w-md w-full p-8 text-center shadow-2xl animate-fade-in-up">
                    <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-100 flex items-center justify-center">
                        <span className="text-4xl">💳</span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Payment Confirmed!</h3>
                    <p className="text-gray-600 mb-2">
                        Thank you, <span className="font-semibold">{formData.name}</span>!
                    </p>
                    <p className="text-sm text-gray-500 mb-6">
                        Your payment of <span className="font-semibold text-gray-700">{formatIDR(discountedPrice)}</span> has been received.
                        One more step — we need to verify your identity for SIM activation.
                    </p>

                    {/* Order summary */}
                    <div className="bg-gray-50 rounded-2xl p-4 mb-6 text-left">
                        <div className="flex items-center gap-3 mb-3">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${isEsim ? "bg-orange-50" : "bg-blue-50"}`}>
                                {selectedProduct.emoji}
                            </div>
                            <div>
                                <p className="font-semibold text-gray-900 text-sm">{selectedProduct.name}</p>
                                <p className="text-xs text-gray-500">{selectedProduct.dataAmount}GB · {selectedProduct.duration} Days</p>
                            </div>
                            <p className="ml-auto font-bold text-gray-900 text-sm">{formatIDR(discountedPrice)}</p>
                        </div>
                        <div className="text-xs text-gray-500 space-y-1">
                            <p>📅 Arrival: {formData.arrivalDate}</p>
                            <p>✈️ Flight: {formData.flightNumber}</p>
                        </div>
                    </div>

                    <button
                        onClick={() => orderDataRef.current && onPaymentSuccess?.(orderDataRef.current)}
                        className="w-full py-3.5 px-6 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-xl shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 transition-all duration-300 flex items-center justify-center gap-2"
                    >
                        Proceed to Verification
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                        </svg>
                    </button>

                    <p className="text-xs text-gray-400 mt-3">Required by Indonesian telecom regulation</p>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-2 sm:p-4 pt-4 sm:pt-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
            <div className="bg-white rounded-2xl sm:rounded-3xl max-w-2xl w-full max-h-[95vh] sm:max-h-[90vh] overflow-y-auto shadow-2xl animate-fade-in-up my-auto">
                {/* Header */}
                <div className="sticky top-0 bg-white rounded-t-2xl sm:rounded-t-3xl border-b border-gray-100 px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between z-10">
                    <h2 className="text-xl font-bold text-gray-900">Complete Your Order</h2>
                    <button
                        onClick={onClose}
                        className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-500 hover:text-gray-700 hover:bg-gray-200 transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="p-4 sm:p-6">
                    {/* Selected Package Display */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-500 mb-2">Selected Plan</label>
                        <div className={`rounded-2xl border-2 p-4 ${isEsim ? "border-orange-200 bg-orange-50/50" : "border-blue-200 bg-blue-50/50"}`}>
                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                                <div className="flex items-center gap-4 w-full sm:w-auto">
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0 ${isEsim ? "bg-orange-100" : "bg-blue-100"}`}>
                                        {selectedProduct.emoji}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2 mb-1">
                                            <h3 className="text-lg font-bold text-gray-900 truncate">{selectedProduct.name}</h3>
                                            {selectedProduct.badge && (
                                                <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full flex-shrink-0 ${selectedProduct.badge === "Best Seller"
                                                    ? "bg-orange-500 text-white"
                                                    : selectedProduct.badge === "Premium"
                                                        ? "bg-gray-800 text-white"
                                                        : selectedProduct.badge === "Best Value"
                                                            ? "bg-green-500 text-white"
                                                            : "bg-orange-100 text-orange-700"
                                                    }`}>
                                                    {selectedProduct.badge}
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-600">
                                            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-medium ${isEsim ? "bg-orange-100 text-orange-600" : "bg-blue-100 text-blue-600"}`}>
                                                {isEsim ? "eSIM" : "Physical SIM"}
                                            </span>
                                            <span className="whitespace-nowrap">{selectedProduct.dataAmount}GB</span>
                                            <span className="hidden xs:inline">·</span>
                                            <span className="whitespace-nowrap">{selectedProduct.duration} Days</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="w-full sm:w-auto sm:text-right pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 sm:ml-auto">
                                    <p className="text-xl sm:text-2xl font-bold text-gray-900">{formatIDR(selectedProduct.price)}</p>
                                </div>
                            </div>

                            {/* Change Package Button */}
                            <button
                                onClick={onChangePackage}
                                className="mt-3 w-full py-2.5 px-4 border-2 border-dashed border-gray-300 rounded-xl text-sm font-medium text-gray-500 hover:text-orange-600 hover:border-orange-300 hover:bg-orange-50 transition-all duration-200 flex items-center justify-center gap-2"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                </svg>
                                Change Package
                            </button>
                        </div>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="text-sm font-medium text-gray-500 mb-1 flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-xs font-bold">1</span>
                            Your Information
                        </div>

                        {/* Name */}
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1.5">
                                Full Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                id="name"
                                type="text"
                                value={formData.name}
                                onChange={(e) => handleChange("name", e.target.value)}
                                placeholder="e.g. John Smith"
                                className={`w-full px-4 py-3 rounded-xl border-2 text-sm transition-colors focus:outline-none focus:ring-0 ${errors.name
                                    ? "border-red-300 bg-red-50 focus:border-red-400"
                                    : "border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white"
                                    }`}
                            />
                            {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
                        </div>

                        {/* Email */}
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
                                Email Address <span className="text-red-500">*</span>
                            </label>
                            <input
                                id="email"
                                type="email"
                                value={formData.email}
                                onChange={(e) => handleChange("email", e.target.value)}
                                placeholder="e.g. john@example.com"
                                className={`w-full px-4 py-3 rounded-xl border-2 text-sm transition-colors focus:outline-none focus:ring-0 ${errors.email
                                    ? "border-red-300 bg-red-50 focus:border-red-400"
                                    : "border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white"
                                    }`}
                            />
                            {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
                            <p className="mt-1 text-xs text-gray-400">We&apos;ll send your {isEsim ? "eSIM QR code" : "order confirmation"} here</p>
                        </div>

                        {/* Nationality */}
                        <div>
                            <label htmlFor="nationality" className="block text-sm font-medium text-gray-700 mb-1.5">
                                Nationality <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <select
                                    id="nationality"
                                    value={formData.nationality}
                                    onChange={(e) => handleChange("nationality", e.target.value)}
                                    className={`w-full px-4 py-3 rounded-xl border-2 text-sm transition-colors focus:outline-none focus:ring-0 appearance-none ${errors.nationality
                                        ? "border-red-300 bg-red-50 focus:border-red-400"
                                        : "border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white"
                                        } ${!formData.nationality ? "text-gray-400" : "text-gray-900"}`}
                                >
                                    <option value="" disabled>Select your nationality</option>
                                    {nationalities.map((nat) => (
                                        <option key={nat} value={nat}>{nat}</option>
                                    ))}
                                </select>
                                <svg className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </div>
                            {errors.nationality && <p className="mt-1 text-xs text-red-500">{errors.nationality}</p>}
                        </div>

                        {/* WhatsApp */}
                        <div>
                            <label htmlFor="whatsapp" className="block text-sm font-medium text-gray-700 mb-1.5">
                                WhatsApp Number <span className="text-gray-400 text-xs font-normal">(optional)</span>
                            </label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">+</span>
                                <input
                                    id="whatsapp"
                                    type="tel"
                                    value={formData.whatsapp}
                                    onChange={(e) => handleChange("whatsapp", e.target.value)}
                                    placeholder="e.g. 61 412 345 678"
                                    className="w-full pl-8 pr-4 py-3 rounded-xl border-2 border-gray-200 bg-gray-50 text-sm transition-colors focus:outline-none focus:ring-0 focus:border-orange-400 focus:bg-white"
                                />
                            </div>
                            <p className="mt-1 text-xs text-gray-400">For real-time activation support via WhatsApp</p>
                        </div>

                        <div className="text-sm font-medium text-gray-500 mb-1 flex items-center gap-2 pt-2">
                            <span className="w-6 h-6 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-xs font-bold">2</span>
                            Travel Details
                        </div>

                        {/* Arrival Date & Flight Number - 2 columns */}
                        <div className="grid sm:grid-cols-2 gap-4">
                            {/* Arrival Date */}
                            <div>
                                <label htmlFor="arrivalDate" className="block text-sm font-medium text-gray-700 mb-1.5">
                                    Arrival Date in Bali <span className="text-red-500">*</span>
                                </label>
                                <input
                                    id="arrivalDate"
                                    type="date"
                                    value={formData.arrivalDate}
                                    onChange={(e) => handleChange("arrivalDate", e.target.value)}
                                    min={new Date().toISOString().split("T")[0]}
                                    className={`w-full px-4 py-3 rounded-xl border-2 text-sm transition-colors focus:outline-none focus:ring-0 ${errors.arrivalDate
                                        ? "border-red-300 bg-red-50 focus:border-red-400"
                                        : "border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white"
                                        }`}
                                />
                                {errors.arrivalDate && <p className="mt-1 text-xs text-red-500">{errors.arrivalDate}</p>}
                            </div>

                            {/* Flight Number */}
                            <div>
                                <label htmlFor="flightNumber" className="block text-sm font-medium text-gray-700 mb-1.5">
                                    Flight Number <span className="text-red-500">*</span>
                                </label>
                                <input
                                    id="flightNumber"
                                    type="text"
                                    value={formData.flightNumber}
                                    onChange={(e) => handleChange("flightNumber", e.target.value.toUpperCase())}
                                    placeholder="e.g. QF 44"
                                    className={`w-full px-4 py-3 rounded-xl border-2 text-sm transition-colors focus:outline-none focus:ring-0 ${errors.flightNumber
                                        ? "border-red-300 bg-red-50 focus:border-red-400"
                                        : "border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white"
                                        }`}
                                />
                                {errors.flightNumber && <p className="mt-1 text-xs text-red-500">{errors.flightNumber}</p>}
                            </div>
                        </div>

                        {/* Divider */}
                        <div className="border-t border-gray-100 pt-4">
                            {/* Order Summary */}
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-sm text-gray-500">Subtotal</span>
                                <span className={`text-sm font-medium ${hasDiscount ? "text-gray-400 line-through" : "text-gray-700"}`}>{formatIDR(selectedProduct.price)}</span>
                            </div>
                            {hasDiscount && (
                                <div className="flex items-center justify-between mb-2 bg-green-50 rounded-lg px-3 py-2 -mx-1">
                                    <span className="text-sm text-green-700 flex items-center gap-1.5 font-medium">
                                        🎉 {promo.code} - {promo.discount}% OFF
                                    </span>
                                    <span className="text-sm font-bold text-green-600">-{formatIDR(discountAmount)}</span>
                                </div>
                            )}
                            <div className="flex items-center justify-between mb-4">
                                <span className="text-sm text-gray-500">Processing Fee</span>
                                <span className="text-sm font-medium text-green-600">Free</span>
                            </div>
                            <div className="flex items-center justify-between mb-6 pt-3 border-t border-gray-100">
                                <span className="text-base font-bold text-gray-900">Total</span>
                                <span className="text-2xl font-bold text-gray-900">{formatIDR(discountedPrice)}</span>
                            </div>

                            {/* Payment Error */}
                            {paymentError && (
                                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-2xl">
                                    <div className="flex items-start gap-2 mb-3">
                                        <span className="text-red-500 text-sm mt-0.5">⚠️</span>
                                        <p className="text-sm text-red-700 font-medium">{paymentError}</p>
                                    </div>

                                    <div className="flex flex-wrap gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setPaymentError(null)}
                                            className="text-xs font-semibold text-red-600 hover:text-red-800 underline decoration-red-300 underline-offset-4"
                                        >
                                            Dismiss
                                        </button>

                                        {/* Sandbox Testing Utility */}
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const orderId = `TEST-${Date.now()}`;
                                                const orderPaymentData: OrderPaymentData = {
                                                    orderId,
                                                    name: formData.name || "Test User",
                                                    email: formData.email || "test@example.com",
                                                    nationality: formData.nationality || "Other",
                                                    whatsapp: formData.whatsapp || "0",
                                                    arrivalDate: formData.arrivalDate || "2026-01-01",
                                                    flightNumber: formData.flightNumber || "TEST123",
                                                    packageName: `${selectedProduct.name} (${selectedProduct.dataAmount}GB / ${selectedProduct.duration} Days)`,
                                                    originalPrice: selectedProduct.price,
                                                    discount: hasDiscount ? discountAmount : 0,
                                                    totalPaid: discountedPrice,
                                                    midtransId: "SIMULATED_SUCCESS",
                                                };
                                                orderDataRef.current = orderPaymentData;
                                                setIsSubmitted(true);
                                                setPaymentError(null); // Clear any payment error
                                                if (onPaymentSuccess) onPaymentSuccess(orderPaymentData);
                                            }}
                                            className="text-xs font-bold text-orange-600 hover:text-orange-700 bg-orange-100/50 hover:bg-orange-100 px-3 py-1.5 rounded-lg transition-colors border border-orange-200"
                                        >
                                            🧪 Simulate Success (Testing)
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className={`w-full py-4 px-6 rounded-xl font-semibold text-base transition-all duration-300 transform ${isSubmitting
                                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                                    : "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 hover:scale-[1.02]"
                                    }`}
                            >
                                {isSubmitting ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                                        </svg>
                                        Processing...
                                    </span>
                                ) : (
                                    `Proceed to Pay ${formatIDR(discountedPrice)}`
                                )}
                            </button>

                            {/* Trust signals */}
                            <div className="flex items-center justify-center gap-4 mt-4 flex-wrap">
                                <span className="text-xs text-gray-400 flex items-center gap-1">
                                    <svg className="w-3 h-3 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                                    </svg>
                                    Secure Checkout
                                </span>
                                <span className="text-xs text-gray-400 flex items-center gap-1">
                                    <svg className="w-3 h-3 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                    </svg>
                                    Money-Back Guarantee
                                </span>
                                <span className="text-xs text-gray-400 flex items-center gap-1">
                                    <svg className="w-3 h-3 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                    </svg>
                                    {isEsim ? "Instant Delivery" : "Airport Pickup"}
                                </span>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
