"use client";

import { useState, useRef } from "react";
import { Product, formatIDR } from "@/data/products";
import { OrderPaymentData } from "./OrderForm";

interface KYCFormProps {
    product: Product;
    customerName: string;
    customerEmail: string;
    orderData: OrderPaymentData;
    onComplete: () => void;
    onClose: () => void;
}

export default function KYCForm({
    product,
    customerName,
    customerEmail,
    orderData,
    onComplete,
    onClose,
}: KYCFormProps) {
    const [passportFile, setPassportFile] = useState<File | null>(null);
    const [passportPreview, setPassportPreview] = useState<string | null>(null);
    const [imei, setImei] = useState("");
    const [imeiError, setImeiError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isComplete, setIsComplete] = useState(false);
    const [showImeiHelp, setShowImeiHelp] = useState(false);
    const [dragActive, setDragActive] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const isEsim = product.type === "ESIM";

    const handleFileChange = (file: File | null) => {
        if (!file) return;
        if (!file.type.startsWith("image/")) {
            alert("Please upload an image file (JPG, PNG, HEIC)");
            return;
        }
        if (file.size > 10 * 1024 * 1024) {
            alert("File size must be less than 10MB");
            return;
        }
        setPassportFile(file);
        const reader = new FileReader();
        reader.onload = (e) => setPassportPreview(e.target?.result as string);
        reader.readAsDataURL(file);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setDragActive(false);
        const file = e.dataTransfer.files?.[0];
        handleFileChange(file);
    };

    const validateIMEI = (value: string): boolean => {
        const digits = value.replace(/\D/g, "");
        if (digits.length !== 15) {
            setImeiError("IMEI must be exactly 15 digits");
            return false;
        }
        setImeiError("");
        return true;
    };

    const handleSubmit = async () => {
        let valid = true;

        if (!passportFile) {
            valid = false;
        }

        if (!validateIMEI(imei)) {
            valid = false;
        }

        if (!valid) return;

        setIsSubmitting(true);
        setSubmitError(null);

        try {
            // Build FormData with order + KYC data
            const formData = new FormData();
            formData.append("orderId", orderData.orderId);
            formData.append("name", orderData.name);
            formData.append("email", orderData.email);
            formData.append("nationality", orderData.nationality);
            formData.append("whatsapp", orderData.whatsapp);
            formData.append("arrivalDate", orderData.arrivalDate);
            formData.append("flightNumber", orderData.flightNumber);
            formData.append("packageName", orderData.packageName);
            formData.append("originalPrice", String(orderData.originalPrice));
            formData.append("discount", String(orderData.discount));
            formData.append("totalPaid", String(orderData.totalPaid));
            formData.append("paymentStatus", "PAID");
            formData.append("midtransId", orderData.midtransId);
            formData.append("imei", imei);
            if (passportFile) {
                formData.append("passport", passportFile);
            }

            const response = await fetch("/api/order", {
                method: "POST",
                body: formData,
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Failed to save order");
            }

            if (result.qrCodeUrl) {
                setQrCodeUrl(result.qrCodeUrl);
            }

            setIsSubmitting(false);
            setIsComplete(true);
        } catch (err) {
            setIsSubmitting(false);
            setSubmitError(err instanceof Error ? err.message : "Something went wrong");
        }
    };

    // Success State
    if (isComplete) {
        return (
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                <div className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-8 text-center shadow-2xl animate-fade-in-up">
                    <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-100 flex items-center justify-center">
                        <span className="text-4xl">🎉</span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Verification Complete!</h3>
                    <p className="text-gray-600 mb-2">
                        Thank you, <span className="font-semibold">{customerName}</span>!
                    </p>
                    <p className="text-sm text-gray-500 mb-6">
                        {isEsim
                            ? "Your eSIM QR code will be sent to your email within minutes. Check your inbox!"
                            : "Your SIM card is being prepared. We'll confirm pickup details via email."}
                    </p>

                    {/* QR Code Display */}
                    {qrCodeUrl && (
                        <div className="bg-white border-2 border-gray-100 rounded-2xl p-4 mb-6">
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Your Pickup QR Code</p>
                            <div className="bg-gray-50 rounded-xl p-4 flex justify-center">
                                <img
                                    src={qrCodeUrl}
                                    alt="Order QR Code"
                                    className="w-48 h-48"
                                />
                            </div>
                            <p className="text-xs text-gray-400 mt-3 text-center">
                                Show this QR code at our outlet for {isEsim ? "eSIM activation" : "SIM card pickup"}
                            </p>
                            <p className="text-xs font-mono text-gray-500 mt-1 text-center">
                                {orderData.orderId}
                            </p>
                            <a
                                href={qrCodeUrl}
                                download={`${orderData.orderId}_qr.png`}
                                className="mt-3 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-gray-100 hover:bg-gray-200 rounded-xl text-xs font-semibold text-gray-700 transition-colors"
                            >
                                📥 Download QR Code
                            </a>
                        </div>
                    )}

                    <div className="bg-gray-50 rounded-2xl p-4 mb-6 text-left">
                        <div className="flex items-center gap-3 mb-3">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${isEsim ? "bg-orange-50" : "bg-blue-50"}`}>
                                {product.emoji}
                            </div>
                            <div>
                                <p className="font-semibold text-gray-900 text-sm">{product.name}</p>
                                <p className="text-xs text-gray-500">{product.dataAmount}GB · {product.duration} Days</p>
                            </div>
                            <p className="ml-auto font-bold text-gray-900 text-sm">{formatIDR(product.price)}</p>
                        </div>
                        <div className="border-t border-gray-200 pt-3 mt-3 space-y-1.5">
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                                <svg className="w-3.5 h-3.5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                <span>Payment Confirmed</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                                <svg className="w-3.5 h-3.5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                <span>Passport Verified</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                                <svg className="w-3.5 h-3.5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                <span>IMEI Registered</span>
                            </div>
                            <div className={`flex items-center gap-2 text-xs ${qrCodeUrl ? "text-green-600" : "text-orange-600"}`}>
                                {qrCodeUrl ? (
                                    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                    </svg>
                                ) : (
                                    <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                                    </svg>
                                )}
                                <span className="font-medium">
                                    {qrCodeUrl
                                        ? (isEsim ? "eSIM QR Code Ready" : "Pickup QR Code Ready")
                                        : (isEsim ? "Generating QR Code..." : "Preparing SIM Card...")}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-orange-50 rounded-xl p-3 mb-6 text-left">
                        <p className="text-xs text-orange-700">
                            📧 A confirmation email has been sent to <span className="font-semibold">{customerEmail}</span>.
                            {isEsim && " Your QR code will arrive within 5 minutes."}
                        </p>
                    </div>

                    <button
                        onClick={onComplete}
                        className="w-full py-3.5 px-6 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-xl shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 transition-all duration-300"
                    >
                        Done ✓
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-fade-in-up">
                {/* Header */}
                <div className="sticky top-0 bg-white rounded-t-3xl border-b border-gray-100 px-6 py-4 flex items-center justify-between z-10">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">Identity Verification</h2>
                        <p className="text-sm text-gray-500">Required for SIM activation</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-500 hover:text-gray-700 hover:bg-gray-200 transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="p-6">
                    {/* Progress Steps */}
                    <div className="flex items-center justify-center gap-3 mb-6">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <span className="text-sm font-medium text-green-600">Order</span>
                        </div>
                        <div className="w-8 h-px bg-green-300"></div>
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <span className="text-sm font-medium text-green-600">Payment</span>
                        </div>
                        <div className="w-8 h-px bg-orange-300"></div>
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 flex items-center justify-center">
                                <span className="text-white text-xs font-bold">3</span>
                            </div>
                            <span className="text-sm font-semibold text-orange-600">Verify</span>
                        </div>
                    </div>

                    {/* Why We Need This — Explanation Banner */}
                    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6">
                        <div className="flex gap-3">
                            <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
                                <span className="text-lg">🛡️</span>
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-amber-900 mb-1">Why do we need this?</h4>
                                <ul className="space-y-1.5">
                                    <li className="flex items-start gap-2 text-xs text-amber-800">
                                        <span className="text-amber-500 mt-0.5">🏛️</span>
                                        <span><strong>Government Regulation</strong> — Indonesian law (Permenkominfo No. 14/2017) requires all SIM cards to be registered with a valid passport and IMEI number for foreign visitors.</span>
                                    </li>
                                    <li className="flex items-start gap-2 text-xs text-amber-800">
                                        <span className="text-amber-500 mt-0.5">⚡</span>
                                        <span><strong>Faster Activation</strong> — Pre-submitting your passport and IMEI allows us to activate your {isEsim ? "eSIM" : "SIM card"} instantly, so you&apos;re connected the moment you arrive in Bali.</span>
                                    </li>
                                    <li className="flex items-start gap-2 text-xs text-amber-800">
                                        <span className="text-amber-500 mt-0.5">🔒</span>
                                        <span><strong>Your Data is Safe</strong> — All documents are encrypted and stored securely. We never share your personal information with third parties.</span>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Section 1: Passport Upload */}
                    <div className="mb-6">
                        <div className="flex items-center gap-2 mb-3">
                            <span className="w-6 h-6 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-xs font-bold">1</span>
                            <h3 className="text-sm font-semibold text-gray-900">Passport Photo</h3>
                            <span className="text-red-500 text-xs">*required</span>
                        </div>

                        {passportPreview ? (
                            <div className="relative rounded-2xl overflow-hidden border-2 border-green-200 bg-green-50/50">
                                <img
                                    src={passportPreview}
                                    alt="Passport preview"
                                    className="w-full h-48 object-contain bg-white"
                                />
                                <div className="absolute top-3 right-3 flex gap-2">
                                    <button
                                        onClick={() => {
                                            setPassportFile(null);
                                            setPassportPreview(null);
                                        }}
                                        className="px-3 py-1.5 bg-white/90 backdrop-blur-sm rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 shadow-sm border border-red-200 transition-colors"
                                    >
                                        🗑 Remove
                                    </button>
                                </div>
                                <div className="px-4 py-3 bg-green-50 flex items-center gap-2">
                                    <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                    </svg>
                                    <span className="text-xs font-medium text-green-700">{passportFile?.name}</span>
                                    <span className="text-xs text-green-500 ml-auto">{passportFile && (passportFile.size / 1024 / 1024).toFixed(1)}MB</span>
                                </div>
                            </div>
                        ) : (
                            <div
                                onClick={() => fileInputRef.current?.click()}
                                onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                                onDragLeave={() => setDragActive(false)}
                                onDrop={handleDrop}
                                className={`relative cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-all duration-200 ${dragActive
                                    ? "border-orange-400 bg-orange-50"
                                    : "border-gray-300 bg-gray-50 hover:border-orange-300 hover:bg-orange-50/50"
                                    }`}
                            >
                                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-orange-100 flex items-center justify-center">
                                    <span className="text-3xl">📸</span>
                                </div>
                                <p className="text-sm font-semibold text-gray-700 mb-1">
                                    {dragActive ? "Drop your passport photo here" : "Upload Passport Photo"}
                                </p>
                                <p className="text-xs text-gray-500 mb-3">
                                    Take a clear photo of the identity page of your passport
                                </p>
                                <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-gray-200 text-sm font-medium text-orange-600 hover:bg-orange-50 transition-colors">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                    Choose File or Drag & Drop
                                </div>
                                <p className="text-xs text-gray-400 mt-3">JPG, PNG, HEIC · Max 10MB</p>
                            </div>
                        )}
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                            className="hidden"
                        />

                        {/* Passport Tips */}
                        <div className="mt-3 grid grid-cols-3 gap-2">
                            {[
                                { icon: "✅", text: "Clear & readable" },
                                { icon: "✅", text: "Full page visible" },
                                { icon: "❌", text: "No blur or glare" },
                            ].map((tip, i) => (
                                <div key={i} className="flex items-center gap-1.5 text-xs text-gray-500 bg-gray-50 rounded-lg px-2.5 py-2">
                                    <span>{tip.icon}</span>
                                    <span>{tip.text}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Section 2: IMEI Number */}
                    <div className="mb-6">
                        <div className="flex items-center gap-2 mb-3">
                            <span className="w-6 h-6 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-xs font-bold">2</span>
                            <h3 className="text-sm font-semibold text-gray-900">IMEI Number</h3>
                            <span className="text-red-500 text-xs">*required</span>
                        </div>

                        <div className="relative">
                            <input
                                type="text"
                                value={imei}
                                onChange={(e) => {
                                    const val = e.target.value.replace(/\D/g, "").slice(0, 15);
                                    setImei(val);
                                    if (imeiError && val.length === 15) setImeiError("");
                                }}
                                placeholder="Enter 15-digit IMEI number"
                                maxLength={15}
                                className={`w-full px-4 py-3.5 rounded-xl border-2 text-sm font-mono tracking-wider transition-colors focus:outline-none focus:ring-0 ${imeiError
                                    ? "border-red-300 bg-red-50 focus:border-red-400"
                                    : imei.length === 15
                                        ? "border-green-300 bg-green-50 focus:border-green-400"
                                        : "border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white"
                                    }`}
                            />
                            {/* Character counter */}
                            <div className="absolute right-4 top-1/2 -translate-y-1/2">
                                <span className={`text-xs font-medium ${imei.length === 15 ? "text-green-500" : "text-gray-400"
                                    }`}>
                                    {imei.length}/15
                                </span>
                            </div>
                        </div>
                        {imeiError && <p className="mt-1.5 text-xs text-red-500">{imeiError}</p>}

                        {/* How to find IMEI */}
                        <button
                            onClick={() => setShowImeiHelp(!showImeiHelp)}
                            className="mt-2 flex items-center gap-1.5 text-xs font-medium text-orange-600 hover:text-orange-700 transition-colors"
                        >
                            <svg className={`w-3.5 h-3.5 transition-transform ${showImeiHelp ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                            How do I find my IMEI number?
                        </button>

                        <div className={`transition-all duration-300 overflow-hidden ${showImeiHelp ? "max-h-96 opacity-100 mt-3" : "max-h-0 opacity-0"}`}>
                            <div className="bg-gray-50 rounded-2xl p-4 space-y-3">
                                <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Find Your IMEI</h4>

                                <div className="space-y-2.5">
                                    <div className="flex items-start gap-3 bg-white rounded-xl p-3 border border-gray-100">
                                        <span className="text-lg">📱</span>
                                        <div>
                                            <p className="text-xs font-bold text-gray-700">Dial Method (Easiest)</p>
                                            <p className="text-xs text-gray-500">Open your phone app and dial <span className="font-mono font-bold text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded">*#06#</span></p>
                                            <p className="text-xs text-gray-400 mt-0.5">Your IMEI will appear on screen instantly</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3 bg-white rounded-xl p-3 border border-gray-100">
                                        <span className="text-lg"></span>
                                        <div>
                                            <p className="text-xs font-bold text-gray-700">iPhone</p>
                                            <p className="text-xs text-gray-500">Settings → General → About → scroll to IMEI</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3 bg-white rounded-xl p-3 border border-gray-100">
                                        <span className="text-lg">🤖</span>
                                        <div>
                                            <p className="text-xs font-bold text-gray-700">Android</p>
                                            <p className="text-xs text-gray-500">Settings → About Phone → IMEI Information</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-amber-50 rounded-xl p-2.5 border border-amber-100">
                                    <p className="text-xs text-amber-700">
                                        💡 <strong>Tip:</strong> Use the first IMEI number if your phone shows multiple.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Regulatory Notice */}
                    <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 mb-6">
                        <div className="flex items-start gap-3">
                            <span className="text-lg">📋</span>
                            <div>
                                <h4 className="text-xs font-bold text-gray-700 mb-1">Indonesian Telecom Regulation</h4>
                                <p className="text-xs text-gray-500 leading-relaxed">
                                    Under <span className="font-medium">Permenkominfo No. 14/2017</span>, all mobile devices used in Indonesia must have a registered IMEI number. This is a mandatory government requirement to prevent the use of illegal or stolen devices. Your passport is required for SIM card registration as a foreign visitor.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Submit Error */}
                    {submitError && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2">
                            <span className="text-red-500 text-sm mt-0.5">⚠️</span>
                            <div>
                                <p className="text-sm text-red-700 font-medium">{submitError}</p>
                                <button
                                    type="button"
                                    onClick={() => setSubmitError(null)}
                                    className="text-xs text-red-500 hover:text-red-700 mt-1 underline"
                                >
                                    Dismiss
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Submit */}
                    <button
                        onClick={handleSubmit}
                        disabled={isSubmitting || !passportFile || imei.length !== 15}
                        className={`w-full py-4 px-6 rounded-xl font-semibold text-base transition-all duration-300 transform ${isSubmitting || !passportFile || imei.length !== 15
                            ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                            : "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 hover:scale-[1.02]"
                            }`}
                    >
                        {isSubmitting ? (
                            <span className="flex items-center justify-center gap-2">
                                <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                                </svg>
                                Verifying Documents...
                            </span>
                        ) : (
                            "Complete Verification ✓"
                        )}
                    </button>

                    {/* Trust footer */}
                    <div className="flex items-center justify-center gap-4 mt-4 flex-wrap">
                        <span className="text-xs text-gray-400 flex items-center gap-1">
                            <svg className="w-3 h-3 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                            </svg>
                            256-bit Encryption
                        </span>
                        <span className="text-xs text-gray-400 flex items-center gap-1">
                            <svg className="w-3 h-3 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                            GDPR Compliant
                        </span>
                        <span className="text-xs text-gray-400 flex items-center gap-1">
                            <svg className="w-3 h-3 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                            Auto-deleted after 30 days
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
