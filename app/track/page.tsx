"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

interface OrderStatus {
    status: string;
    label: string;
    description: string;
    icon: string;
    color: string;
}

interface OrderData {
    orderId: string;
    date: string;
    package: string;
    packageName?: string;
    quantity?: number;
    totalPaid: string | number;
    status: string;
    paymentStatus?: string;
    pickupLocation?: string;
    passportUrl?: string;
    qrCodeUrl?: string;
    emailSent?: boolean;
    name?: string;
    email?: string;
    arrivalDate?: string;
    flightNumber?: string;
    nationality?: string;
    whatsapp?: string;
    imei?: string;
}

const orderStatuses: OrderStatus[] = [
    {
        status: "Pending",
        label: "Order Pending",
        description: "Your order has been received and is being processed.",
        icon: "⏳",
        color: "bg-yellow-100 text-yellow-800",
    },
    {
        status: "Paid",
        label: "Payment Confirmed",
        description: "Payment successful! Please complete the KYC process.",
        icon: "✅",
        color: "bg-blue-100 text-blue-800",
    },
    {
        status: "KYC Submitted",
        label: "KYC Submitted",
        description: "Your passport photo has been submitted. We&apos;re reviewing it.",
        icon: "📄",
        color: "bg-yellow-100 text-yellow-800",
    },
    {
        status: "Approved",
        label: "Order Approved",
        description: "Your order has been approved and is being processed.",
        icon: "✅",
        color: "bg-green-100 text-green-800",
    },
    {
        status: "Completed",
        label: "Order Completed",
        description: "Your eSIM/SIM is ready! Check your email for QR code.",
        icon: "🎉",
        color: "bg-green-100 text-green-800",
    },
    {
        status: "Rejected",
        label: "Order Rejected",
        description: "Your order has been rejected. Please contact support.",
        icon: "❌",
        color: "bg-red-100 text-red-800",
    },
];

