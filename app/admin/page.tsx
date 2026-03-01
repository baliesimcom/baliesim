"use client";

import { useState, useEffect } from "react";

interface Order {
    orderId: string;
    date: string;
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
    paymentStatus: string;
    midtransId: string;
    passportUrl: string;
    imei: string;
    qrCodeUrl?: string;
}

export default function AdminDashboard() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [updating, setUpdating] = useState(false);

    const handleLogout = () => {
        document.cookie = "admin_auth=; path=/; max-age=0";
        window.location.href = "/admin/login";
    };

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const response = await fetch("/api/admin/orders");
            const data = await response.json();
            if (data.success) {
                setOrders(data.orders);
            } else {
                console.error("Failed to fetch orders:", data.error);
            }
        } catch (error) {
            console.error("Error fetching orders:", error);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (orderId: string, newStatus: string) => {
        setUpdating(true);
        try {
            const response = await fetch("/api/admin/orders", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ orderId, status: newStatus }),
            });
            const data = await response.json();
            if (data.success) {
                await fetchOrders();
                if (selectedOrder) {
                    setSelectedOrder({ ...selectedOrder });
                }
            } else {
                alert("Failed to update status: " + data.error);
            }
        } catch (error) {
            console.error("Error updating status:", error);
            alert("Failed to update status");
        } finally {
            setUpdating(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const statusColors = {
        "PAID": "bg-blue-100 text-blue-800",
        "KYC Submitted": "bg-yellow-100 text-yellow-800",
        "Approved": "bg-green-100 text-green-800",
        "Rejected": "bg-red-100 text-red-800",
        "Pending": "bg-gray-100 text-gray-800",
        "Completed": "bg-purple-100 text-purple-800",
    };

    const formatIDR = (amount: number) => {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const formatDate = (dateStr: string) => {
        try {
            // Handle old Indonesian locale format: "27/02/2026, 01.10" (dot separator)
            const indoMatch = dateStr.match(/(\d{2})\/(\d{2})\/(\d{4}), (\d{2})\.(\d{2})/);
            if (indoMatch) {
                const [, day, month, year, hour, minute] = indoMatch;
                const date = new Date(`${year}-${month}-${day}T${hour}:${minute}`);
                if (!isNaN(date.getTime())) {
                    return date.toLocaleString("id-ID", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        timeZone: "Asia/Makassar",
                    });
                }
            }

            // Handle ISO format: "2026-02-27T14:30:00.000Z"
            const date = new Date(dateStr);
            return date.toLocaleString("id-ID", {
                year: "numeric",
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                timeZone: "Asia/Makassar",
            });
        } catch {
            return dateStr;
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg">
                <div className="max-w-7xl mx-auto px-4 py-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
                            <p className="text-orange-100 mt-1">Manage BaliESIM Orders</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={fetchOrders}
                                disabled={loading}
                                className="bg-white text-orange-600 px-4 py-2 rounded-lg font-semibold hover:bg-orange-50 transition disabled:opacity-50"
                            >
                                {loading ? "Loading..." : "Refresh"}
                            </button>
                            <button
                                onClick={handleLogout}
                                className="bg-red-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-600 transition"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-8">
                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                    <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-blue-500">
                        <p className="text-gray-500 text-sm font-medium">Total Orders</p>
                        <p className="text-3xl font-bold text-gray-900 mt-1">{orders.length}</p>
                    </div>
                    <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-blue-500">
                        <p className="text-gray-500 text-sm font-medium">Paid Orders</p>
                        <p className="text-3xl font-bold text-gray-900 mt-1">
                            {orders.filter(o => o.paymentStatus === "PAID").length}
                        </p>
                    </div>
                    <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-green-500">
                        <p className="text-gray-500 text-sm font-medium">Approved</p>
                        <p className="text-3xl font-bold text-gray-900 mt-1">
                            {orders.filter(o => o.paymentStatus === "Approved").length}
                        </p>
                    </div>
                    <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-yellow-500">
                        <p className="text-gray-500 text-sm font-medium">Pending KYC</p>
                        <p className="text-3xl font-bold text-gray-900 mt-1">
                            {orders.filter(o => o.paymentStatus === "KYC Submitted").length}
                        </p>
                    </div>
                </div>

                {/* Orders Table */}
                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <h2 className="text-lg font-semibold text-gray-900">Recent Orders</h2>
                    </div>

                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                        </div>
                    ) : orders.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">
                            <p>No orders yet</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Package</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {orders.map((order) => (
                                        <tr key={order.orderId} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                {order.orderId}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                {formatDate(order.date)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                <div>{order.name}</div>
                                                <div className="text-gray-500 text-xs">{order.email}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {order.packageName}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                {formatIDR(order.totalPaid)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${statusColors[order.paymentStatus as keyof typeof statusColors] || "bg-gray-100 text-gray-800"}`}>
                                                    {order.paymentStatus}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <button
                                                    onClick={() => setSelectedOrder(order)}
                                                    className="text-blue-600 hover:text-blue-800 font-medium"
                                                >
                                                    View
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Order Detail Modal */}
            {selectedOrder && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                            <h3 className="text-xl font-bold text-gray-900">Order Details</h3>
                            <button
                                onClick={() => setSelectedOrder(null)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            {/* Customer Info */}
                            <div className="bg-gray-50 rounded-xl p-4">
                                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                                    <span>Customer Information</span>
                                </h4>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <p className="text-gray-500">Name</p>
                                        <p className="font-medium">{selectedOrder.name}</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500">Email</p>
                                        <p className="font-medium">{selectedOrder.email}</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500">WhatsApp</p>
                                        <p className="font-medium">{selectedOrder.whatsapp}</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500">Nationality</p>
                                        <p className="font-medium">{selectedOrder.nationality}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Order Info */}
                            <div className="bg-gray-50 rounded-xl p-4">
                                <h4 className="font-semibold text-gray-900 mb-3">Order Information</h4>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <p className="text-gray-500">Order ID</p>
                                        <p className="font-medium font-mono">{selectedOrder.orderId}</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500">Date</p>
                                        <p className="font-medium">{formatDate(selectedOrder.date)}</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500">Package</p>
                                        <p className="font-medium">{selectedOrder.packageName}</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500">Total Paid</p>
                                        <p className="font-medium text-green-600">{formatIDR(selectedOrder.totalPaid)}</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500">Arrival Date</p>
                                        <p className="font-medium">{selectedOrder.arrivalDate}</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500">Flight Number</p>
                                        <p className="font-medium">{selectedOrder.flightNumber}</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500">IMEI</p>
                                        <p className="font-medium font-mono">{selectedOrder.imei}</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500">Midtrans ID</p>
                                        <p className="font-medium font-mono">{selectedOrder.midtransId}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Documents */}
                            <div className="bg-gray-50 rounded-xl p-4">
                                <h4 className="font-semibold text-gray-900 mb-3">Documents</h4>
                                <div className="space-y-4">
                                    {/* Passport Photo */}
                                    {selectedOrder.passportUrl && selectedOrder.passportUrl !== "Upload failed" && (
                                        <div>
                                            <p className="text-sm text-gray-500 mb-2">Passport Photo</p>
                                            <div className="border-2 border-gray-200 rounded-lg overflow-hidden">
                                                <img
                                                    src={selectedOrder.passportUrl}
                                                    alt="Passport Photo"
                                                    className="w-full max-h-64 object-contain"
                                                    onClick={() => window.open(selectedOrder.passportUrl, "_blank")}
                                                />
                                            </div>
                                        </div>
                                    )}
                                    {/* QR Code */}
                                    {selectedOrder.qrCodeUrl && (
                                        <div>
                                            <p className="text-sm text-gray-500 mb-2">QR Code</p>
                                            <div className="border-2 border-gray-200 rounded-lg p-2 inline-block bg-white">
                                                <img
                                                    src={selectedOrder.qrCodeUrl}
                                                    alt="QR Code"
                                                    className="w-32 h-32 object-contain"
                                                    onClick={() => window.open(selectedOrder.qrCodeUrl, "_blank")}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Status Update */}
                            <div className="border-t border-gray-200 pt-4">
                                <h4 className="font-semibold text-gray-900 mb-3">Update Status</h4>
                                <div className="flex gap-2 flex-wrap">
                                    <button
                                        onClick={() => updateStatus(selectedOrder.orderId, "Approved")}
                                        disabled={updating}
                                        className="px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 disabled:opacity-50"
                                    >
                                        Approve
                                    </button>
                                    <button
                                        onClick={() => updateStatus(selectedOrder.orderId, "Rejected")}
                                        disabled={updating}
                                        className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 disabled:opacity-50"
                                    >
                                        Reject
                                    </button>
                                    <button
                                        onClick={() => updateStatus(selectedOrder.orderId, "Completed")}
                                        disabled={updating}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
                                    >
                                        Mark Complete
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
