"use client";

import Link from "next/link";

export default function PaymentFailedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-50 px-4">
      <div className="bg-white rounded-3xl shadow-xl p-8 md:p-12 max-w-md w-full text-center">
        {/* Failed Icon */}
        <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-red-400 to-red-500 flex items-center justify-center shadow-lg">
          <span className="text-5xl">💔</span>
        </div>

        {/* Failed Message */}
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
          Payment Failed
        </h1>
        <p className="text-gray-600 mb-6">
          Your payment could not be processed. This may be due to insufficient funds,
          declined card, or network issues.
        </p>

        {/* Possible Reasons */}
        <div className="bg-red-50 rounded-2xl p-4 mb-6 text-left">
          <h3 className="font-semibold text-gray-900 mb-3">Common Reasons:</h3>
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex items-start gap-2">
              <span>•</span>
              <span>Insufficient funds in your account</span>
            </li>
            <li className="flex items-start gap-2">
              <span>•</span>
              <span>Card declined by the bank</span>
            </li>
            <li className="flex items-start gap-2">
              <span>•</span>
              <span>Incorrect card details entered</span>
            </li>
            <li className="flex items-start gap-2">
              <span>•</span>
              <span>Network timeout or connection issue</span>
            </li>
          </ul>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <Link
            href="/#plans"
            className="inline-flex items-center justify-center w-full px-6 py-4 bg-white border-2 border-gray-200 text-gray-700 font-semibold rounded-xl hover:border-orange-300 transition-colors"
          >
            Back to Plans
          </Link>
          <Link
            href="/#plans"
            className="inline-flex items-center justify-center w-full px-6 py-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-xl shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 transition-all duration-300"
          >
            Try Payment Again
          </Link>
        </div>

        {/* Help Text */}
        <p className="text-sm text-gray-400 mb-2">
          Need help?{" "}
          <a href="mailto:support@baliesim.com" className="text-orange-600 hover:underline">
            Contact Support
          </a>
        </p>

        {/* Security Notice */}
        <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M5 9V7a5 5 0 011-5v5a5 5 0 0115h5a5 5 0 0115v5a5 5 0 01-1-1H5a5 5 0 01-1-1V9a5 5 0 011-5H5z"
              clipRule="evenodd"
            />
          </svg>
          <span>Secure payment powered by Midtrans</span>
        </div>
      </div>
    </div>
  );
}
