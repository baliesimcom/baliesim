export default function HowItWorks() {
    const steps = [
        {
            number: "01",
            icon: "📱",
            title: "Choose Your Plan",
            description:
                "Browse our selection of eSIM and Physical SIM plans. Select the perfect data package for your trip.",
            color: "from-orange-400 to-orange-500",
        },
        {
            number: "02",
            icon: "🛒",
            title: "Place Your Order",
            description:
                "Complete your purchase online securely. Receive instant confirmation with order details.",
            color: "from-orange-500 to-amber-500",
        },
        {
            number: "03",
            icon: "📍",
            title: "Visit Our Outlet",
            description:
                "Pick up and Activate your SIM card or your eSIM at our outlet.",
            color: "from-amber-500 to-orange-600",
        },
        {
            number: "04",
            icon: "✨",
            title: "Activate & Connect",
            description:
                "Scan QR code or insert SIM. Your connection is ready instantly upon arrival!",
            color: "from-orange-600 to-amber-700",
        },
    ];

    return (
        <section id="how-it-works" className="py-20 md:py-28 bg-white relative overflow-hidden">
            {/* Subtle background decoration */}
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-orange-200 to-transparent"></div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Section Header */}
                <div className="text-center mb-16 md:mb-20">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-100 text-orange-700 text-sm font-medium mb-4">
                        Simple Process
                    </div>
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
                        Get Online in{" "}
                        <span className="bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent">
                            4 Simple Steps
                        </span>
                    </h2>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        No store visits, no paperwork. Get connected to Bali&apos;s fastest
                        network in under 3 minutes from your phone.
                    </p>
                </div>

                {/* Steps */}
                <div className="grid md:grid-cols-4 gap-6 md:gap-4 relative">
                    {/* Connecting line (desktop) */}
                    <div className="hidden md:block absolute top-24 left-[12%] right-[12%] h-0.5 bg-gradient-to-r from-orange-300 via-orange-400 via-amber-400 to-orange-600"></div>

                    {steps.map((step, index) => (
                        <div
                            key={index}
                            className="group relative flex flex-col items-center text-center"
                        >
                            {/* Step number circle */}
                            <div className="relative mb-6">
                                <div
                                    className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center text-3xl shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-300`}
                                >
                                    {step.icon}
                                </div>
                                <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-gray-900 text-white text-xs font-bold flex items-center justify-center shadow-md">
                                    {step.number}
                                </div>
                            </div>

                            {/* Content */}
                            <h3 className="text-xl font-bold text-gray-900 mb-3">
                                {step.title}
                            </h3>
                            <p className="text-gray-600 leading-relaxed max-w-xs">
                                {step.description}
                            </p>

                            {/* Arrow between steps (mobile) */}
                            {index < steps.length - 1 && (
                                <div className="md:hidden my-4">
                                    <svg
                                        className="w-6 h-6 text-orange-300 mx-auto"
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
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
