import { Reveal } from "./Reveal";

// Payment Card SVG Components
const VisaIcon = () => (
    <svg className="w-16 h-10" viewBox="0 0 50 32" fill="none">
        <rect width="50" height="32" rx="4" fill="#1A1F71"/>
        <path d="M17.5 22V10h-3v12h3zm-2.5 0h-1v-12h1v12z" fill="white"/>
        <text x="25" y="21" fontSize="8" fontWeight="bold" fill="white" fontFamily="Arial">VISA</text>
    </svg>
);

const MastercardIcon = () => (
    <svg className="w-16 h-10" viewBox="0 0 50 32" fill="none">
        <rect width="50" height="32" rx="4" fill="#EB001B"/>
        <circle cx="20" cy="16" r="8" fill="#F79E1B"/>
        <circle cx="30" cy="16" r="8" fill="#FF5F00" opacity="0.8"/>
        <path d="M14 22h-3M30 22h-3" stroke="#F79E1B" strokeWidth="2"/>
    </svg>
);

const JCBIcon = () => (
    <svg className="w-16 h-10" viewBox="0 0 50 32" fill="none">
        <rect width="50" height="32" rx="4" fill="#0E4C92"/>
        <text x="25" y="21" fontSize="8" fontWeight="bold" fill="white" fontFamily="Arial" textAnchor="middle">JCB</text>
    </svg>
);

const AmexIcon = () => (
    <svg className="w-16 h-10" viewBox="0 0 50 32" fill="none">
        <rect width="50" height="32" rx="4" fill="#006FCF"/>
        <text x="25" y="20" fontSize="7" fontWeight="bold" fill="white" fontFamily="Arial" textAnchor="middle">AMEX</text>
    </svg>
);

export default function TrustBadges() {
    const paymentMethods = [
        { name: "VISA", icon: VisaIcon, color: "from-blue-600 to-blue-800" },
        { name: "MASTERCARD", icon: MastercardIcon, color: "from-orange-500 to-red-600" },
        { name: "JCB", icon: JCBIcon, color: "from-green-600 to-green-800" },
        { name: "AMERICAN EXPRESS", icon: AmexIcon, color: "from-blue-400 to-gray-600" },
    ];

    const trustBadges = [
        { icon: "🔒", text: "SSL Secured", desc: "256-bit encryption" },
        { icon: "🛡️", text: "Data Protected", desc: "Your privacy matters" },
        { icon: "✓", text: "Verified Business", desc: "Official merchant" },
        { icon: "💯", text: "Money Back", desc: "30-day guarantee" },
    ];

    const paymentIcons: Record<string, () => React.ReactNode> = {
        "VISA": VisaIcon,
        "MASTERCARD": MastercardIcon,
        "JCB": JCBIcon,
        "AMERICAN EXPRESS": AmexIcon,
    };

    return (
        <section className="py-16 bg-white border-y border-gray-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <Reveal delay={0.1} y={20} width="100%">
                    <div className="text-center mb-12">
                        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">
                            Trusted Payment Methods
                        </h2>
                        <p className="text-gray-600">
                            Pay securely with your preferred credit card
                        </p>
                    </div>
                </Reveal>

                {/* Payment Methods Grid */}
                <Reveal delay={0.2} y={15} width="100%">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mb-16">
                        {paymentMethods.map((method, index) => {
                            const IconComponent = paymentIcons[method.name] || method.icon;
                            return (
                                <Reveal key={method.name} delay={0.3 + index * 0.05} y={15} width="100%">
                                    <div className="flex flex-col items-center justify-center p-6 bg-gray-50 rounded-2xl hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                                        <div className="mb-3">
                                            <IconComponent />
                                        </div>
                                        <span className="text-xs font-semibold text-gray-700">{method.name}</span>
                                    </div>
                                </Reveal>
                            );
                        })}
                    </div>
                </Reveal>

                {/* Trust Badges */}
                <Reveal delay={0.5} y={20} width="100%">
                    <div className="flex flex-wrap justify-center gap-6 sm:gap-10">
                        {trustBadges.map((badge) => (
                            <div
                                key={badge.text}
                                className="flex flex-col items-center justify-center p-4 bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl border border-orange-100"
                            >
                                <span className="text-3xl mb-2">{badge.icon}</span>
                                <span className="text-sm font-semibold text-gray-900">{badge.text}</span>
                                <span className="text-xs text-gray-600 mt-1">{badge.desc}</span>
                            </div>
                        ))}
                    </div>
                </Reveal>

                {/* Security Note */}
                <Reveal delay={0.6} y={20} width="100%">
                    <div className="mt-12 p-6 bg-green-50 rounded-2xl border border-green-100">
                        <div className="flex items-start gap-4">
                            <div className="flex-shrink-0 w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016a11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-900 mb-2">
                                    100% Secure Checkout
                                </h3>
                                <p className="text-sm text-gray-700 leading-relaxed">
                                    Your payment information is encrypted using industry-standard SSL technology.
                                    We never store your credit card details on our servers.
                                    All transactions are processed securely through Midtrans.
                                </p>
                            </div>
                        </div>
                    </div>
                </Reveal>
            </div>
        </section>
    );
}
