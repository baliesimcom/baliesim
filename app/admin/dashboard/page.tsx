"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface PromoCode {
    code: string;
    discount: number;
    expiresAt: string | null;
    active: boolean;
    maxUses: number | null;
    description: string;
}

interface BannerConfig {
    active: boolean;
    code: string;
    label: string;
    description: string;
    discountPercent: number;
    endDate: string;
}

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
    const router = useRouter();
    const [promos, setPromos] = useState<PromoCode[]>([]);
    const [banner, setBanner] = useState<BannerConfig | null>(null);
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<"banner" | "promos" | "orders">("banner");
    const [statusFilter, setStatusFilter] = useState<"all" | "PAID" | "KYC Submitted" | "Approved" | "Rejected">("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedOrders, setSelectedOrders] = useState<Set<string>>(new Set());

    // Form states
    const [showAddPromo, setShowAddPromo] = useState(false);
    const [editingPromo, setEditingPromo] = useState<PromoCode | null>(null);
    const [promoForm, setPromoForm] = useState({
        code: "",
        discount: 10,
        expiresAt: "",
        active: true,
        maxUses: "",
        description: ""
    });

    const fetchBanner = async () => {
        try {
            const response = await fetch("/api/admin/banner");
            const data = await response.json();
            if (data.success) {
                setBanner(data.banner);
            }
        } catch (error) {
            console.error("Failed to fetch banner:", error);
        }
    };

    const fetchPromos = async () => {
        setLoading(true);
        try {
            const response = await fetch("/api/admin/promo");
            const data = await response.json();
            if (data.success) {
                setPromos(data.promos);
            }
        } catch (error) {
            console.error("Failed to fetch promos:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        document.cookie = "admin_auth=; path=/; max-age=0";
        router.push("/admin/login");
    };

    const handleBannerUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!banner) return;

        try {
            const response = await fetch("/api/admin/banner", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(banner)
            });
            const data = await response.json();
            if (data.success) {
                alert("Banner successfully updated!");
                setBanner(data.banner);
            } else {
                alert("Failed to update banner: " + data.message);
            }
        } catch {
            alert("An error occurred");
        }
    };

    const handleAddPromo = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const response = await fetch("/api/admin/promo", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...promoForm,
                    maxUses: promoForm.maxUses ? Number(promoForm.maxUses) : null,
                    expiresAt: promoForm.expiresAt || null
                })
            });
            const data = await response.json();
            if (data.success) {
                alert("Promo code successfully added!");
                setShowAddPromo(false);
                resetPromoForm();
                fetchPromos();
            } else {
                alert("Failed: " + data.message);
            }
        } catch {
            alert("An error occurred");
        }
    };

    const handleUpdatePromo = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingPromo) return;

        try {
            const response = await fetch(`/api/admin/promo/${editingPromo.code}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...promoForm,
                    maxUses: promoForm.maxUses ? Number(promoForm.maxUses) : null,
                    expiresAt: promoForm.expiresAt || null
                })
            });
            const data = await response.json();
            if (data.success) {
                alert("Promo code successfully updated!");
                setEditingPromo(null);
                resetPromoForm();
                fetchPromos();
            } else {
                alert("Failed: " + data.message);
            }
        } catch {
            alert("An error occurred");
        }
    };

    const handleDeletePromo = async (code: string) => {
        if (!confirm("Are you sure you want to delete this promo code?")) return;

        try {
            const response = await fetch(`/api/admin/promo/${encodeURIComponent(code)}?code=${encodeURIComponent(code)}`, {
                method: "DELETE"
            });
            const data = await response.json();
            if (data.success) {
                alert("Promo code successfully deleted!");
                fetchPromos();
            } else {
                alert("Failed: " + data.message);
            }
        } catch {
            alert("An error occurred");
        }
    };

    const togglePromoActive = async (promo: PromoCode) => {
        try {
            const response = await fetch(`/api/admin/promo/${promo.code}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ active: !promo.active })
            });
            const data = await response.json();
            if (data.success) {
                fetchPromos();
            }
        } catch (error) {
            console.error("Failed to toggle promo:", error);
        }
    };

    const resetPromoForm = () => {
        setPromoForm({
            code: "",
            discount: 10,
            expiresAt: "",
            active: true,
            maxUses: "",
            description: ""
        });
    };

    const openEditPromo = (promo: PromoCode) => {
        setEditingPromo(promo);
        setPromoForm({
            code: promo.code,
            discount: promo.discount,
            expiresAt: promo.expiresAt ? promo.expiresAt.split("T")[0] : "",
            active: promo.active,
            maxUses: promo.maxUses ? String(promo.maxUses) : "",
            description: promo.description
        });
    };

    const handleUpdateOrderStatus = async (orderId: string, newStatus: "Approved" | "Rejected") => {
        try {
            const response = await fetch(`/api/admin/orders/${orderId}/status`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus })
            });
            const data = await response.json();
            if (data.success) {
                alert("Status successfully updated!");
                fetchOrders();
            } else {
                alert("Failed: " + data.message);
            }
        } catch {
            alert("An error occurred");
        }
    };

    const toggleOrderSelection = (orderId: string) => {
        setSelectedOrders(prev => {
            const newSet = new Set(prev);
            if (newSet.has(orderId)) {
                newSet.delete(orderId);
            } else {
                newSet.add(orderId);
            }
            return newSet;
        });
    };

    const toggleSelectAll = () => {
        if (selectedOrders.size === filteredOrders.length) {
            setSelectedOrders(new Set());
        } else {
            setSelectedOrders(new Set(filteredOrders.map(o => o.orderId)));
        }
    };

    const handleBulkUpdateStatus = async (newStatus: "Approved" | "Rejected") => {
        if (selectedOrders.size === 0) {
            alert("Please select orders first");
            return;
        }

        const confirmed = window.confirm(
            `Are you sure you want to change the status of ${selectedOrders.size} orders to ${newStatus}?`
        );
        if (!confirmed) return;

        try {
            const promises = Array.from(selectedOrders).map(orderId =>
                fetch(`/api/admin/orders/${orderId}/status`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ status: newStatus })
                })
            );

            const responses = await Promise.all(promises);
            const allSuccess = responses.every(r => r.ok);

            if (allSuccess) {
                alert(`${selectedOrders.size} orders successfully updated!`);
                setSelectedOrders(new Set());
                fetchOrders();
            } else {
                alert("Some orders failed to update. Please try again.");
            }
        } catch {
            alert("An error occurred");
        }
    };

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const response = await fetch("/api/admin/orders");
            const data = await response.json();
            if (data.success) {
                // Map snake_case from Supabase to camelCase for dashboard
                const mappedOrders = data.orders.map((o: any) => ({
                    orderId: o.order_id,
                    date: o.date,
                    name: o.name,
                    email: o.email,
                    nationality: o.nationality,
                    whatsapp: o.whatsapp,
                    arrivalDate: o.arrival_date,
                    flightNumber: o.flight_number,
                    packageName: o.package_name,
                    originalPrice: o.original_price,
                    discount: o.discount,
                    totalPaid: o.total_paid,
                    paymentStatus: o.payment_status || o.status || "Unknown",
                    midtransId: o.midtrans_id,
                    passportUrl: o.passport_url,
                    imei: o.imei,
                    qrCodeUrl: o.qr_code_url,
                }));
                setOrders(mappedOrders);
            }
        } catch (error) {
            console.error("Failed to fetch orders:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBanner();
        fetchPromos();
        fetchOrders();
    }, []);

    const stats = {
        total: orders.length,
        paid: orders.filter(o => o.paymentStatus === "PAID" || o.paymentStatus === "Paid").length,
        kycSubmitted: orders.filter(o => o.paymentStatus === "KYC Submitted").length,
        approved: orders.filter(o => o.paymentStatus === "Approved").length,
        rejected: orders.filter(o => o.paymentStatus === "Rejected").length,
        revenue: orders.filter(o => ["PAID", "Paid", "KYC Submitted", "Approved"].includes(o.paymentStatus)).reduce((sum, o) => sum + o.totalPaid, 0)
    };

    const exportToCSV = () => {
        const csvContent = [
            [
                "Order ID",
                "Name",
                "Email",
                "WhatsApp",
                "Nationality",
                "Arrival Date",
                "Flight Number",
                "Package",
                "Original Price",
                "Discount",
                "Total Paid",
                "Payment Status",
                "Passport URL",
                "IMEI",
                "QR Code URL",
                "Date"
            ],
            ...filteredOrders.map(order => [
                order.orderId,
                order.name,
                order.email,
                order.whatsapp || "",
                order.nationality,
                order.arrivalDate,
                order.flightNumber,
                order.packageName,
                order.originalPrice,
                order.discount,
                order.totalPaid,
                order.paymentStatus,
                order.passportUrl || "",
                order.imei || "",
                order.qrCodeUrl || "",
                order.date
            ])
        ];

        const csvRows = csvContent.map(row => row.join(",")).join("\n");
        const blob = new Blob([csvRows], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `sales_${new Date().toISOString().split("T")[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const filteredOrders = orders.filter(order => {
        const matchesStatus = statusFilter === "all" || order.paymentStatus === statusFilter;
        const matchesSearch =
            searchQuery === "" ||
            order.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            order.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
            order.orderId.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    return (
        <div className="min-h-screen bg-gray-50 pt-24">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
                    <button
                        onClick={handleLogout}
                        className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                    >
                        Logout
                    </button>
                </div>
                <div className="flex gap-4 border-b border-gray-200 mb-6">
                    <button
                        onClick={() => setActiveTab("banner")}
                        className={"px-4 py-3 font-medium transition-colors " + (activeTab === "banner" ? "text-orange-600 border-b-2 border-orange-600" : "text-gray-500 hover:text-gray-700")}
                    >
                        Banner Countdown
                    </button>
                    <button
                        onClick={() => setActiveTab("promos")}
                        className={"px-4 py-3 font-medium transition-colors " + (activeTab === "promos" ? "text-orange-600 border-b-2 border-orange-600" : "text-gray-500 hover:text-gray-700")}
                    >
                        Promo ({promos.length})
                    </button>
                    <button
                        onClick={() => setActiveTab("orders")}
                        className={"px-4 py-3 font-medium transition-colors " + (activeTab === "orders" ? "text-orange-600 border-b-2 border-orange-600" : "text-gray-500 hover:text-gray-700")}
                    >
                        Sales ({orders.length})
                    </button>
                </div>

                {activeTab === "banner" && banner && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">Banner Countdown Configuration</h2>
                        <form onSubmit={handleBannerUpdate} className="space-y-4">
                            <div className="grid sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Active Banner</label>
                                    <select
                                        value={banner.active.toString()}
                                        onChange={(e) => setBanner({...banner, active: e.target.value === "true"})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                                    >
                                        <option value="true">Active</option>
                                        <option value="false">Inactive</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Promo Code</label>
                                    <input
                                        type="text"
                                        value={banner.code}
                                        onChange={(e) => setBanner({...banner, code: e.target.value.toUpperCase()})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Label</label>
                                    <input
                                        type="text"
                                        value={banner.label}
                                        onChange={(e) => setBanner({...banner, label: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Discount (%)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={banner.discountPercent}
                                        onChange={(e) => setBanner({...banner, discountPercent: Number(e.target.value)})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                    <input
                                        type="text"
                                        value={banner.description}
                                        onChange={(e) => setBanner({...banner, description: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date</label>
                                    <input
                                        type="datetime-local"
                                        value={banner.endDate}
                                        onChange={(e) => setBanner({...banner, endDate: e.target.value})}
                                        className="w-full px-3 py-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                                    />
                                </div>
                            </div>
                            <button
                                type="submit"
                                className="px-6 py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all"
                            >
                                Save Banner
                            </button>
                        </form>
                    </div>
                )}

                {activeTab === "promos" && (
                    <div>
                        <div className="mb-6 flex justify-end">
                            <button
                                onClick={() => {setShowAddPromo(true); resetPromoForm();}}
                                className="px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all"
                            >
                                + Add Promo
                            </button>
                        </div>

                        {(showAddPromo || editingPromo) && (
                            <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                                <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                                        {editingPromo ? "Edit Promo" : "Add Promo Baru"}
                                    </h3>
                                    <form onSubmit={editingPromo ? handleUpdatePromo : handleAddPromo} className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Promo Code</label>
                                            <input
                                                type="text"
                                                value={promoForm.code}
                                                onChange={(e) => setPromoForm({...promoForm, code: e.target.value.toUpperCase()})}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 uppercase"
                                                required
                                                disabled={!!editingPromo}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Discount (%)</label>
                                            <input
                                                type="number"
                                                min="0"
                                                max="100"
                                                value={promoForm.discount}
                                                onChange={(e) => setPromoForm({...promoForm, discount: Number(e.target.value)})}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                            <textarea
                                                value={promoForm.description}
                                                onChange={(e) => setPromoForm({...promoForm, description: e.target.value})}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                                                rows={2}
                                                required
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date</label>
                                                <input
                                                    type="date"
                                                    value={promoForm.expiresAt}
                                                    onChange={(e) => setPromoForm({...promoForm, expiresAt: e.target.value})}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                                                    />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Max Uses</label>
                                                <input
                                                    type="number"
                                                    min="1"
                                                    value={promoForm.maxUses}
                                                    onChange={(e) => setPromoForm({...promoForm, maxUses: e.target.value})}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                                                    placeholder="Empty = unlimited"
                                                />
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="checkbox"
                                                id="promoActive"
                                                checked={promoForm.active}
                                                onChange={(e) => setPromoForm({...promoForm, active: e.target.checked})}
                                                className="w-4 h-4 text-orange-600 rounded focus:ring-orange-500"
                                            />
                                            <label htmlFor="promoActive" className="text-sm text-gray-700">Active</label>
                                        </div>
                                        <div className="flex gap-3 pt-4">
                                            <button
                                                type="button"
                                                onClick={() => {setShowAddPromo(false); setEditingPromo(null); resetPromoForm();}}
                                                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="submit"
                                                className="flex-1 px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all"
                                            >
                                                {editingPromo ? "Update" : "Add"}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        )}

                        {loading ? (
                            <div className="text-center py-12">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600 mx-auto"></div>
                                <p className="text-gray-500 mt-2">Loading...</p>
                            </div>
                        ) : promos.length === 0 ? (
                            <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
                                <p className="text-gray-500">No promo codes yet</p>
                            </div>
                        ) : (
                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {promos.map((promo) => (
                                    <div key={promo.code} className="bg-white rounded-xl border-2 p-5 shadow-sm">
                                        <div className="flex items-start justify-between mb-3">
                                            <span className={"px-3 py-1 rounded-full text-xs font-bold " + (promo.discount >= 20 ? "bg-red-100 text-red-700" : promo.discount >= 15 ? "bg-orange-100 text-orange-700" : "bg-green-100 text-green-700")}>
                                                {promo.discount}% OFF
                                            </span>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input type="checkbox" checked={promo.active} onChange={() => togglePromoActive(promo)} className="sr-only peer" />
                                                <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-orange-500 rounded-full relative transition-colors peer-checked:bg-orange-600">
                                                    <span className="absolute top-[2px] left-[2px] bg-white rounded-full h-4 w-4 transition-transform peer-checked:translate-x-full"></span>
                                                </div>
                                            </label>
                                        </div>
                                        <div className="mb-3">
                                            <div className="text-xl font-bold text-gray-900">{promo.code}</div>
                                            <div className="text-sm text-gray-500">{promo.description}</div>
                                        </div>
                                        <div className="space-y-1 text-xs text-gray-500">
                                            {promo.expiresAt && <div>Expires: {new Date(promo.expiresAt).toLocaleDateString("id-ID")}</div>}
                                            {promo.maxUses && <div>Max: {promo.maxUses}x</div>}
                                        </div>
                                        <div className="flex gap-2 mt-4">
                                            <button onClick={() => openEditPromo(promo)} className="flex-1 px-3 py-1.5 text-sm font-medium text-orange-600 hover:bg-orange-50 rounded-lg transition-colors">Edit</button>
                                            <button onClick={() => handleDeletePromo(promo.code)} className="px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors">Delete</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === "orders" && (
                    <div className="space-y-6">
                        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
                            <div className="bg-white rounded-xl border p-4 shadow-sm">
                                <div className="text-sm text-gray-500 mb-1">Total Orders</div>
                                <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
                            </div>
                            <div className="bg-white rounded-xl border p-4 shadow-sm">
                                <div className="text-sm text-gray-500 mb-1">PAID</div>
                                <div className="text-2xl font-bold text-blue-600">{stats.paid}</div>
                            </div>
                            <div className="bg-white rounded-xl border p-4 shadow-sm">
                                <div className="text-sm text-gray-500 mb-1">KYC Submitted</div>
                                <div className="text-2xl font-bold text-amber-600">{stats.kycSubmitted}</div>
                            </div>
                            <div className="bg-white rounded-xl border p-4 shadow-sm">
                                <div className="text-sm text-gray-500 mb-1">Approved</div>
                                <div className="text-2xl font-bold text-green-600">{stats.approved}</div>
                            </div>
                            <div className="bg-white rounded-xl border p-4 shadow-sm">
                                <div className="text-sm text-gray-500 mb-1">Rejected</div>
                                <div className="text-2xl font-bold text-red-600">{stats.rejected}</div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl border p-4 shadow-sm">
                            <div className="text-sm text-gray-500 mb-1">Revenue</div>
                            <div className="text-2xl font-bold text-gray-900">
                                {new Intl.NumberFormat("id-ID", {
                                    style: "currency",
                                    currency: "IDR",
                                    minimumFractionDigits: 0
                                }).format(stats.revenue)}
                            </div>
                            <button
                                onClick={exportToCSV}
                                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Download CSV
                            </button>
                        </div>

                        <div className="bg-white rounded-xl border p-4 shadow-sm">
                            <div className="flex flex-col sm:flex-row gap-4 mb-4">
                                <div className="flex gap-2 flex-wrap">
                                    {(["all", "PAID", "KYC Submitted", "Approved", "Rejected"] as const).map((status) => (
                                        <button
                                            key={status}
                                            onClick={() => setStatusFilter(status)}
                                            className={
                                                "px-3 py-1.5 text-sm font-medium rounded-lg transition-colors " +
                                                (statusFilter === status
                                                    ? status === "all" ? "bg-gray-900 text-white"
                                                    : status === "PAID" ? "bg-blue-500 text-white"
                                                    : status === "KYC Submitted" ? "bg-amber-500 text-white"
                                                    : status === "Approved" ? "bg-green-500 text-white"
                                                    : "bg-red-500 text-white"
                                                    : "bg-gray-100 text-gray-700 hover:bg-gray-200")
                                            }
                                        >
                                            {status === "all" ? "All"
                                            : status}
                                        </button>
                                    ))}
                                </div>
                                <input
                                    type="text"
                                    placeholder="Search by name, email, or order ID..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="px-3 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
                                />
                            </div>

                            {/* Bulk Action Bar */}
                            {selectedOrders.size > 0 && (
                                <div className="bg-orange-50 border border-orange-200 rounded-lg px-4 py-3 flex items-center justify-between">
                                    <span className="text-sm text-orange-800">
                                        <strong>{selectedOrders.size}</strong> orders selected
                                    </span>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleBulkUpdateStatus("Approved")}
                                            className="px-4 py-2 text-sm font-medium text-green-700 bg-green-100 hover:bg-green-200 rounded-lg transition-colors"
                                        >
                                            ✓ Approve
                                        </button>
                                        <button
                                            onClick={() => handleBulkUpdateStatus("Rejected")}
                                            className="px-4 py-2 text-sm font-medium text-red-700 bg-red-100 hover:bg-red-200 rounded-lg transition-colors"
                                        >
                                            ✕ Reject
                                        </button>
                                        <button
                                            onClick={() => setSelectedOrders(new Set())}
                                            className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            )}

                            {loading ? (
                                <div className="text-center py-12">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600 mx-auto"></div>
                                    <p className="text-gray-500 mt-2">Loading...</p>
                                </div>
                            ) : filteredOrders.length === 0 ? (
                                <div className="text-center py-12 text-gray-500">
                                    {searchQuery ? "No results found" : "No orders yet"}
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b border-gray-200 text-left text-gray-500">
                                                <th className="pb-3 pr-2 w-10">
                                                    <input
                                                        type="checkbox"
                                                        checked={filteredOrders.length > 0 && selectedOrders.size === filteredOrders.length}
                                                        onChange={toggleSelectAll}
                                                        className="w-4 h-4 text-orange-600 rounded border-gray-300 focus:ring-orange-500"
                                                    />
                                                </th>
                                                <th className="pb-3 pr-4">Order ID</th>
                                                <th className="pb-3 pr-4">Customer</th>
                                                <th className="pb-3 pr-4">Package</th>
                                                <th className="pb-3 pr-4">Price</th>
                                                <th className="pb-3 pr-4">Status</th>
                                                <th className="pb-3 pr-4">Date</th>
                                                <th className="pb-3">Passport</th>
                                                <th className="pb-3">QR Code</th>
                                                <th className="pb-3">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredOrders.map((order) => (
                                                <tr key={order.orderId} className="border-b border-gray-100">
                                                    <td className="py-3 pr-2">
                                                        <input
                                                            type="checkbox"
                                                            checked={selectedOrders.has(order.orderId)}
                                                            onChange={() => toggleOrderSelection(order.orderId)}
                                                            className="w-4 h-4 text-orange-600 rounded border-gray-300 focus:ring-orange-500"
                                                        />
                                                    </td>
                                                    <td className="py-3 pr-4 font-mono text-xs">
                                                        {order.orderId}
                                                    </td>
                                                    <td className="py-3 pr-4">
                                                        <div className="font-medium">{order.name}</div>
                                                        <div className="text-gray-500 text-xs">{order.email}</div>
                                                        {order.whatsapp && (
                                                            <div className="text-gray-500 text-xs">{order.whatsapp}</div>
                                                        )}
                                                    </td>
                                                    <td className="py-3 pr-4">
                                                        <div className="font-medium">{order.packageName}</div>
                                                        <div className="text-gray-500 text-xs">
                                                            {order.arrivalDate}
                                                        </div>
                                                        <div className="text-gray-500 text-xs">
                                                            {order.flightNumber}
                                                        </div>
                                                    </td>
                                                    <td className="py-3 pr-4">
                                                        <div className="font-medium">
                                                            {new Intl.NumberFormat("id-ID", {
                                                                style: "currency",
                                                                currency: "IDR",
                                                                minimumFractionDigits: 0
                                                            }).format(order.totalPaid)}
                                                        </div>
                                                        {order.discount > 0 && (
                                                            <div className="text-xs text-green-600">
                                                                Disc: {new Intl.NumberFormat("id-ID", {
                                                                    style: "currency",
                                                                    currency: "IDR",
                                                                    minimumFractionDigits: 0
                                                                }).format(order.discount)}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="py-3 pr-4">
                                                        <span className={
                                                            "px-2 py-0.5 rounded-full text-xs font-medium " +
                                                            (order.paymentStatus === "PAID" || order.paymentStatus === "Paid"
                                                                ? "bg-blue-100 text-blue-700"
                                                                : order.paymentStatus === "KYC Submitted"
                                                                ? "bg-amber-100 text-amber-700"
                                                                : order.paymentStatus === "Approved"
                                                                ? "bg-green-100 text-green-700"
                                                                : order.paymentStatus === "Rejected"
                                                                ? "bg-red-100 text-red-700"
                                                                : "bg-gray-100 text-gray-700")
                                                        }>
                                                            {order.paymentStatus}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 pr-4 text-gray-500 text-xs">
                                                        {new Date(order.date).toLocaleDateString("id-ID", {
                                                            day: "numeric",
                                                            month: "short",
                                                            year: "numeric"
                                                        })}
                                                    </td>
                                                    <td className="py-3 pr-4">
                                                        {order.passportUrl ? (
                                                            <button
                                                                onClick={() => window.open(order.passportUrl, "_blank")}
                                                                className="text-xs text-blue-600 hover:underline flex items-center gap-1"
                                                            >
                                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                                                                </svg>
                                                                Passport
                                                            </button>
                                                        ) : (
                                                            <span className="text-gray-400">-</span>
                                                        )}
                                                    </td>
                                                    <td className="py-3 pr-4">
                                                        {order.qrCodeUrl ? (
                                                            <button
                                                                onClick={() => window.open(order.qrCodeUrl, "_blank")}
                                                                className="text-xs text-blue-600 hover:underline flex items-center gap-1"
                                                            >
                                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v1m6 11h2M10 7v6l-6 6-6h6m6 11v6l-6-6h6m12-8v1h2M12 20h-6v-4m-8 4H4m4 4v1m6 11h2M10 7v6l-6 6-6h6m6 11v6l-6-6h6m12-8v1h2M12 20h-6v-4m-8 4H4m0 0h24"></path>
                                                                </svg>
                                                                QR
                                                            </button>
                                                        ) : (
                                                            <span className="text-gray-400">-</span>
                                                        )}
                                                    </td>
                                                    <td className="py-3">
                                                        {(order.paymentStatus === "KYC Submitted" || order.paymentStatus === "PAID" || order.paymentStatus === "Paid") && (
                                                            <div className="flex gap-1">
                                                                <button
                                                                    onClick={() => handleUpdateOrderStatus(order.orderId, "Approved")}
                                                                    className="px-2 py-1 text-xs font-medium text-green-600 bg-green-50 rounded hover:bg-green-100"
                                                                >
                                                                    Approve
                                                                </button>
                                                                <button
                                                                    onClick={() => handleUpdateOrderStatus(order.orderId, "Rejected")}
                                                                    className="px-2 py-1 text-xs font-medium text-red-600 bg-red-50 rounded hover:bg-red-100"
                                                                >
                                                                    Reject
                                                                </button>
                                                            </div>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
