"use client";

import { useState, useMemo } from "react";

const faqs = [
    {
        question: "What is an eSIM?",
        answer:
            "An eSIM (embedded SIM) is a digital SIM that allows you to activate a mobile data plan without a physical SIM card. It's built into most modern smartphones. Simply scan a QR code and you're connected — no need to swap SIM cards or visit a store.",
    },
    {
        question: "Does my phone support eSIM?",
        answer:
            "Most smartphones from 2019 onwards support eSIM, including iPhone XR and newer, Samsung Galaxy S20+ and newer, Google Pixel 3 and newer, and many more. Check your phone's settings under 'Cellular' or 'Mobile Network' to see if eSIM is available.",
    },
    {
        question: "How do I activate my eSIM?",
        answer:
            "After purchase, you'll receive a QR code via email within 60 seconds. On your iPhone, go to Settings → Cellular → Add eSIM → Use QR Code. On Android, go to Settings → Network & Internet → SIMs → Add eSIM. Scan the QR code, and your data plan will activate instantly.",
    },
    {
        question: "Can I get a refund?",
        answer:
            "Yes! We offer a 100% money-back guarantee. If your eSIM doesn't activate within 1 hour of scanning, or if you're not satisfied with the service, contact our WhatsApp support for an immediate refund. No questions asked.",
    },
    {
        question: "What's the difference between eSIM and Physical SIM?",
        answer:
            "eSIM is digital — you get it instantly via QR code, no physical card needed. Physical SIM is a traditional SIM card you pick up at the airport or hotel. eSIM is faster and more convenient, while Physical SIM is great if your phone doesn't support eSIM.",
    },
    {
        question: "Does the SIM work outside of Bali?",
        answer:
            "Yes! All our plans work across Indonesia, including Bali, Java, Lombok, Nusa Penida, Gili Islands, and more. You'll stay connected whether you're island hopping or exploring the mainland.",
    },
    {
        question: "How much data do I need?",
        answer:
            "For light usage (email, messaging): 3GB is enough for 7-10 days. For moderate usage (social media, some streaming): 9GB works well for 10-14 days. For heavy usage (video calls, streaming): 13GB is recommended for up to 30 days.",
    },
    {
        question: "Can I use my eSIM for calls and SMS?",
        answer:
            "Our eSIM plans are data-only. For calls and SMS, we recommend using apps like WhatsApp, Messenger, or other VoIP services which work perfectly over the data connection.",
    },
    {
        question: "What happens if I run out of data?",
        answer:
            "If you run out of data before your plan expires, you can purchase an additional plan. The new plan will add to your remaining validity. We recommend starting with a plan that covers your expected usage.",
    },
    {
        question: "Is my payment secure?",
        answer:
            "Yes! We use Midtrans, Indonesia's leading payment gateway, with SSL encryption. Your payment information is processed securely and we never store your credit card details. All major payment methods are supported including QRIS, GoPay, OVO, DANA, and more.",
    },
];

export default function FAQ() {
    const [openIndex, setOpenIndex] = useState<number | null>(null);
    const [searchQuery, setSearchQuery] = useState("");

    // Filter FAQs based on search query
    const filteredFaqs = useMemo(() => {
        if (!searchQuery.trim()) return faqs;

        const query = searchQuery.toLowerCase();
        return faqs.filter(
            (faq) =>
                faq.question.toLowerCase().includes(query) ||
                faq.answer.toLowerCase().includes(query)
        );
    }, [searchQuery]);

    const hasResults = filteredFaqs.length > 0;

    return (
        <section id="faq" className="py-20 md:py-28 bg-gradient-to-b from-gray-50 to-white relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-20 right-0 w-80 h-80 bg-orange-100/30 rounded-full blur-3xl"></div>
            <div className="absolute bottom-20 left-0 w-72 h-72 bg-amber-100/30 rounded-full blur-3xl"></div>

            <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Section Header */}
                <div className="text-center mb-10">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-100 text-orange-700 text-sm font-medium mb-4">
                        ❓ Got Questions?
                    </div>
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
                        Frequently Asked{" "}
                        <span className="bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent">
                            Questions
                        </span>
                    </h2>
                    <p className="text-lg text-gray-600">
                        Everything you need to know about BaliESIM
                    </p>
                </div>

                {/* Search Box */}
                <div className="mb-8">
                    <div className="relative max-w-xl mx-auto">
                        <svg
                            className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                            />
                        </svg>
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search for questions..."
                            className="w-full pl-12 pr-4 py-4 rounded-2xl border-2 border-gray-200 bg-white text-base focus:outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100 transition-all"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery("")}
                                className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 hover:text-gray-600 flex items-center justify-center"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        )}
                    </div>
                </div>

                {/* Results Count */}
                {searchQuery && (
                    <div className="mb-6 text-center">
                        <p className="text-sm text-gray-600">
                            Found {filteredFaqs.length} question{filteredFaqs.length !== 1 ? "s" : ""} matching &quot;{searchQuery}&quot;
                        </p>
                        {!hasResults && (
                            <p className="text-sm text-gray-500 mt-2">
                                No results found. Try a different search term.
                            </p>
                        )}
                    </div>
                )}

                {/* Accordion */}
                <div className="space-y-3">
                    {filteredFaqs.map((faq, index) => (
                        <div
                            key={index}
                            className="bg-white rounded-2xl border border-gray-100 hover:border-orange-200 transition-colors overflow-hidden"
                        >
                            <button
                                onClick={() =>
                                    setOpenIndex(openIndex === index ? null : index)
                                }
                                className="flex items-center justify-between w-full p-5 text-left"
                            >
                                <span className="text-base font-semibold text-gray-900 pr-4">
                                    {faq.question}
                                </span>
                                <svg
                                    className={`w-5 h-5 text-orange-500 flex-shrink-0 transition-transform duration-300 ${openIndex === index ? "rotate-180" : ""
                                        }`}
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M19 9l-7 7-7-7"
                                    />
                                </svg>
                            </button>
                            <div
                                className={`transition-all duration-300 ease-in-out overflow-hidden ${openIndex === index
                                        ? "max-h-96 opacity-100"
                                        : "max-h-0 opacity-0"
                                        }`}
                            >
                                <p className="px-5 pb-5 text-gray-600 leading-relaxed">
                                    {faq.answer}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* No Results State */}
                {!hasResults && searchQuery && (
                    <div className="text-center py-12">
                        <div className="text-6xl mb-4">🔍</div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">
                            No questions found
                        </h3>
                        <p className="text-gray-600 mb-4">
                            We couldn&apos;t find any questions matching your search.
                        </p>
                        <button
                            onClick={() => setSearchQuery("")}
                            className="px-6 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-full"
                        >
                            Clear Search
                        </button>
                    </div>
                )}

                {/* Bottom CTA */}
                {hasResults && (
                    <div className="text-center mt-10">
                        <p className="text-gray-500 mb-3">Still have questions?</p>
                        <a
                            href="https://wa.me/6281933302000"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-gradient-to-r from-green-500 to-green-600 rounded-full shadow-lg shadow-green-500/25 hover:shadow-green-500/40 transition-all"
                        >
                            💬 Chat with us on WhatsApp
                        </a>
                    </div>
                )}
            </div>
        </section>
    );
}
