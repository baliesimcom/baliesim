"use client";

import { useState, useEffect } from "react";
import { Reveal } from "./Reveal";

export interface Review {
    id: string;
    name: string;
    nationality: string;
    rating: number; // 1-5
    text: string;
    date: string;
    avatar?: string;
    photo?: string; // Customer photo
    verified?: boolean;
}

const nationalities = [
    "Australian", "American", "British", "Canadian", "Chinese", "Dutch",
    "French", "German", "Indian", "Indonesian", "Italian", "Japanese",
    "Korean", "Malaysian", "New Zealander", "Russian", "Singaporean",
    "Spanish", "Swedish", "Thai", "Other",
];

const countryFlags: Record<string, string> = {
    Australian: "🇦🇺", American: "🇺🇸", British: "🇬🇧", Canadian: "🇨🇦",
    Chinese: "🇨🇳", Dutch: "🇳🇱", French: "🇫🇷", German: "🇩🇪",
    Indian: "🇮🇳", Indonesian: "🇮🇩", Italian: "🇮🇹", Japanese: "🇯🇵",
    Korean: "🇰🇷", Malaysian: "🇲🇾", "New Zealander": "🇳🇿", Russian: "🇷🇺",
    Singaporean: "🇸🇬", Spanish: "🇪🇸", Swedish: "🇸🇪", Thai: "🇹🇭",
    Other: "🌍",
};

function StarRating({ rating, size = "md", interactive = false, onRate }: {
    rating: number;
    size?: "sm" | "md" | "lg";
    interactive?: boolean;
    onRate?: (rating: number) => void;
}) {
    const sizeClass = size === "sm" ? "w-4 h-4" : size === "lg" ? "w-8 h-8" : "w-5 h-5";
    const [hoverRating, setHoverRating] = useState(0);

    const handleStarClick = (star: number) => {
        if (interactive && onRate) {
            onRate(star);
        }
    };

    const handleStarMouseEnter = (star: number) => {
        if (interactive) {
            setHoverRating(star);
        }
    };

    const handleStarMouseLeave = () => {
        if (interactive) {
            setHoverRating(0);
        }
    };

    const getStarColor = (star: number) => {
        const displayRating = hoverRating > 0 ? hoverRating : rating;
        return star <= displayRating ? "#f59e0b" : "#e5e7eb";
    };

    const svgClass = interactive
        ? "cursor-pointer hover:scale-110 transition-transform duration-150"
        : "";

    return (
        <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((star) => (
                <svg
                    key={star}
                    className={`${sizeClass} transition-colors duration-150 ${svgClass}`}
                    fill={getStarColor(star)}
                    viewBox="0 0 24 24"
                    onClick={() => handleStarClick(star)}
                    onMouseEnter={() => handleStarMouseEnter(star)}
                    onMouseLeave={handleStarMouseLeave}
                >
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
            ))}
        </div>
    );
}

function ReviewCard({ review }: { review: Review }) {
    const flag = countryFlags[review.nationality] || "🌍";

    return (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col">
            {/* Header */}
            <div className="flex items-start gap-4 mb-4">
                {/* Customer Photo */}
                <div className="relative flex-shrink-0">
                    {review.photo ? (
                        <img
                            src={review.photo}
                            alt={review.name}
                            className="w-14 h-14 rounded-full object-cover border-2 border-white shadow-md"
                        />
                    ) : (
                        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-orange-400 to-amber-400 flex items-center justify-center text-white font-bold text-lg">
                            {review.name.split(" ").map(n => n[0]).join("")}
                        </div>
                    )}
                    {review.verified && (
                        <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 000-1.414z" clipRule="evenodd" />
                            </svg>
                        </div>
                    )}
                </div>

                <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-gray-900 text-sm">{review.name}</h4>
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm">{flag}</span>
                        <span className="text-xs text-gray-500">{review.nationality}</span>
                        {review.verified && (
                            <span className="text-xs text-green-600 font-medium">Verified Purchase ✓</span>
                        )}
                    </div>
                </div>
                <StarRating rating={review.rating} size="sm" />
            </div>

            {/* Review Text */}
            <p className="text-sm text-gray-600 leading-relaxed line-clamp-4">&ldquo;{review.text}&rdquo;</p>

            {/* Date */}
            <div className="mt-4 pt-3 border-t border-gray-50">
                <span className="text-xs text-gray-400">
                    {new Date(review.date).toLocaleDateString("en-US", {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                    })}
                </span>
            </div>
        </div>
    );
}

