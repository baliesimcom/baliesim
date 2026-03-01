import Link from "next/link";

interface PageLayoutProps {
    title: string;
    subtitle?: string;
    children: React.ReactNode;
}

export default function PageLayout({ title, subtitle, children }: PageLayoutProps) {
    return (
        <div className="min-h-screen bg-white">
            {/* Hero Header */}
            <div className="bg-gradient-to-br from-orange-50 via-amber-50 to-white pt-32 pb-16 md:pt-36 md:pb-20">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-sm text-orange-600 hover:text-orange-700 font-medium mb-6 transition-colors"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        Back to Home
                    </Link>
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
                        {title}
                    </h1>
                    {subtitle && (
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto">{subtitle}</p>
                    )}
                </div>
            </div>

            {/* Content */}
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
                <div className="prose prose-gray max-w-none prose-headings:text-gray-900 prose-headings:font-bold prose-p:text-gray-600 prose-p:leading-relaxed prose-li:text-gray-600 prose-a:text-orange-600 prose-a:no-underline hover:prose-a:underline prose-strong:text-gray-900">
                    {children}
                </div>
            </div>
        </div>
    );
}
