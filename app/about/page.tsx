import type { Metadata } from "next";
import Link from "next/link";
import PageLayout from "@/components/PageLayout";

export const metadata: Metadata = {
    title: "About Us — BaliESIM | Our Story",
    description:
        "Learn about BaliESIM, the trusted eSIM and SIM card provider for Bali travelers. Our mission, team, and commitment to keeping you connected.",
};

export default function AboutPage() {
    return (
        <PageLayout
            title="About BaliESIM"
            subtitle="Connecting travelers to paradise since 2022"
        >
            {/* Our Story */}
            <section className="mb-12">
                <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    🌴 Our Story
                </h2>
                <p className="text-gray-600 leading-relaxed mb-4">
                    BaliESIM was born from a simple frustration — as frequent travelers to Bali, we
                    experienced firsthand how difficult it was to get reliable, affordable internet upon
                    arrival. Hours wasted at airport SIM card counters, confusing plans, and unreliable
                    connections were the norm.
                </p>
                <p className="text-gray-600 leading-relaxed mb-4">
                    In 2022, we set out to change that. We partnered directly with Indonesia&apos;s top
                    telecom providers — Telkomsel and XL Axiata — to create a seamless connectivity
                    experience for international travelers visiting Bali.
                </p>
                <p className="text-gray-600 leading-relaxed">
                    Today, BaliESIM is trusted by over <strong>50,000+ travelers</strong> from more than
                    90 countries. Whether you&apos;re a digital nomad working from Canggu, a family on
                    vacation in Ubud, or a surfer chasing waves in Uluwatu — we&apos;ve got you covered.
                </p>
            </section>

            {/* Mission */}
            <section className="mb-12">
                <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    🎯 Our Mission
                </h2>
                <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl p-6 border border-orange-100">
                    <p className="text-gray-700 text-lg leading-relaxed italic">
                        &ldquo;To make staying connected in Bali as easy as stepping off the plane.
                        No queues, no hassle, no surprises — just instant, reliable internet at
                        fair prices.&rdquo;
                    </p>
                </div>
            </section>

            {/* Why Choose Us */}
            <section className="mb-12">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    ✨ Why Travelers Choose Us
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                    {[
                        {
                            icon: "⚡",
                            title: "Instant Activation",
                            desc: "eSIM activated in under 60 seconds via QR code scan. Connect before you land.",
                        },
                        {
                            icon: "📶",
                            title: "Premium Networks",
                            desc: "Direct partnerships with Telkomsel & XL Axiata for the best 4G/LTE coverage.",
                        },
                        {
                            icon: "💰",
                            title: "Fair, Transparent Pricing",
                            desc: "No hidden fees. Prices in IDR with what-you-see-is-what-you-pay guarantee.",
                        },
                        {
                            icon: "🛡️",
                            title: "Money-Back Guarantee",
                            desc: "Not satisfied? Get a full refund within 24 hours of purchase. No questions asked.",
                        },
                        {
                            icon: "💬",
                            title: "24/7 WhatsApp Support",
                            desc: "Real humans available via WhatsApp for setup help, troubleshooting, or questions.",
                        },
                        {
                            icon: "🌏",
                            title: "Works Across Indonesia",
                            desc: "Coverage in Bali, Lombok, Java, Komodo, and 190+ countries for regional travelers.",
                        },
                    ].map((item) => (
                        <div
                            key={item.title}
                            className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition-shadow"
                        >
                            <span className="text-2xl mb-2 block">{item.icon}</span>
                            <h3 className="font-semibold text-gray-900 mb-1">{item.title}</h3>
                            <p className="text-sm text-gray-500">{item.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Numbers */}
            <section className="mb-12">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    📊 BaliESIM in Numbers
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                        { value: "50,000+", label: "Happy Travelers" },
                        { value: "90+", label: "Countries Served" },
                        { value: "4.9/5", label: "Average Rating" },
                        { value: "<60s", label: "Activation Time" },
                    ].map((stat) => (
                        <div key={stat.label} className="text-center bg-gray-50 rounded-xl p-5">
                            <p className="text-2xl font-bold text-orange-600">{stat.value}</p>
                            <p className="text-xs text-gray-500 mt-1">{stat.label}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Team */}
            <section className="mb-12">
                <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    👥 Our Team
                </h2>
                <p className="text-gray-600 leading-relaxed mb-4">
                    We&apos;re a small, passionate team based in Bali and Jakarta. Our team combines
                    expertise in telecommunications, travel tech, and customer experience to deliver
                    the best possible service.
                </p>
                <p className="text-gray-600 leading-relaxed">
                    Every day, we wake up thinking about how to make your Bali trip a little
                    better — starting with something as essential as internet connectivity.
                </p>
            </section>

            {/* Contact CTA */}
            <section>
                <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-8 text-center">
                    <h2 className="text-2xl font-bold text-white mb-2">Have Questions?</h2>
                    <p className="text-orange-100 mb-6">
                        Our team is ready to help you find the perfect plan for your Bali trip.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                        <Link
                            href="/contact"
                            className="px-6 py-3 bg-white text-orange-600 font-semibold rounded-xl hover:bg-orange-50 transition-colors text-sm"
                        >
                            Contact Us
                        </Link>
                        <Link
                            href="/#plans"
                            className="px-6 py-3 bg-orange-700 text-white font-semibold rounded-xl hover:bg-orange-800 transition-colors text-sm"
                        >
                            Browse Plans
                        </Link>
                    </div>
                </div>
            </section>
        </PageLayout>
    );
}