export default function TrackOrderPage() {
    const [orderId, setOrderId] = useState("");
    const [orderData, setOrderData] = useState<OrderData | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [searched, setSearched] = useState(false);

    const handleTrack = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!orderId.trim()) {
            setError("Please enter your Order ID");
            return;
        }

        setLoading(true);
        setError("");
        setSearched(true);

        try {
            // Call Google Sheets API to get order
            const response = await fetch("/api/track-order", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ orderId }),
            });

            if (!response.ok) {
                throw new Error("Failed to fetch order");
            }

            const data = await response.json();
            if (data.success) {
                setOrderData(data.order);
            } else {
                setError(data.error || "Order not found");
            }
        } catch {
            setError("Order not found. Please check your Order ID and try again.");
        } finally {
            setLoading(false);
        }
    };

    const getStatusInfo = (status: string) => {
        return orderStatuses.find((s) => s.status === status) || orderStatuses[0];
    };

    const resetSearch = () => {
        setOrderId("");
        setOrderData(null);
        setError("");
        setSearched(false);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
            {/* Navigation */}
            <nav className="bg-white/80 backdrop-blur-xl border-b border-orange-100 shadow-sm">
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
                </div>
            </nav>

            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {/* Header */}
                <div className="text-center mb-10">
                    <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
                        Track Your{" "}
                        <span className="bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent">
                            Order
                        </span>
                    </h1>
                    <p className="text-lg text-gray-600">
                        Enter your Order ID to check the status of your eSIM or SIM card
                    </p>
                </div>

                {/* Search Box */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-10"
                >
                    <form onSubmit={handleTrack} className="max-w-lg mx-auto">
                        <div className="flex gap-3">
                            <div className="flex-1 relative">
                                <svg
                                    className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                                    />
                                </svg>
                                <input
                                    type="text"
                                    value={orderId}
                                    onChange={(e) => setOrderId(e.target.value)}
                                    placeholder="Enter your Order ID (e.g., BALI-1234567890-ABC12)"
                                    className="w-full pl-12 pr-4 py-4 rounded-2xl border-2 border-gray-200 bg-white text-base focus:outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100 transition-all"
                                />
                                {searched && (
                                    <button
                                        type="button"
                                        onClick={resetSearch}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 text-gray-400 hover:text-gray-600 flex items-center justify-center bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                )}
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="px-8 py-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-2xl shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 hover:from-orange-600 hover:to-orange-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? (
                                    <span className="flex items-center gap-2">
                                        <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                                        </svg>
                                        Tracking...
                                    </span>
                                ) : (
                                    "Track Order"
                                )}
                            </button>
                        </div>
                        {error && (
                            <p className="mt-3 text-sm text-red-600 text-center">
                                {error}
                            </p>
                        )}
                    </form>
                </motion.div>

                {/* Order Result */}
                <AnimatePresence mode="wait">
                    {orderData && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100"
                        >
                            {/* Status Card */}
                            <div className="flex items-start gap-6 p-6 rounded-2xl border border-gray-100 mb-6">
                                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-4xl ${getStatusInfo(orderData.paymentStatus || orderData.status).color}`}>
                                    {getStatusInfo(orderData.paymentStatus || orderData.status).icon}
                                </div>
                                <div className="flex-1">
                                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                                        {getStatusInfo(orderData.paymentStatus || orderData.status).label}
                                    </h2>
                                    <p className="text-gray-600">
                                        {getStatusInfo(orderData.paymentStatus || orderData.status).description}
                                    </p>
                                </div>
                            </div>

                            {/* Order Details */}
                            <div className="grid md:grid-cols-2 gap-6">
                                {/* Order Info */}
                                <div className="space-y-4">
                                    <h3 className="text-lg font-bold text-gray-900 mb-3">Order Information</h3>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Order ID</span>
                                            <span className="font-mono font-medium text-gray-900">{orderData.orderId}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Date</span>
                                            <span className="font-medium text-gray-900">{orderData.date}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Package</span>
                                            <span className="font-medium text-gray-900">{orderData.package}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Total Paid</span>
                                            <span className="font-bold text-green-600">
                                                {new Intl.NumberFormat("id-ID", {
                                                    style: "currency",
                                                    currency: "IDR",
                                                    minimumFractionDigits: 0,
                                                }).format(Number(orderData.totalPaid))}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Customer Info */}
                                <div className="space-y-4">
                                    <h3 className="text-lg font-bold text-gray-900 mb-3">Your Information</h3>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Name</span>
                                            <span className="font-medium text-gray-900">{orderData.name}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Email</span>
                                            <span className="font-medium text-gray-900">{orderData.email}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Arrival Date</span>
                                            <span className="font-medium text-gray-900">{orderData.arrivalDate}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Flight Number</span>
                                            <span className="font-medium text-gray-900">{orderData.flightNumber}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* QR Code */}
                            {orderData.qrCodeUrl && (
                                <div className="mt-6 p-6 bg-gray-50 rounded-2xl text-center">
                                    <h3 className="text-lg font-bold text-gray-900 mb-3">Your Pickup QR Code</h3>
                                    <div className="inline-block p-4 bg-white rounded-2xl shadow-md">
                                        <img
                                            src={orderData.qrCodeUrl}
                                            alt="Order QR Code"
                                            className="w-40 h-40 object-contain"
                                        />
                                    </div>
                                    <p className="text-sm text-gray-600 mt-3">
                                        Show this QR code at any BaliESIM outlet to collect your eSIM or SIM card.
                                    </p>
                                </div>
                            )}

                            {/* Status Timeline */}
                            <div className="mt-6">
                                <h3 className="text-lg font-bold text-gray-900 mb-4">Order Progress</h3>
                                <div className="space-y-3">
                                    {orderStatuses.slice(0, 4).map((status, index) => (
                                        <div
                                            key={status.status}
                                            className={`flex items-center gap-3 p-3 rounded-xl ${index <= orderStatuses.findIndex((s) => s.status === orderData.paymentStatus)
                                                    ? "bg-orange-50"
                                                    : "bg-gray-50"
                                                }`}
                                        >
                                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-lg ${index <= orderStatuses.findIndex((s) => s.status === orderData.paymentStatus)
                                                    ? "bg-orange-100 text-orange-600"
                                                    : "bg-gray-200 text-gray-400"
                                                }`}>
                                                {status.icon}
                                            </div>
                                            <div className="flex-1">
                                                <p className={`font-medium text-sm ${index <= orderStatuses.findIndex((s) => s.status === orderData.paymentStatus)
                                                        ? "text-gray-900"
                                                        : "text-gray-400"
                                                    }`}>
                                                    {status.label}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Help Section */}
                {!orderData && searched && !error && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center py-12"
                    >
                        <div className="text-6xl mb-4">📋</div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">No Order Found</h3>
                        <p className="text-gray-600 mb-6">
                            We couldn&apos;t find an order with that Order ID. Please check:
                        </p>
                        <ul className="text-left text-gray-600 space-y-2 max-w-sm mx-auto mb-6">
                            <li>• Order ID format (e.g., BALI-1234567890-ABC12)</li>
                            <li>• You may have received a different Order ID via email</li>
                            <li>• Your order was placed recently and is still being processed</li>
                        </ul>
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-gradient-to-r from-orange-500 to-orange-600 rounded-full"
                        >
                            Browse Plans
                        </Link>
                    </motion.div>
                )}

                {/* Contact Support */}
                <div className="mt-12 p-6 bg-white rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex-1">
                            <h3 className="text-lg font-bold text-gray-900 mb-2">Need Help?</h3>
                            <p className="text-sm text-gray-600">
                                Can&apos;t find your order or have questions? Contact our support team for assistance.
                            </p>
                        </div>
                        <a
                            href="https://wa.me/6281933302000"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-gradient-to-r from-green-500 to-green-600 rounded-full shadow-lg hover:from-green-600 hover:to-green-700 transition-all"
                        >
                            💬 WhatsApp Support
                        </a>
                    </div>
                </div>

                {/* Back to Home */}
                <div className="mt-8 text-center">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-orange-600 transition-colors"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                        Back to Home
                    </Link>
                </div>
            </div>
        </div>
    );
}
