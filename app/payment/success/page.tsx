"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useEffect, useState, Suspense } from "react";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id");
  const status_code = searchParams.get("status_code");
  const transaction_status = searchParams.get("transaction_status");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate processing time
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-50">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="text-gray-600">Processing your payment...</p>
        </div>
      </div>
    );
  }

  const isSuccess = status_code === "200" || transaction_status === "settlement" || transaction_status === "capture";

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-50 px-4">
      <div className="bg-white rounded-3xl shadow-xl p-8 md:p-12 max-w-md w-full text-center">
        {isSuccess ? (
          <>
            {/* Success Icon */}
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center shadow-lg">
              <span className="text-5xl">🎉</span>
            </div>

            {/* Success Message */}
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
              Payment Successful!
            </h1>
            <p className="text-gray-600 mb-6">
              Thank you for your order{" "}
              <span className="font-semibold text-gray-900">{orderId}</span>
            </p>

            {/* Order Details */}
            <div className="bg-gray-50 rounded-2xl p-4 mb-6 text-left">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-500 text-sm">Status</span>
                <span className="text-green-600 font-semibold text-sm">Paid</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-500 text-sm">Transaction ID</span>
                <span className="text-gray-900 text-sm font-mono">{orderId}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 text-sm">Payment Method</span>
                <span className="text-gray-900 text-sm">Midtrans</span>
              </div>
            </div>

            {/* CTA Button */}
            <Link
              href="/"
              className="inline-flex items-center justify-center w-full px-6 py-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-xl shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 transition-all duration-300"
            >
              Continue to Verification →
            </Link>
          </>
        ) : (
          <>
            {/* Failed Icon */}
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-red-400 to-red-500 flex items-center justify-center shadow-lg">
              <span className="text-5xl">❌</span>
            </div>

            {/* Failed Message */}
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
              Payment Failed
            </h1>
            <p className="text-gray-600 mb-6">
              Something went wrong with your payment. Please try again.
            </p>

            {/* Error Details */}
            <div className="bg-red-50 rounded-2xl p-4 mb-6 text-left">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-500 text-sm">Status Code</span>
                <span className="text-red-600 font-semibold text-sm">{status_code || "Unknown"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 text-sm">Transaction Status</span>
                <span className="text-gray-900 text-sm">{transaction_status || "Unknown"}</span>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/#plans"
                className="inline-flex items-center justify-center w-full px-6 py-4 bg-white border-2 border-gray-200 text-gray-700 font-semibold rounded-xl hover:border-orange-300 transition-colors"
              >
                Back to Plans
              </Link>
              <Link
                href={`/orders/${orderId}`}
                className="inline-flex items-center justify-center w-full px-6 py-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-xl shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 transition-all duration-300"
              >
                Try Again
              </Link>
            </div>
          </>
        )}

        {/* Help Text */}
        <p className="text-sm text-gray-400 mt-6">
          Need help?{" "}
          <a href="mailto:support@baliesim.com" className="text-orange-600 hover:underline">
            Contact Support
          </a>
        </p>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-50">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    }>
      <PaymentSuccessContent />
    </Suspense>
  );
}
