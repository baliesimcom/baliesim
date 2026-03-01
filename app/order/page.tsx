"use client";

import { useState, useEffect } from "react";
import { products, formatIDR, Product } from "@/data/products";
import Link from "next/link";

interface PromoCode {
    code: string;
    discount: number;
    active: boolean;
    expiresAt: string | null;
}

export interface OrderData {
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
    passportUrl: string;
    imei: string;
}

const nationalities = [
    "Australian", "American", "British", "Canadian", "Chinese", "Dutch",
    "French", "German", "Indian", "Indonesian", "Italian", "Japanese",
    "Korean", "Malaysian", "New Zealander", "Russian", "Singaporean",
    "Spanish", "Swedish", "Thai", "Other",
];

type Step = "plans" | "details" | "payment" | "kyc" | "success";

export default function OrderPage() {
    const [step, setStep] = useState<Step>("plans");
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        nationality: "",
        whatsapp: "",
        arrivalDate: "",
        flightNumber: "",
        imei: "",
        passport: null as File | null,
        passportPreview: null as string | null,
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [paymentError, setPaymentError] = useState<string | null>(null);
    const [orderData, setOrderData] = useState<OrderData | null>(null);
    const [promo, setPromo] = useState<PromoCode | null>(null);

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
    }, []);

    const discountedPrice = promo && selectedProduct
        ? Math.round(selectedProduct.price * (1 - promo.discount / 100))
        : selectedProduct ? selectedProduct.price : 0;
    const hasDiscount = promo && selectedProduct && discountedPrice < selectedProduct.price;
    const discountAmount = selectedProduct ? selectedProduct.price - discountedPrice : 0;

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

    const validateStep = (currentStep: Step): boolean => {
        const newErrors: Record<string, string> = {};

        if (currentStep === "details") {
            if (!formData.name.trim()) newErrors.name = "Full name is required";
            if (!formData.email.trim()) {
                newErrors.email = "Email is required";
            } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
                newErrors.email = "Please enter a valid email";
            }
            if (!formData.nationality) newErrors.nationality = "Nationality is required";
            if (!formData.arrivalDate) newErrors.arrivalDate = "Arrival date is required";
            if (!formData.flightNumber.trim()) newErrors.flightNumber = "Flight number is required";
        }

        if (currentStep === "kyc") {
            if (!formData.imei.trim()) newErrors.imei = "IMEI number is required";
            if (!formData.passport) newErrors.passport = "Passport photo is required";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSelectProduct = (product: Product) => {
        setSelectedProduct(product);
        setStep("details");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDetailsSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (validateStep("details")) {
            setStep("payment");
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    };

    const handlePayment = async () => {
        if (!selectedProduct) return;

        setIsSubmitting(true);
        setPaymentError(null);

        try {
            const orderId = `BALI-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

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

            if (window.snap) {
                window.snap.pay(data.token, {
                    onSuccess: async (result) => {
                        const newOrderData: OrderData = {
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
                            passportUrl: "",
                            imei: formData.imei,
                        };
                        setOrderData(newOrderData);
                        setStep("kyc");
                        setIsSubmitting(false);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                    },
                    onPending: () => {
                        setPaymentError("Payment is pending. Please complete your payment.");
                        setIsSubmitting(false);
                    },
                    onError: () => {
                        setPaymentError("Payment failed. Please try again.");
                        setIsSubmitting(false);
                    },
                    onClose: () => {
                        setIsSubmitting(false);
                    },
                });
            }
        } catch (err) {
            setIsSubmitting(false);
            setPaymentError(err instanceof Error ? err.message : "Something went wrong");
        }
    };

    const handleKYCSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateStep("kyc") || !orderData) return;

        setIsSubmitting(true);

        try {
            const formDataToSend = new FormData();
            formDataToSend.append("orderId", orderData.orderId);
            formDataToSend.append("name", formData.name);
            formDataToSend.append("email", formData.email);
            formDataToSend.append("nationality", formData.nationality);
            formDataToSend.append("whatsapp", formData.whatsapp);
            formDataToSend.append("arrivalDate", formData.arrivalDate);
            formDataToSend.append("flightNumber", formData.flightNumber);
            formDataToSend.append("packageName", orderData.packageName);
            formDataToSend.append("originalPrice", orderData.originalPrice.toString());
            formDataToSend.append("discount", orderData.discount.toString());
            formDataToSend.append("totalPaid", orderData.totalPaid.toString());
            formDataToSend.append("paymentStatus", "PAID");  // Keep payment status as PAID
            formDataToSend.append("midtransId", orderData.midtransId);
            formDataToSend.append("imei", formData.imei);
            if (formData.passport) {
                formDataToSend.append("passport", formData.passport);
            }

            const response = await fetch("/api/order", {
                method: "POST",
                body: formDataToSend,
            });

            const result = await response.json();

            if (response.ok) {
                setStep("success");
                window.scrollTo({ top: 0, behavior: "smooth" });
            } else {
                throw new Error(result.error || "Failed to submit order");
            }
        } catch (err) {
            alert(err instanceof Error ? err.message : "Something went wrong");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                setErrors({ ...errors, passport: "File size must be less than 5MB" });
                return;
            }
            if (!["image/jpeg", "image/png", "image/jpg"].includes(file.type)) {
                setErrors({ ...errors, passport: "Only JPEG and PNG files are allowed" });
                return;
            }
            setFormData({ ...formData, passport: file });
            setErrors({ ...errors, passport: "" });
        }
    };

    // Step 1: Select Plan
    if (step === "plans") {
        return (
            <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-12 px-4">
                <div className="max-w-6xl mx-auto">
                    {/* Header */}
                    <div className="text-center mb-12">
                        <Link href="/" className="inline-flex items-center text-gray-500 hover:text-orange-600 mb-6 transition-colors">
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                            Back to Home
                        </Link>
                        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                            Choose Your Plan
                        </h1>
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                            Select the perfect eSIM or physical SIM for your Bali adventure
                        </p>
                    </div>

                    {/* Progress Steps */}
                    <div className="flex items-center justify-center mb-12">
                        <div className="flex items-center space-x-4">
                            <div className="flex items-center">
                                <div className="w-10 h-10 rounded-full bg-orange-500 text-white flex items-center justify-center font-bold">1</div>
                                <span className="ml-2 font-medium text-gray-900">Select Plan</span>
                            </div>
                            <div className="w-12 h-0.5 bg-gray-200"></div>
                            <div className="flex items-center opacity-50">
                                <div className="w-10 h-10 rounded-full bg-gray-200 text-gray-500 flex items-center justify-center font-bold">2</div>
                                <span className="ml-2 font-medium text-gray-500">Details</span>
                            </div>
                            <div className="w-12 h-0.5 bg-gray-200"></div>
                            <div className="flex items-center opacity-50">
                                <div className="w-10 h-10 rounded-full bg-gray-200 text-gray-500 flex items-center justify-center font-bold">3</div>
                                <span className="ml-2 font-medium text-gray-500">Payment</span>
                            </div>
                            <div className="w-12 h-0.5 bg-gray-200"></div>
                            <div className="flex items-center opacity-50">
                                <div className="w-10 h-10 rounded-full bg-gray-200 text-gray-500 flex items-center justify-center font-bold">4</div>
                                <span className="ml-2 font-medium text-gray-500">Complete</span>
                            </div>
                        </div>
                    </div>

                    {/* Product Grid */}
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {products.map((product) => {
                            const isEsim = product.type === "ESIM";
                            const productDiscountedPrice = promo
                                ? Math.round(product.price * (1 - promo.discount / 100))
                                : product.price;
                            const isDiscounted = promo && productDiscountedPrice < product.price;
                            return (
                                <div
                                    key={product.id}
                                    className="bg-white rounded-2xl border-2 overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer group"
                                    onClick={() => handleSelectProduct(product)}
                                >
                                    {product.badge && (
                                        <div className="bg-gradient-to-r from-orange-500 to-amber-500 text-white text-xs font-bold px-3 py-1 text-center">
                                            {product.badge}
                                        </div>
                                    )}
                                    <div className="p-6">
                                        <div className={`w-16 h-16 rounded-2xl ${isEsim ? "bg-orange-100" : "bg-blue-100"} flex items-center justify-center text-3xl mb-4 group-hover:scale-110 transition-transform`}>
                                            {product.emoji}
                                        </div>
                                        <h3 className="text-xl font-bold text-gray-900 mb-2">{product.name}</h3>
                                        <div className="flex items-center gap-2 mb-3">
                                            <span className={`text-xs font-medium px-2 py-1 rounded-full ${isEsim ? "bg-orange-100 text-orange-600" : "bg-blue-100 text-blue-600"}`}>
                                                {isEsim ? "eSIM" : "Physical SIM"}
                                            </span>
                                        </div>
                                        <div className="space-y-2 mb-4">
                                            <div className="flex items-center text-sm text-gray-600">
                                                <svg className="w-4 h-4 mr-2 text-orange-500" fill="currentColor" viewBox="0 0 20 20">
                                                    <path d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z" />
                                                    <path d="M12 2.252A8.014 8.014 0 0117.748 8H12V2.252z" />
                                                </svg>
                                                {product.dataAmount}GB Data
                                            </div>
                                            <div className="flex items-center text-sm text-gray-600">
                                                <svg className="w-4 h-4 mr-2 text-orange-500" fill="currentColor" viewBox="0 0 20 20">
                                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                                                </svg>
                                                {product.duration} Days
                                            </div>
                                        </div>
                                        <div className="pt-4 border-t border-gray-100">
                                            <div className="flex items-baseline gap-2">
                                                <span className={`text-2xl font-bold ${isDiscounted ? "text-gray-400 line-through text-lg" : "text-gray-900"}`}>
                                                    {formatIDR(product.price)}
                                                </span>
                                                {isDiscounted && (
                                                    <span className="text-2xl font-bold text-green-600">
                                                        {formatIDR(productDiscountedPrice)}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="bg-gray-50 px-6 py-3">
                                        <button className="w-full py-2.5 bg-gray-900 text-white rounded-xl font-medium hover:bg-orange-600 transition-colors flex items-center justify-center gap-2">
                                            Select Plan
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        );
    }

    // Step 2: Enter Details
    if (step === "details") {
        return (
            <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-12 px-4">
                <div className="max-w-2xl mx-auto">
                    {/* Header */}
                    <div className="mb-8">
                        <button onClick={() => setStep("plans")} className="inline-flex items-center text-gray-500 hover:text-orange-600 mb-4 transition-colors">
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                            Back to Plans
                        </button>
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Details</h1>
                        <p className="text-gray-600">Please provide your information to continue</p>
                    </div>

                    {/* Progress Steps */}
                    <div className="flex items-center justify-center mb-8">
                        <div className="flex items-center space-x-2 sm:space-x-4 overflow-x-auto pb-2">
                            <div className="flex items-center">
                                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-green-500 text-white flex items-center justify-center text-sm font-bold">✓</div>
                            </div>
                            <div className="w-8 h-0.5 bg-green-500"></div>
                            <div className="flex items-center">
                                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-orange-500 text-white flex items-center justify-center text-sm font-bold">2</div>
                                <span className="ml-1 sm:ml-2 text-sm font-medium text-gray-900 hidden sm:inline">Details</span>
                            </div>
                            <div className="w-8 h-0.5 bg-gray-200"></div>
                            <div className="flex items-center opacity-50">
                                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gray-200 text-gray-500 flex items-center justify-center text-sm font-bold">3</div>
                            </div>
                            <div className="w-8 h-0.5 bg-gray-200"></div>
                            <div className="flex items-center opacity-50">
                                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gray-200 text-gray-500 flex items-center justify-center text-sm font-bold">4</div>
                            </div>
                        </div>
                    </div>

                    {/* Selected Plan Card */}
                    {selectedProduct && (
                        <div className="bg-gradient-to-r from-orange-50 to-amber-50 rounded-2xl p-4 mb-6 border border-orange-200">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center text-2xl">
                                    {selectedProduct.emoji}
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-bold text-gray-900">{selectedProduct.name}</h3>
                                    <p className="text-sm text-gray-600">{selectedProduct.dataAmount}GB · {selectedProduct.duration} Days</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-lg font-bold text-gray-900">{formatIDR(discountedPrice)}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Form */}
                    <div className="bg-white rounded-2xl shadow-sm p-6 sm:p-8">
                        <form onSubmit={handleDetailsSubmit} className="space-y-5">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h3>

                            {/* Name */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                    Full Name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="e.g. John Smith"
                                    className={`w-full px-4 py-3 rounded-xl border-2 text-sm focus:outline-none focus:ring-0 transition-colors ${errors.name
                                        ? "border-red-300 bg-red-50 focus:border-red-400"
                                        : "border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white"
                                        }`}
                                />
                                {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
                            </div>

                            {/* Email */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                    Email Address <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    placeholder="e.g. john@example.com"
                                    className={`w-full px-4 py-3 rounded-xl border-2 text-sm focus:outline-none focus:ring-0 transition-colors ${errors.email
                                        ? "border-red-300 bg-red-50 focus:border-red-400"
                                        : "border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white"
                                        }`}
                                />
                                {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
                            </div>

                            {/* Nationality */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                    Nationality <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <select
                                        value={formData.nationality}
                                        onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
                                        className={`w-full px-4 py-3 rounded-xl border-2 text-sm focus:outline-none focus:ring-0 appearance-none transition-colors ${errors.nationality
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
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                    WhatsApp Number <span className="text-gray-400 text-xs font-normal">(optional)</span>
                                </label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">+</span>
                                    <input
                                        type="tel"
                                        value={formData.whatsapp}
                                        onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                                        placeholder="e.g. 61 412 345 678"
                                        className="w-full pl-8 pr-4 py-3 rounded-xl border-2 border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-0 focus:border-orange-400 focus:bg-white"
                                    />
                                </div>
                            </div>

                            <h3 className="text-lg font-semibold text-gray-900 mb-4 pt-4 border-t border-gray-100">Travel Details</h3>

                            {/* Arrival Date */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                    Arrival Date in Bali <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="date"
                                    value={formData.arrivalDate}
                                    onChange={(e) => setFormData({ ...formData, arrivalDate: e.target.value })}
                                    min={new Date().toISOString().split("T")[0]}
                                    className={`w-full px-4 py-3 rounded-xl border-2 text-sm focus:outline-none focus:ring-0 transition-colors ${errors.arrivalDate
                                        ? "border-red-300 bg-red-50 focus:border-red-400"
                                        : "border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white"
                                        }`}
                                />
                                {errors.arrivalDate && <p className="mt-1 text-xs text-red-500">{errors.arrivalDate}</p>}
                            </div>

                            {/* Flight Number */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                    Flight Number <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={formData.flightNumber}
                                    onChange={(e) => setFormData({ ...formData, flightNumber: e.target.value.toUpperCase() })}
                                    placeholder="e.g. QF 44"
                                    className={`w-full px-4 py-3 rounded-xl border-2 text-sm focus:outline-none focus:ring-0 transition-colors ${errors.flightNumber
                                        ? "border-red-300 bg-red-50 focus:border-red-400"
                                        : "border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white"
                                        }`}
                                />
                                {errors.flightNumber && <p className="mt-1 text-xs text-red-500">{errors.flightNumber}</p>}
                            </div>

                            {/* Submit */}
                            <button
                                type="submit"
                                className="w-full py-4 px-6 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-xl shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 transition-all duration-300 flex items-center justify-center gap-2"
                            >
                                Continue to Payment
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        );
    }

    // Step 3: Payment
    if (step === "payment") {
        return (
            <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-12 px-4">
                <div className="max-w-2xl mx-auto">
                    {/* Header */}
                    <div className="mb-8 text-center">
                        <button onClick={() => setStep("details")} className="inline-flex items-center text-gray-500 hover:text-orange-600 mb-4 transition-colors">
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                            Back to Details
                        </button>
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">Complete Payment</h1>
                        <p className="text-gray-600">Review your order and proceed to secure payment</p>
                    </div>

                    {/* Progress Steps */}
                    <div className="flex items-center justify-center mb-8">
                        <div className="flex items-center space-x-2 sm:space-x-4 overflow-x-auto pb-2">
                            <div className="flex items-center">
                                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-green-500 text-white flex items-center justify-center text-sm font-bold">✓</div>
                            </div>
                            <div className="w-8 h-0.5 bg-green-500"></div>
                            <div className="flex items-center">
                                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-green-500 text-white flex items-center justify-center text-sm font-bold">✓</div>
                            </div>
                            <div className="w-8 h-0.5 bg-green-500"></div>
                            <div className="flex items-center">
                                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-orange-500 text-white flex items-center justify-center text-sm font-bold">3</div>
                                <span className="ml-1 sm:ml-2 text-sm font-medium text-gray-900 hidden sm:inline">Payment</span>
                            </div>
                            <div className="w-8 h-0.5 bg-gray-200"></div>
                            <div className="flex items-center opacity-50">
                                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gray-200 text-gray-500 flex items-center justify-center text-sm font-bold">4</div>
                            </div>
                        </div>
                    </div>

                    {/* Order Summary Card */}
                    <div className="bg-white rounded-2xl shadow-sm p-6 sm:p-8 mb-6">
                        {selectedProduct && (
                            <>
                                <div className="flex items-center gap-4 pb-6 border-b border-gray-100 mb-6">
                                    <div className="w-16 h-16 rounded-2xl bg-orange-100 flex items-center justify-center text-3xl">
                                        {selectedProduct.emoji}
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="font-bold text-gray-900">{selectedProduct.name}</h3>
                                        <p className="text-sm text-gray-600">{selectedProduct.dataAmount}GB · {selectedProduct.duration} Days</p>
                                        <p className="text-sm text-gray-500">Customer: {formData.name}</p>
                                        <p className="text-sm text-gray-500">Arrival: {formData.arrivalDate}</p>
                                    </div>
                                </div>

                                <div className="space-y-3 mb-6">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500">Subtotal</span>
                                        <span className={hasDiscount ? "text-gray-400 line-through" : "text-gray-900 font-medium"}>
                                            {formatIDR(selectedProduct.price)}
                                        </span>
                                    </div>
                                    {hasDiscount && (
                                        <div className="flex justify-between text-sm">
                                            <span className="text-green-600 font-medium">Discount ({promo?.code})</span>
                                            <span className="text-green-600 font-medium">-{formatIDR(discountAmount)}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500">Processing Fee</span>
                                        <span className="text-green-600 font-medium">Free</span>
                                    </div>
                                    <div className="flex justify-between pt-4 border-t border-gray-100">
                                        <span className="text-lg font-bold text-gray-900">Total</span>
                                        <span className="text-2xl font-bold text-orange-600">{formatIDR(discountedPrice)}</span>
                                    </div>
                                </div>
                            </>
                        )}

                        {/* Payment Error */}
                        {paymentError && (
                            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
                                <p className="text-sm text-red-700">{paymentError}</p>
                            </div>
                        )}

                        {/* Pay Button */}
                        <button
                            onClick={handlePayment}
                            disabled={isSubmitting}
                            className={`w-full py-4 px-6 rounded-xl font-semibold text-base transition-all duration-300 ${isSubmitting
                                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                                : "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40"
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
                                `Pay ${formatIDR(discountedPrice)}`
                            )}
                        </button>

                        {/* Trust Signals */}
                        <div className="flex items-center justify-center gap-4 mt-4 text-xs text-gray-500">
                            <span className="flex items-center gap-1">
                                <svg className="w-3 h-3 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                                </svg>
                                Secure Payment
                            </span>
                            <span className="flex items-center gap-1">
                                <svg className="w-3 h-3 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                Money-Back Guarantee
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Step 4: KYC
    if (step === "kyc") {
        return (
            <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-12 px-4">
                <div className="max-w-2xl mx-auto">
                    {/* Header */}
                    <div className="mb-8 text-center">
                        <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
                            <span className="text-4xl">📄</span>
                        </div>
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">Payment Verification Successful!</h1>
                        <p className="text-gray-600">Please complete verification to activate your SIM</p>
                    </div>

                    {/* Progress Steps */}
                    <div className="flex items-center justify-center mb-8">
                        <div className="flex items-center space-x-2 sm:space-x-4 overflow-x-auto pb-2">
                            <div className="flex items-center">
                                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-green-500 text-white flex items-center justify-center text-sm font-bold">✓</div>
                            </div>
                            <div className="w-8 h-0.5 bg-green-500"></div>
                            <div className="flex items-center">
                                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-green-500 text-white flex items-center justify-center text-sm font-bold">✓</div>
                            </div>
                            <div className="w-8 h-0.5 bg-green-500"></div>
                            <div className="flex items-center">
                                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-green-500 text-white flex items-center justify-center text-sm font-bold">✓</div>
                            </div>
                            <div className="w-8 h-0.5 bg-orange-500"></div>
                            <div className="flex items-center">
                                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-orange-500 text-white flex items-center justify-center text-sm font-bold">4</div>
                                <span className="ml-1 sm:ml-2 text-sm font-medium text-gray-900 hidden sm:inline">Verify</span>
                            </div>
                        </div>
                    </div>

                    {/* KYC Form */}
                    <div className="bg-white rounded-2xl shadow-sm p-6 sm:p-8">
                        <form onSubmit={handleKYCSubmit} className="space-y-5">
                            <div className="bg-blue-50 border-l-4 border-blue-200 rounded-xl p-4 mb-6">
                                <div className="flex items-start gap-3">
                                    <div className="flex-shrink-0 w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m3 2h3a2 2 0 002 2v3a2 2 0 00-2 2H9a2 2 0 00-2 2V9zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414-1.414l2 2a1 1 0 001.414 0l4-4z" />
                                        </svg>
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-semibold text-blue-900 mb-1">Required by Indonesian regulation</p>
                                        <p className="text-sm text-blue-800">To activate your SIM card, we need to verify your identity. Your data is encrypted and secure.</p>
                                    </div>
                                </div>
                            </div>

                            {/* IMEI */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                    Device IMEI Number <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={formData.imei}
                                    onChange={(e) => setFormData({ ...formData, imei: e.target.value })}
                                    placeholder="Dial *#06# on your phone to find it"
                                    className={`w-full px-4 py-3 rounded-xl border-2 text-sm focus:outline-none focus:ring-0 transition-colors ${errors.imei
                                        ? "border-red-300 bg-red-50 focus:border-red-400"
                                        : "border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white"
                                        }`}
                                />
                                {errors.imei && <p className="mt-1 text-xs text-red-500">{errors.imei}</p>}
                                <p className="mt-1 text-xs text-gray-400">How: Open phone app &gt; type *#06# in dialer</p>
                            </div>

                            {/* Passport Photo Upload */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                    Passport Photo <span className="text-red-500">*</span>
                                </label>

                                {/* Upload Box with Preview inside */}
                                <div>
                                    <input
                                        type="file"
                                        id="passport"
                                        accept="image/jpeg,image/png,image/jpg"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) {
                                                setFormData({ ...formData, passport: file });
                                                const reader = new FileReader();
                                                reader.onload = (ev) => setFormData({ ...formData, passport: file, passportPreview: ev.target?.result as string });
                                                reader.readAsDataURL(file);
                                            }
                                        }}
                                        className="hidden"
                                    />
                                    <label
                                        htmlFor="passport"
                                        className={`block w-full relative cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-all duration-200 ${errors.passport
                                            ? "border-red-300 bg-red-50 hover:border-red-400"
                                            : "border-gray-300 bg-gray-50 hover:border-orange-300 hover:bg-orange-50/50"
                                            }`}
                                    >
                                        {/* Show preview if uploaded, otherwise show upload prompt */}
                                        {formData.passportPreview ? (
                                            <div className="flex flex-col items-center justify-center">
                                                <img
                                                    src={formData.passportPreview}
                                                    alt="Passport preview"
                                                    className="max-h-48 max-w-full object-contain rounded-lg"
                                                />
                                                <p className="text-xs text-gray-600 mt-2">{formData.passport?.name || "Passport photo uploaded"}</p>
                                                <p className="text-xs text-orange-600 font-medium mt-1">Click to change</p>
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        setFormData({ ...formData, passport: null, passportPreview: null });
                                                    }}
                                                    className="mt-3 px-3 py-1.5 bg-red-100 text-red-600 rounded-lg text-xs font-medium hover:bg-red-200 transition-colors"
                                                >
                                                    🗑 Remove
                                                </button>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-orange-100 flex items-center justify-center">
                                                    <span className="text-3xl">📸</span>
                                                </div>
                                                <p className="text-sm font-semibold text-gray-700 mb-1">Upload Passport Photo</p>
                                                <p className="text-xs text-gray-500 mb-3">Take a clear photo of the identity page of your passport</p>
                                                <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-gray-200 text-sm font-medium text-orange-600 hover:bg-orange-50 transition-colors">
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                                                    </svg>
                                                    Choose File or Drag & Drop
                                                </div>
                                                <p className="text-xs text-gray-400 mt-3">JPG, PNG, HEIC · Max 10MB</p>
                                            </>
                                        )}
                                    </label>
                                </div>
                                {errors.passport && <p className="mt-1 text-xs text-red-500">{errors.passport}</p>}
                            </div>

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className={`w-full py-4 px-6 rounded-xl font-semibold text-base transition-all duration-300 ${isSubmitting
                                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                                    : "bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg shadow-green-500/25 hover:shadow-green-500/40"
                                    }`}
                            >
                                {isSubmitting ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                                        </svg>
                                        Submitting...
                                    </span>
                                ) : (
                                    "Complete Verification"
                                )}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        );
    }

    // Step 5: Success
    if (step === "success") {
        return (
            <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-12 px-4 flex items-center">
                <div className="max-w-lg mx-auto w-full text-center">
                    <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-green-100 flex items-center justify-center animate-bounce">
                        <span className="text-5xl">🎉</span>
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Complete!</h1>
                    <p className="text-gray-600 mb-8">
                        Thank you for your order! We&apos;ll send your QR code and confirmation email shortly.
                    </p>

                    <div className="bg-white rounded-2xl shadow-sm p-6 mb-6 text-left">
                        <h3 className="font-semibold text-gray-900 mb-4">Order Summary</h3>
                        {orderData && (
                            <>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Order ID</span>
                                        <span className="font-mono font-medium">{orderData.orderId}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Package</span>
                                        <span className="font-medium">{orderData.packageName}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Total Paid</span>
                                        <span className="font-bold text-green-600">{formatIDR(orderData.totalPaid)}</span>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>

                    <div className="bg-orange-50 border border-orange-200 rounded-2xl p-6 mb-6">
                        <h3 className="font-semibold text-gray-900 mb-2">What&apos;s Next?</h3>
                        <ul className="text-sm text-gray-700 space-y-2 text-left">
                            <li className="flex items-start gap-2">
                                <span className="text-orange-500 mt-0.5">1.</span>
                                <span>Check your email for the QR code (eSIM) or pickup instructions (physical SIM)</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-orange-500 mt-0.5">2.</span>
                                <span>Your order will be reviewed and approved by our team</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-orange-500 mt-0.5">3.</span>
                                <span>Activate your SIM upon arrival in Bali</span>
                            </li>
                        </ul>
                    </div>

                    <Link
                        href="/"
                        className="inline-block px-8 py-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-xl shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 transition-all duration-300"
                    >
                        Back to Home
                    </Link>
                </div>
            </div>
        );
    }

    return null;
}
