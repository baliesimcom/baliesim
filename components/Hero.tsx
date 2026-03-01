"use client";

import { motion } from "framer-motion";
import Image from "next/image";

export default function Hero() {
    return (
        <section className="relative min-h-screen flex items-center overflow-hidden">
            {/* Background Image with Multiple Overlays */}
            <div className="absolute inset-0 z-0">
                <Image
                    src="/hero-image.jpg"
                    alt="Beautiful Bali landscape"
                    fill
                    priority
                    className="object-cover"
                />
                {/* Primary overlay for text readability */}
                <div className="absolute inset-0 bg-gradient-to-br from-black/70 via-black/50 to-orange-900/40"></div>
                {/* Secondary gradient for depth */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/60"></div>
            </div>

            {/* Floating elements for travel vibe */}
            <div className="absolute top-32 right-20 w-72 h-72 bg-orange-500/10 rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute bottom-32 left-20 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }}></div>

            {/* Decorative pattern */}
            <div className="absolute inset-0 opacity-5">
                <div className="absolute top-1/4 left-1/4 w-64 h-64 border-2 border-white rounded-full"></div>
                <div className="absolute bottom-1/4 right-1/4 w-48 h-48 border-2 border-white rounded-full"></div>
            </div>

            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24 lg:py-32">
                <div className="grid lg:grid-cols-2 gap-8 sm:gap-12 items-center">
                    {/* Left Content */}
                    <div className="text-center lg:text-left">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8 }}
                        >
                            {/* Badge */}
                            <motion.div
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.6, delay: 0.2 }}
                                className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 bg-white/10 backdrop-blur-sm text-white text-xs sm:text-sm font-medium rounded-full mb-6 sm:mb-8 border border-white/20"
                            >
                                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                                Instant eSIM Activation
                            </motion.div>

                            {/* Main Heading */}
                            <motion.h1
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.8, delay: 0.3 }}
                                className="text-3xl sm:text-4xl lg:text-7xl font-bold text-white leading-tight mb-4 sm:mb-6"
                            >
                                Stay Connected in{" "}
                                <span className="bg-gradient-to-r from-orange-400 via-orange-500 to-amber-400 bg-clip-text text-transparent">
                                    Bali
                                </span>
                            </motion.h1>

                            {/* Subheading */}
                            <motion.p
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.8, delay: 0.5 }}
                                className="text-base sm:text-lg lg:text-xl text-gray-200 mb-6 sm:mb-10 max-w-xl leading-relaxed mx-auto lg:mx-0"
                            >
                                Get your eSIM before you land. Activate instantly by scanning a QR code.
                                <span className="text-orange-300 font-semibold"> No physical SIM, no airport queues.</span>
                            </motion.p>

                            {/* CTA Buttons */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.8, delay: 0.6 }}
                                className="flex flex-col sm:flex-row gap-3 sm:gap-4 max-w-sm sm:max-w-none mx-auto lg:mx-0"
                            >
                                <a
                                    href="/order"
                                    className="flex-1 inline-flex items-center justify-center px-6 sm:px-8 py-3.5 sm:py-4 text-sm sm:text-base font-semibold text-white bg-gradient-to-r from-orange-500 to-orange-600 rounded-full shadow-2xl shadow-orange-500/30 hover:shadow-orange-500/50 hover:from-orange-600 hover:to-orange-700 transition-all duration-300 transform hover:scale-105 active:scale-95"
                                >
                                    Order Now
                                    <svg
                                        className="ml-2 w-4 h-4 sm:w-5 sm:h-5"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M17 8l4 4m0 0l-4 4m4-4H3"
                                        />
                                    </svg>
                                </a>
                                <a
                                    href="#plans"
                                    className="inline-flex items-center justify-center px-6 sm:px-8 py-3.5 sm:py-4 text-sm sm:text-base font-semibold text-white bg-white/10 backdrop-blur-sm border-2 border-white/30 rounded-full hover:bg-white/20 hover:border-orange-300 transition-all duration-300"
                                >
                                    Browse Plans →
                                </a>
                            </motion.div>

                            {/* Trust indicators */}
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.8, delay: 0.8 }}
                                className="flex items-center gap-4 sm:gap-8 pt-6 sm:pt-10 flex-wrap justify-center lg:justify-start"
                            >
                                <div className="flex items-center gap-1.5 sm:gap-2">
                                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                                        <svg className="w-4 h-4 sm:w-5 sm:h-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                                        </svg>
                                    </div>
                                    <span className="font-medium text-gray-200 text-sm sm:text-base">Money-Back</span>
                                </div>
                                <div className="flex items-center gap-1.5 sm:gap-2">
                                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                                        <svg className="w-4 h-4 sm:w-5 sm:h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z"/>
                                        </svg>
                                    </div>
                                    <span className="font-medium text-gray-200 text-sm sm:text-base">24/7 Support</span>
                                </div>
                                <div className="flex items-center gap-1.5 sm:gap-2">
                                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
                                        <svg className="w-4 h-4 sm:w-5 sm:h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z"/>
                                        </svg>
                                    </div>
                                    <span className="font-medium text-gray-200 text-sm sm:text-base">Instant</span>
                                </div>
                            </motion.div>
                        </motion.div>
                    </div>

                    {/* Right Side - Visual Card */}
                    <div className="hidden lg:flex justify-center">
                        <motion.div
                            initial={{ opacity: 0, x: 50, rotateY: 10 }}
                            animate={{ opacity: 1, x: 0, rotateY: 0 }}
                            transition={{ duration: 1, delay: 0.3 }}
                            className="relative"
                        >
                            {/* Glass Card */}
                            <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 w-[400px] border border-white/20 shadow-2xl">
                                {/* Header */}
                                <div className="text-center mb-6">
                                    <div className="text-4xl font-bold text-white mb-2">BaliESIM</div>
                                    <div className="text-orange-400 text-sm font-medium tracking-wider">Travel Connected</div>
                                </div>

                                {/* Divider */}
                                <div className="h-px bg-gradient-to-r from-transparent via-white/30 to-transparent mb-6"></div>

                                {/* QR Preview */}
                                <div className="flex items-center justify-center p-6 mb-6">
                                    <div className="bg-white/5 rounded-2xl p-8 border border-white/10">
                                        <svg className="w-24 h-24 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"/>
                                        </svg>
                                    </div>
                                </div>

                                {/* Features */}
                                <div className="space-y-3 mb-6">
                                    <div className="flex items-center gap-3 text-white/90">
                                        <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/>
                                        </svg>
                                        <span className="text-sm">No physical SIM needed</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-white/90">
                                        <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/>
                                        </svg>
                                        <span className="text-sm">Instant QR activation</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-white/90">
                                        <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/>
                                        </svg>
                                        <span className="text-sm">Works on eSIM devices</span>
                                    </div>
                                </div>

                                {/* CTA */}
                                <a
                                    href="/order"
                                    className="block w-full px-6 py-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-xl hover:from-orange-600 hover:to-orange-700 transition-all duration-300 text-center shadow-lg shadow-orange-500/30"
                                >
                                    Get Started →
                                </a>
                            </div>

                            {/* Stats - Floating Cards */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: 0.8 }}
                                className="absolute -right-8 top-1/4 bg-white/95 backdrop-blur-sm rounded-xl p-4 shadow-xl border border-orange-100"
                            >
                                <div className="text-center">
                                    <div className="text-2xl font-bold text-gray-900">50K+</div>
                                    <div className="text-xs text-gray-600 font-medium">Happy Users</div>
                                </div>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: 1.0 }}
                                className="absolute -left-8 bottom-1/4 bg-white/95 backdrop-blur-sm rounded-xl p-4 shadow-xl border border-orange-100"
                            >
                                <div className="text-center">
                                    <div className="text-2xl font-bold text-gray-900">4.9</div>
                                    <div className="text-xs text-gray-600 font-medium">⭐ Rating</div>
                                </div>
                            </motion.div>
                        </motion.div>
                    </div>
                </div>
            </div>

            {/* Scroll Indicator */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1, delay: 1.5 }}
                className="absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 text-white/60"
            >
                <div className="flex flex-col items-center gap-2">
                    <span className="text-[10px] sm:text-xs font-medium tracking-wider">SCROLL</span>
                    <svg className="w-4 h-4 sm:w-5 sm:h-5 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3"/>
                    </svg>
                </div>
            </motion.div>
        </section>
    );
}
