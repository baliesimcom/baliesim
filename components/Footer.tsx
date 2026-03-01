import Link from "next/link";

export default function Footer() {
    return (
        <footer className="bg-gray-900 text-gray-400 pt-16 pb-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
                    {/* Brand */}
                    <div className="lg:col-span-1">
                        <Link href="/" className="flex items-center gap-2 mb-4">
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/25">
                                <span className="text-white font-bold text-sm">B</span>
                            </div>
                            <span className="text-xl font-bold text-white">BaliESIM</span>
                        </Link>
                        <p className="text-sm text-gray-500 leading-relaxed mb-4">
                            The easiest way to stay connected in Bali. Trusted by 50,000+
                            international travelers.
                        </p>
                        {/* Social Icons */}
                        <div className="flex gap-3">
                            {["Instagram", "Twitter", "Facebook"].map((social) => (
                                <a
                                    key={social}
                                    href="#"
                                    className="w-9 h-9 rounded-lg bg-gray-800 flex items-center justify-center text-gray-500 hover:text-orange-400 hover:bg-gray-700 transition-colors"
                                    aria-label={social}
                                >
                                    <svg
                                        className="w-4 h-4"
                                        fill="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path d="M12 2C6.477 2 2 6.477 2 12c0 5.523 4.477 10 10 10s10-4.477 10-10c0-5.523-4.477-10-10-10z" />
                                    </svg>
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Products */}
                    <div>
                        <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
                            Products
                        </h3>
                        <ul className="space-y-3">
                            {[
                                "eSIM Plans",
                                "Physical SIM",
                                "Digital Nomad Plans",
                                "Family Bundles",
                                "Enterprise",
                            ].map((item) => (
                                <li key={item}>
                                    <a
                                        href="#plans"
                                        className="text-sm hover:text-orange-400 transition-colors"
                                    >
                                        {item}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Support */}
                    <div>
                        <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
                            Support
                        </h3>
                        <ul className="space-y-3">
                            {[
                                "Help Center",
                                "eSIM Setup Guide",
                                "WhatsApp Support",
                                "APN Settings",
                            ].map((item) => (
                                <li key={item}>
                                    <a
                                        href="#"
                                        className="text-sm hover:text-orange-400 transition-colors"
                                    >
                                        {item}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Company */}
                    <div>
                        <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
                            Company
                        </h3>
                        <ul className="space-y-3">
                            {[
                                { label: "About Us", href: "/about" },
                                { label: "Contact", href: "/contact" },
                                { label: "Terms & Conditions", href: "/terms" },
                                { label: "Privacy Policy", href: "/privacy" },
                            ].map((item) => (
                                <li key={item.label}>
                                    <Link
                                        href={item.href}
                                        className="text-sm hover:text-orange-400 transition-colors"
                                    >
                                        {item.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="border-t border-gray-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-sm text-gray-500">
                        © 2026 BaliESIM. All rights reserved.
                    </p>
                    <div className="flex items-center gap-6">
                        {[
                            { label: "Terms of Service", href: "/terms" },
                            { label: "Privacy Policy", href: "/privacy" },
                        ].map((item) => (
                            <Link
                                key={item.label}
                                href={item.href}
                                className="text-xs text-gray-500 hover:text-orange-400 transition-colors"
                            >
                                {item.label}
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </footer>
    );
}
