"use client";

import { Reveal } from "./Reveal";

export default function WhyBaliESIM() {
    const features = [
        {
            icon: "⚡",
            title: "Instant Activation",
            description:
                "Your eSIM activates within seconds after scanning the QR code. No waiting, no store visits.",
            gradient: "from-orange-400 to-amber-400",
        },
        {
            icon: "🛡️",
            title: "Money-Back Guarantee",
            description:
                "If your SIM doesn't activate within 1 hour, we'll refund you 100%. Zero risk.",
            gradient: "from-green-400 to-emerald-400",
        },
        {
            icon: "💬",
            title: "24/7 WhatsApp Support",
            description:
                "Stuck? Our support team is available around the clock via WhatsApp in English & Bahasa.",
            gradient: "from-blue-400 to-cyan-400",
        },
        {
            icon: "✈️",
            title: "Airport Pickup Available",
            description:
                "Need a Physical SIM? Pick it up at Ngurah Rai Airport the moment you arrive in Bali.",
            gradient: "from-purple-400 to-pink-400",
        },
        {
            icon: "🌏",
            title: "Best Network Coverage",
            description:
                "We partner with Telkomsel & XL Axiata for the widest 4G/5G coverage across all of Indonesia.",
            gradient: "from-orange-500 to-red-400",
        },
        {
            icon: "📱",
            title: "Works on All Devices",
            description:
                "Compatible with iPhone (XR and newer), Samsung, Pixel, and most modern smartphones.",
            gradient: "from-amber-400 to-orange-500",
        },
    ];

    return (
        <section id="why-us" className="py-20 md:py-28 bg-white relative overflow-hidden w-full">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-orange-200 to-transparent"></div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Section Header */}
                <div className="flex flex-col items-center mb-16">
                    <Reveal delay={0.1} width="100%">
                        <div className="flex justify-center">
                            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-100 text-orange-700 text-sm font-medium mb-4">
                                🏆 Why Choose Us
                            </div>
                        </div>
                    </Reveal>
                    <Reveal delay={0.2} width="100%">
                        <div className="flex justify-center">
                            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 text-center">
                                Why Travelers{" "}
                                <span className="bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent">
                                    Love BaliESIM
                                </span>
                            </h2>
                        </div>
                    </Reveal>
                    <Reveal delay={0.3} width="100%">
                        <div className="flex justify-center">
                            <p className="text-lg text-gray-600 max-w-2xl text-center">
                                Skip the tourist trap SIM card shops. Get premium connectivity with
                                peace of mind.
                            </p>
                        </div>
                    </Reveal>
                </div>

                {/* Features Grid */}
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
                    {features.map((feature, index) => (
                        <Reveal key={index} delay={0.1 * index} y={50} width="100%">
                            <div
                                className="group relative bg-white rounded-2xl border border-gray-100 p-6 hover:border-orange-200 hover:shadow-lg transition-all duration-300 h-full"
                            >
                                <div
                                    className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center text-2xl mb-5 shadow-md group-hover:scale-110 transition-transform duration-300`}
                                >
                                    {feature.icon}
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-2">
                                    {feature.title}
                                </h3>
                                <p className="text-sm text-gray-600 leading-relaxed">
                                    {feature.description}
                                </p>
                            </div>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
}
