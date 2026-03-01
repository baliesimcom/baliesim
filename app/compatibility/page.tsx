"use client";

import { useState } from "react";
import Link from "next/link";
import { checkPhoneSupport, phoneDatabase } from "@/data/compatiblePhones";

export default function CompatibilityPage() {
    const [selectedPhone, setSelectedPhone] = useState("");
    const [isSupported, setIsSupported] = useState<boolean | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [isSearching, setIsSearching] = useState(false);

    // Quick access to popular phones
    const popularPhones = [
        { brand: "iPhone", model: "iPhone 14", icon: "🍎" },
        { brand: "Samsung", model: "Galaxy S21", icon: "📱" },
        { brand: "Google", model: "Pixel 7", icon: "📱" },
        { brand: "Huawei", model: "P50", icon: "📱" },
        { brand: "Oppo", model: "Reno7", icon: "📱" },
        { brand: "Vivo", model: "V21", icon: "📱" },
        { brand: "OnePlus", model: "8T", icon: "📱" },
        { brand: "Xiaomi", model: "Mi 12", icon: "📱" },
        { brand: "Realme", model: "7", icon: "📱" },
    { brand: "Asus", model: "Zenfone 5Z", icon: "📱" },
    ];

    const checkSupport = async (manufacturer: string, model: string) => {
        setIsSearching(true);
        setIsSupported(null);

        // Simulate API call (in real app, this would be a backend API)
        await new Promise(resolve => setTimeout(resolve, 800));

        const supported = checkPhoneSupport(manufacturer, model);
        setIsSupported(supported);
        setIsSearching(false);

        return supported;
    };

    const handlePopularPhoneClick = async (brand: string, model: string) => {
        setSelectedPhone(`${brand} ${model}`);
        const supported = await checkSupport(brand, model);
        setIsSupported(supported);
    };

    const handleManualCheck = async () => {
        if (!selectedPhone.trim()) {
            return;
        }

        const [brand, model] = selectedPhone.split(" ");
        await checkSupport(brand, model);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-slate-100">
            {/* Navigation */}
            <nav className="bg-white/80 backdrop-blur-xl border-b border-slate-200 shadow-sm sticky top-0 z-50">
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
                        <Link href="/compatibility" className="text-gray-600 hover:text-orange-600 font-medium transition-colors">
                            Compatibility
                        </Link>
                        <Link href="/" className="text-gray-600 hover:text-orange-600 font-medium transition-colors">
                            Home
                        </Link>
                    </div>
                </div>
            </nav>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
                        Cek Kompatibilitas{" "}
                        <span className="bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent">
                            eSIM
                        </span>{" "}
                        Anda
                    </h1>
                    <p className="text-lg text-gray-600">
                        Pastikan ponsel Anda mendukung eSIM sebelum membeli paket data kami
                    </p>
                </div>

                {/* Search Section */}
                <div className="max-w-2xl mx-auto mb-8">
                    <div className="relative">
                        <svg
                            className="w-5 h-5 text-gray-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M21 21l-6-2 2m-2-6.5m0-1 12h18a7v-12M9l11.4374-.417-.417M7.917.744-4.66-.917-.917l-6.642A2.006.03 6.012.036.036-.417l4.66M1.5l-6.642-.417l4.66z"
                            />
                        </svg>
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Cari ponsel (contoh: iPhone 14 Pro, Samsung S21)"
                            className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-gray-200 bg-white focus:outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100 transition-all"
                        />
                        {searchTerm && (
                            <button
                                onClick={() => setSearchTerm("")}
                                className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-gray-100 hover:bg-gray-200 rounded-lg"
                            >
                                <svg
                                    className="w-4 h-4"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M6 18L18 6 6M6 6-6 4.0 0 0"
                                    />
                                </svg>
                            </button>
                        )}
                    </div>
                </div>

                {/* Quick Check Buttons */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                    {popularPhones.map((phone) => (
                        <button
                            key={phone.brand}
                            onClick={() => handlePopularPhoneClick(phone.brand, phone.model)}
                            disabled={isSearching}
                            className={`p-6 rounded-xl border-2 hover:shadow-lg transition-all duration-300 ${
                                isSearching
                                    ? "opacity-50 cursor-not-allowed"
                                    : "hover:scale-105 hover:border-orange-300 hover:shadow-orange-500/25"
                            }`}
                        >
                            <div className="text-3xl mb-2">{phone.icon}</div>
                            <div className="text-xs font-medium text-gray-700">
                                <div>{phone.brand}</div>
                                <div>{phone.model}</div>
                            </div>
                        </button>
                    ))}
                </div>

                {/* Manual Check Form */}
                <div className="max-w-2xl mx-auto mb-12">
                    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                        <h2 className="text-2xl font-bold text-gray-900 mb-4 text-center">
                            Cek Ponsel Manual
                        </h2>
                        <p className="text-gray-600 mb-6 text-center">
                            Masukkan merk dan model ponsel Anda
                        </p>

                        <div className="grid sm:grid-cols-2 gap-4 mb-4">
                            <div>
                                <label htmlFor="brand" className="block text-sm font-medium text-gray-700 mb-2">
                                    Merk Ponsel
                                </label>
                                <select
                                    id="brand"
                                    value={selectedPhone.split(" ")[0]}
                                    onChange={(e) => setSelectedPhone(e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-white focus:outline-none focus:ring-4 focus:ring-orange-100 transition-all"
                                >
                                    <option value="" disabled>Pilih Merk</option>
                                    <option value="iPhone">Apple iPhone</option>
                                    <option value="Samsung">Samsung Galaxy</option>
                                    <option value="Google">Google Pixel</option>
                                    <option value="Huawei">Huawei</option>
                                    <option value="Oppo">Oppo</option>
                                    <option value="Vivo">Vivo</option>
                                    <option value="OnePlus">OnePlus</option>
                                    <option value="Xiaomi">Xiaomi</option>
                                    <option value="Realme">Realme</option>
                                    <option value="Asus">Asus Zenfone</option>
                                    <option value="Sony">Sony Xperia</option>
                                    <option value="Nokia">Nokia</option>
                                </select>
                            </div>

                            <div>
                                <label htmlFor="model" className="block text-sm font-medium text-gray-700 mb-2">
                                    Model Ponsel
                                </label>
                                <input
                                    type="text"
                                    id="model"
                                    value={selectedPhone.split(" ")[1]}
                                    onChange={(e) => setSelectedPhone(e.target.value)}
                                    placeholder="contoh: iPhone 14 Pro"
                                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-white focus:outline-none focus:ring-4 focus:ring-orange-100 transition-all"
                                    disabled={!selectedPhone}
                                />
                            </div>

                            <button
                                onClick={handleManualCheck}
                                disabled={isSearching || !selectedPhone}
                                className={`w-full py-3 rounded-xl font-semibold text-white transition-all duration-300 ${
                                    isSearching || !selectedPhone
                                        ? "bg-orange-300 cursor-not-allowed"
                                        : "bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700"
                                }`}
                            >
                                {isSearching ? (
                                    <span className="flex items-center gap-2">
                                        <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Checking...
                                    </span>
                                ) : (
                                    "Cek Kompatibilitas"
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Result Section */}
                {isSupported !== null && (
                    <div className="max-w-2xl mx-auto">
                        <div className={`rounded-2xl p-6 border-2 mb-8 ${
                            isSupported
                                ? "bg-green-50 border-green-200"
                                : "bg-red-50 border-red-200"
                        }`}>
                            <div className="flex items-center justify-center mb-4">
                                <div className={`text-5xl mb-2 ${isSupported ? "text-green-600" : "text-red-600"}`}>
                                    {isSupported ? "✓" : "✗"}
                                </div>
                            </div>
                            <h3 className={`text-2xl font-bold ${isSupported ? "text-green-700" : "text-red-700"} text-center mb-2`}>
                                {selectedPhone}
                            </h3>
                            <p className={`text-lg text-center ${isSupported ? "text-green-700" : "text-red-700"}`}>
                                {isSupported
                                    ? "Ponsel ini mendukung eSIM! ✅"
                                    : "Maaf, ponsel ini tidak mendukung eSIM."}
                            </p>
                            <p className="text-sm text-gray-600 text-center">
                                {isSupported
                                    ? "Anda bisa menggunakan paket eSIM BaliESIM"
                                    : "Silakan pilih paket SIM Card kami."}
                            </p>
                        </div>
                    </div>
                )}

                {/* Popular Brands Section */}
                <div className="max-w-6xl mx-auto mt-12">
                    <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
                        Ponsel Populer yang Mendukung eSIM
                    </h2>
                    <p className="text-gray-600 text-center mb-4">
                        Klik pada tombol di bawah untuk cek kompatibilitas cepat
                    </p>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-6 mt-8">
                        {phoneDatabase.map((brand) => (
                            <div key={brand.manufacturer} className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-lg transition-all duration-300">
                                <div className="text-center mb-4">
                                    <h3 className="text-lg font-bold text-gray-900">{brand.manufacturer}</h3>
                                </div>
                                <div className="text-xs text-gray-500 text-center mb-4">
                                    {brand.note}
                                </div>
                                <ul className="mt-4 space-y-2">
                                    {brand.models.slice(0, 6).map((model) => (
                                        <li key={model} className="flex items-start gap-2">
                                            <div className="text-sm font-medium text-gray-900">{model}</div>
                                            <div className="text-xs text-gray-500">
                                                {checkPhoneSupport(brand.manufacturer, model) ? "✅ eSIM" : "❌ No eSIM"}
                                            </div>
                                        </li>
                                    ))}
                                    {brand.models.length > 6 && (
                                        <li className="text-xs text-gray-400">
                                            +{brand.models.length - 6} model lainnya...
                                        </li>
                                    )}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>

                {/* CTA Section */}
                <div className="text-center mt-12">
                    <p className="text-gray-600 mb-4">
                        HP Anda mendukung eSIM? Pesan paket data sekarang!
                    </p>
                    <div className="flex justify-center gap-4">
                        <Link
                            href="/"
                            className="px-8 py-3.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-full shadow-lg shadow-orange-500/25 hover:from-orange-600 hover:to-orange-700 transition-all duration-300"
                        >
                            Pesan Paket Data
                        </Link>
                        <Link
                            href="/"
                            className="px-8 py-3.5 border-2 border-gray-200 text-gray-700 font-semibold rounded-full hover:bg-gray-50 transition-all duration-300"
                        >
                            Kembali ke Home
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
