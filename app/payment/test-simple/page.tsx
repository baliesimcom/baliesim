"use client";

import { useState } from "react";
import Link from "next/link";

export default function PaymentTestPage() {
  const [result, setResult] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const handleTest = async () => {
    setLoading(true);
    setResult("Testing API...");

    try {
      const response = await fetch("/api/payment/midtrans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: "TEST-123",
          amount: 10000,
          packageName: "Test Package",
          customerName: "Test User",
          customerEmail: "test@example.com",
          useMock: true,
        }),
      });

      const data = await response.json();
      setResult(JSON.stringify(data, null, 2));
    } catch (error) {
      setResult("Error: " + String(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Midtrans Payment Test
          </h1>
          <p className="text-gray-600 mb-6">Halaman ini untuk testing integrasi Midtrans</p>

          {/* Test Button */}
          <button
            onClick={handleTest}
            disabled={loading}
            className="mt-6 w-full py-4 bg-blue-600 text-white font-semibold rounded-xl"
          >
            {loading ? "Testing..." : "Test API"}
          </button>
        </div>

        {/* Result */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Test Result</h2>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : result ? (
            <div className="space-y-4">
              <pre className="p-4 rounded-xl whitespace-pre-wrap text-sm font-mono overflow-x-auto">
                {result}
              </pre>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <p>Klik tombol di atas untuk memulai test</p>
              <p className="text-sm mt-2">Hasil akan muncul di bawah</p>
            </div>
          )}
        </div>

        {/* Back Button */}
        <div className="mt-6">
          <Link
            href="/"
            className="inline-flex items-center px-6 py-3 bg-white text-gray-700 font-medium rounded-xl border-2 border-gray-200"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
