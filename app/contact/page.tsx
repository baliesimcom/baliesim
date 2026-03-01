"use client";

import { useState } from "react";
import PageLayout from "@/components/PageLayout";

export default function ContactPage() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        subject: "",
        message: "",
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (!formData.name.trim()) newErrors.name = "Name is required";
        if (!formData.email.trim()) newErrors.email = "Email is required";
        else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = "Enter a valid email";
        if (!formData.subject) newErrors.subject = "Please select a subject";
        if (!formData.message.trim()) newErrors.message = "Message is required";
        else if (formData.message.trim().length < 10) newErrors.message = "Message must be at least 10 characters";
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;

        setIsSubmitting(true);
        setTimeout(() => {
            setIsSubmitting(false);
            setSubmitted(true);
        }, 1500);
    };

    const handleChange = (field: string, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors((prev) => {
                const next = { ...prev };
                delete next[field];
                return next;
            });
        }
    };

    return (
        <PageLayout
            title="Contact Us"
            subtitle="We'd love to hear from you. Reach out anytime!"
        >
            <div className="grid lg:grid-cols-5 gap-10">
                {/* Contact Info */}
                <div className="lg:col-span-2 space-y-6">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 mb-4">Get in Touch</h2>
                        <p className="text-gray-600 text-sm leading-relaxed">
                            Have a question about our eSIM plans? Need help with activation?
                            Or just want to say hello? We&apos;re here for you.
                        </p>
                    </div>

                    {/* Contact Methods */}
                    <div className="space-y-4">
                        {[
                            {
                                icon: "💬",
                                title: "WhatsApp",
                                desc: "+62 812 3456 7890",
                                sub: "Available 24/7 for instant support",
                            },
                            {
                                icon: "📧",
                                title: "Email",
                                desc: "hello@baliesim.com",
                                sub: "We reply within 2 hours",
                            },
                            {
                                icon: "📍",
                                title: "Office",
                                desc: "Jl. Sunset Road No. 88",
                                sub: "Seminyak, Bali 80361, Indonesia",
                            },
                            {
                                icon: "🕐",
                                title: "Business Hours",
                                desc: "Mon — Sun, 08:00 — 22:00",
                                sub: "Bali Time (WITA / UTC+8)",
                            },
                        ].map((item) => (
                            <div
                                key={item.title}
                                className="flex items-start gap-3 bg-gray-50 rounded-xl p-4"
                            >
                                <span className="text-xl mt-0.5">{item.icon}</span>
                                <div>
                                    <h3 className="font-semibold text-gray-900 text-sm">{item.title}</h3>
                                    <p className="text-sm text-gray-700">{item.desc}</p>
                                    <p className="text-xs text-gray-400 mt-0.5">{item.sub}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Contact Form */}
                <div className="lg:col-span-3">
                    {submitted ? (
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-lg p-8 text-center">
                            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
                                <span className="text-3xl">✅</span>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Message Sent!</h3>
                            <p className="text-sm text-gray-600 mb-6">
                                Thank you, {formData.name}! We&apos;ve received your message and will get back to
                                you within 2 hours during business hours.
                            </p>
                            <button
                                onClick={() => {
                                    setSubmitted(false);
                                    setFormData({ name: "", email: "", subject: "", message: "" });
                                }}
                                className="px-6 py-2.5 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 transition-colors text-sm"
                            >
                                Send Another Message
                            </button>
                        </div>
                    ) : (
                        <form
                            onSubmit={handleSubmit}
                            className="bg-white rounded-2xl border border-gray-100 shadow-lg p-6"
                        >
                            <h3 className="text-lg font-bold text-gray-900 mb-5">Send a Message</h3>

                            {/* Name */}
                            <div className="mb-4">
                                <label htmlFor="contact-name" className="block text-sm font-medium text-gray-700 mb-1.5">
                                    Your Name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    id="contact-name"
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => handleChange("name", e.target.value)}
                                    placeholder="e.g. John Smith"
                                    className={`w-full px-4 py-3 rounded-xl border-2 text-sm transition-colors focus:outline-none focus:ring-0 ${errors.name
                                        ? "border-red-300 bg-red-50 focus:border-red-400"
                                        : "border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white"
                                        }`}
                                />
                                {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
                            </div>

                            {/* Email */}
                            <div className="mb-4">
                                <label htmlFor="contact-email" className="block text-sm font-medium text-gray-700 mb-1.5">
                                    Email Address <span className="text-red-500">*</span>
                                </label>
                                <input
                                    id="contact-email"
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => handleChange("email", e.target.value)}
                                    placeholder="you@example.com"
                                    className={`w-full px-4 py-3 rounded-xl border-2 text-sm transition-colors focus:outline-none focus:ring-0 ${errors.email
                                        ? "border-red-300 bg-red-50 focus:border-red-400"
                                        : "border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white"
                                        }`}
                                />
                                {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
                            </div>

                            {/* Subject */}
                            <div className="mb-4">
                                <label htmlFor="contact-subject" className="block text-sm font-medium text-gray-700 mb-1.5">
                                    Subject <span className="text-red-500">*</span>
                                </label>
                                <select
                                    id="contact-subject"
                                    value={formData.subject}
                                    onChange={(e) => handleChange("subject", e.target.value)}
                                    className={`w-full px-4 py-3 rounded-xl border-2 text-sm transition-colors focus:outline-none focus:ring-0 appearance-none ${errors.subject
                                        ? "border-red-300 bg-red-50 focus:border-red-400"
                                        : "border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white"
                                        } ${!formData.subject ? "text-gray-400" : "text-gray-900"}`}
                                >
                                    <option value="" disabled>Select a subject</option>
                                    <option value="general">General Inquiry</option>
                                    <option value="order">Order Support</option>
                                    <option value="activation">eSIM Activation Help</option>
                                    <option value="refund">Refund Request</option>
                                    <option value="partnership">Business / Partnership</option>
                                    <option value="other">Other</option>
                                </select>
                                {errors.subject && <p className="mt-1 text-xs text-red-500">{errors.subject}</p>}
                            </div>

                            {/* Message */}
                            <div className="mb-6">
                                <label htmlFor="contact-message" className="block text-sm font-medium text-gray-700 mb-1.5">
                                    Message <span className="text-red-500">*</span>
                                </label>
                                <textarea
                                    id="contact-message"
                                    value={formData.message}
                                    onChange={(e) => handleChange("message", e.target.value)}
                                    placeholder="How can we help you?"
                                    rows={5}
                                    maxLength={1000}
                                    className={`w-full px-4 py-3 rounded-xl border-2 text-sm transition-colors focus:outline-none focus:ring-0 resize-none ${errors.message
                                        ? "border-red-300 bg-red-50 focus:border-red-400"
                                        : "border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white"
                                        }`}
                                />
                                <div className="flex items-center justify-between mt-1">
                                    {errors.message ? (
                                        <p className="text-xs text-red-500">{errors.message}</p>
                                    ) : (
                                        <span></span>
                                    )}
                                    <span className="text-xs text-gray-400">{formData.message.length}/1000</span>
                                </div>
                            </div>

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className={`w-full py-3.5 px-6 rounded-xl font-semibold text-sm transition-all duration-300 ${isSubmitting
                                    ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                                    : "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 hover:scale-[1.02]"
                                    }`}
                            >
                                {isSubmitting ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                                        </svg>
                                        Sending...
                                    </span>
                                ) : (
                                    "Send Message 📨"
                                )}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </PageLayout>
    );
}