export default function Reviews() {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        nationality: "",
        rating: 0,
        text: "",
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    // Fetch reviews from Supabase on mount
    useEffect(() => {
        const fetchReviews = async () => {
            try {
                const response = await fetch("/api/reviews");
                const data = await response.json();
                if (data.success && data.reviews) {
                    // Convert to Review format with IDs
                    const reviewsWithIds: Review[] = data.reviews.map((r: any, index: number) => ({
                        id: `r-${r.id}`,
                        name: r.name,
                        nationality: r.nationality,
                        rating: r.rating,
                        text: r.text,
                        date: r.date || r.created_at || new Date().toISOString(),
                        verified: true,
                    }));
                    setReviews(reviewsWithIds);
                }
            } catch (error) {
                console.error("Failed to fetch reviews:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchReviews();
    }, []);

    // Display only 6 newest reviews (sorted by date, newest first)
    const sortedReviews = [...reviews].sort((a, b) =>
        new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    const displayedReviews = sortedReviews.slice(0, 6);

    const avgRating =
        !loading && displayedReviews.length > 0
            ? (displayedReviews.reduce((sum, r) => sum + r.rating, 0) / displayedReviews.length).toFixed(1)
            : "0";

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (!formData.name.trim()) newErrors.name = "Name is required";
        if (!formData.nationality) newErrors.nationality = "Nationality is required";
        if (formData.rating === 0) newErrors.rating = "Please select a rating";
        if (!formData.text.trim()) newErrors.text = "Please write your review";
        else if (formData.text.trim().length < 10) newErrors.text = "Review must be at least 10 characters";
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;

        setIsSubmitting(true);
        try {
            const response = await fetch("/api/reviews", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            });
            const data = await response.json();

            if (data.success) {
                setSubmitted(true);
                // If review is 4-5 stars, add it to displayed reviews
                if (data.displayed && data.review) {
                    const newReview: Review = {
                        id: `r-${data.review.id}`,
                        name: formData.name,
                        nationality: formData.nationality,
                        rating: formData.rating,
                        text: formData.text,
                        date: data.review.date || data.review.created_at || new Date().toISOString(),
                        verified: true,
                    };
                    setReviews((prev) => [newReview, ...prev]);
                }
            } else {
                setErrors({ submit: data.error || "Failed to submit review." });
            }
        } catch (error) {
            console.error("Review submission error:", error);
            setErrors({ submit: "Failed to submit review. Please try again." });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleChange = (field: string, value: string | number) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors((prev) => {
                const next = { ...prev };
                delete next[field];
                return next;
            });
        }
    };

    const resetForm = () => {
        setFormData({ name: "", nationality: "", rating: 0, text: "" });
        setErrors({});
        setSubmitted(false);
        setShowForm(false);
    };

    return (
        <section id="reviews" className="py-20 md:py-28 bg-white relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-20 left-0 w-80 h-80 bg-amber-50/50 rounded-full blur-3xl"></div>
            <div className="absolute bottom-20 right-0 w-96 h-96 bg-orange-50/50 rounded-full blur-3xl"></div>

            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Section Header */}
                <div className="text-center mb-12">
                    <Reveal delay={0.1} y={20} width="100%">
                        <div className="flex justify-center">
                            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100 text-amber-700 text-sm font-medium mb-4">
                                ⭐ Customer Reviews
                            </div>
                        </div>
                    </Reveal>
                    <Reveal delay={0.2} y={30} width="100%">
                        <div className="flex justify-center">
                            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 text-center">
                                What Our{" "}
                                <span className="bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent">
                                    Travelers Say
                                </span>
                            </h2>
                        </div>
                    </Reveal>
                    <Reveal delay={0.3} y={30} width="100%">
                        <div className="flex justify-center">
                            <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-6">
                                Real reviews from verified customers who stayed connected in Bali with BaliESIM.
                            </p>
                        </div>
                    </Reveal>

                    {/* Stats Bar */}
                    <Reveal delay={0.4} y={20} width="100%">
                        <div className="flex justify-center">
                            <div className="inline-flex items-center gap-6 bg-gray-50 rounded-2xl px-6 py-3">
                                <div className="flex items-center gap-2">
                                    <span className="text-3xl font-bold text-gray-900">{loading ? "-" : avgRating}</span>
                                    <div>
                                        <StarRating rating={Math.round(Number(avgRating))} size="sm" />
                                        <p className="text-xs text-gray-500 mt-0.5">{loading ? "Loading..." : `${displayedReviews.length} reviews`}</p>
                                    </div>
                                </div>
                                <div className="w-px h-10 bg-gray-200"></div>
                                <div className="text-left">
                                    <p className="text-sm font-semibold text-gray-700">Trusted by 50,000+</p>
                                    <p className="text-xs text-gray-500">tourists from around the world</p>
                                </div>
                            </div>
                        </div>
                    </Reveal>
                </div>

                {/* Reviews Grid */}
                {loading ? (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm animate-pulse">
                                <div className="flex items-start gap-4 mb-4">
                                    <div className="w-14 h-14 rounded-full bg-gray-200"></div>
                                    <div className="flex-1">
                                        <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
                                        <div className="h-3 bg-gray-200 rounded w-16"></div>
                                    </div>
                                </div>
                                <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                            </div>
                        ))}
                    </div>
                ) : displayedReviews.length === 0 ? (
                    <div className="text-center py-16 bg-gray-50 rounded-2xl mb-12">
                        <div className="text-6xl mb-4">⭐</div>
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">No Reviews Yet</h3>
                        <p className="text-gray-600">Be the first to share your experience!</p>
                    </div>
                ) : (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                        {displayedReviews.map((review, index) => (
                            <Reveal key={review.id} delay={0.5 + index * 0.1} y={15} width="100%">
                                <ReviewCard review={review} />
                            </Reveal>
                        ))}
                    </div>
                )}

                {/* Write Review CTA */}
                <Reveal delay={1} y={20} width="100%">
                    <div className="text-center">
                        {!showForm ? (
                            <button
                                onClick={() => setShowForm(true)}
                                className="inline-flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-xl shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 hover:scale-[1.02] transition-all duration-300"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                                Write a Review
                            </button>
                        ) : (
                            <div className="max-w-lg mx-auto animate-fade-in-up">
                                {submitted ? (
                                    /* Success State */
                                    <div className="bg-white rounded-2xl border border-gray-100 shadow-xl p-8 text-center">
                                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
                                            <span className="text-3xl">🎉</span>
                                        </div>
                                        <h3 className="text-xl font-bold text-gray-900 mb-2">Thank You!</h3>
                                        <p className="text-sm text-gray-600 mb-6">
                                            Your review has been submitted successfully.
                                            {formData.rating >= 4
                                                ? " It's now visible on our page!"
                                                : " We appreciate your feedback and will use it to improve our service."}
                                        </p>
                                        <button
                                            onClick={resetForm}
                                            className="px-6 py-2.5 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 transition-colors text-sm"
                                        >
                                            Close
                                        </button>
                                    </div>
                                ) : (
                                    /* Review Form */
                                    <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-100 shadow-xl p-6 text-left">
                                        <div className="flex items-center justify-between mb-6">
                                            <h3 className="text-lg font-bold text-gray-900">Write Your Review</h3>
                                            <button
                                                type="button"
                                                onClick={resetForm}
                                                className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-200 transition-colors"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                </svg>
                                            </button>
                                        </div>

                                        {/* Star Rating */}
                                        <div className="mb-5">
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Your Rating <span className="text-red-500">*</span>
                                            </label>
                                            <div className="flex items-center gap-3">
                                                <StarRating
                                                    rating={formData.rating}
                                                    interactive
                                                    onRate={(r) => handleChange("rating", r)}
                                                    size="lg"
                                                />
                                                {formData.rating > 0 && (
                                                    <span className="text-sm font-medium text-amber-600">
                                                        {formData.rating === 5
                                                            ? "Excellent!"
                                                            : formData.rating === 4
                                                                ? "Great!"
                                                                : formData.rating === 3
                                                                    ? "Good"
                                                                    : formData.rating === 2
                                                                        ? "Fair"
                                                                        : "Poor"}
                                                    </span>
                                                )}
                                            </div>
                                            {errors.rating && <p className="mt-1.5 text-xs text-red-500">{errors.rating}</p>}
                                        </div>

                                        {/* Name */}
                                        <div className="mb-4">
                                            <label htmlFor="review-name" className="block text-sm font-medium text-gray-700 mb-1.5">
                                                Name <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                id="review-name"
                                                type="text"
                                                value={formData.name}
                                                onChange={(e) => handleChange("name", e.target.value)}
                                                placeholder="e.g. John Smith"
                                                className={`w-full px-4 py-3 rounded-xl border-2 text-sm transition-colors focus:outline-none focus:ring-0 ${errors.name
                                                    ? "border-red-300 bg-red-50 focus:border-red-400"
                                                    : "border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white"
                                                    }`}
                                            />
                                            {errors.name && <p className="mt-1.5 text-xs text-red-500">{errors.name}</p>}
                                        </div>

                                        {/* Nationality */}
                                        <div className="mb-4">
                                            <label htmlFor="review-nationality" className="block text-sm font-medium text-gray-700 mb-1.5">
                                                Nationality <span className="text-red-500">*</span>
                                            </label>
                                            <div className="relative">
                                                <select
                                                    id="review-nationality"
                                                    value={formData.nationality}
                                                    onChange={(e) => handleChange("nationality", e.target.value)}
                                                    className={`w-full px-4 py-3 rounded-xl border-2 text-sm transition-colors focus:outline-none focus:ring-0 appearance-none ${errors.nationality
                                                        ? "border-red-300 bg-red-50 focus:border-red-400"
                                                        : "border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white"
                                                        } ${!formData.nationality ? "text-gray-400" : "text-gray-900"}`}
                                                >
                                                    <option value="" disabled>Select your nationality</option>
                                                    {nationalities.map((nat) => (
                                                        <option key={nat} value={nat}>
                                                            {countryFlags[nat] || "🌍"} {nat}
                                                        </option>
                                                    ))}
                                                </select>
                                                <svg className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                                </svg>
                                            </div>
                                            {errors.nationality && <p className="mt-1.5 text-xs text-red-500">{errors.nationality}</p>}
                                        </div>

                                        {/* Review Text */}
                                        <div className="mb-6">
                                            <label htmlFor="review-text" className="block text-sm font-medium text-gray-700 mb-1.5">
                                                Your Review <span className="text-red-500">*</span>
                                            </label>
                                            <textarea
                                                id="review-text"
                                                value={formData.text}
                                                onChange={(e) => handleChange("text", e.target.value)}
                                                placeholder="Tell us about your experience using BaliESIM..."
                                                rows={4}
                                                maxLength={500}
                                                className={`w-full px-4 py-3 rounded-xl border-2 text-sm transition-colors focus:outline-none focus:ring-0 resize-none ${errors.text
                                                    ? "border-red-300 bg-red-50 focus:border-red-400"
                                                    : "border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white"
                                                    }`}
                                            />
                                            <div className="flex items-center justify-between mt-1">
                                                {errors.text ? (
                                                    <p className="text-xs text-red-500">{errors.text}</p>
                                                ) : (
                                                    <span></span>
                                                )}
                                                <span className="text-xs text-gray-400">{formData.text.length}/500</span>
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
                                                    Submitting...
                                                </span>
                                            ) : (
                                                "Submit Review ⭐"
                                            )}
                                        </button>
                                    </form>
                                )}
                            </div>
                        )}
                    </div>
                </Reveal>
            </div>
        </section>
    );
}
