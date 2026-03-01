export default function Newsletter() {
    return (
        <section className="py-20 md:py-28 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 relative overflow-hidden">
            {/* Decorative elements */}
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 right-1/4 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl"></div>

            <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <div className="text-5xl mb-6">🌴</div>
                <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                    Ready for Your{" "}
                    <span className="bg-gradient-to-r from-orange-400 to-amber-400 bg-clip-text text-transparent">
                        Bali Adventure?
                    </span>
                </h2>
                <p className="text-lg text-gray-400 mb-8 max-w-xl mx-auto">
                    Subscribe for exclusive deals, travel tips, and early access to new
                    plans. Join 10,000+ happy travelers.
                </p>

                {/* Email form */}
                <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                    <input
                        type="email"
                        placeholder="Enter your email"
                        className="flex-1 px-5 py-3.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all text-sm"
                    />
                    <button className="px-8 py-3.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-xl shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 transition-all duration-300 transform hover:scale-105 text-sm whitespace-nowrap">
                        Subscribe 📧
                    </button>
                </div>

                <p className="text-xs text-gray-500 mt-4">
                    No spam, unsubscribe anytime. We respect your privacy.
                </p>
            </div>
        </section>
    );
}
