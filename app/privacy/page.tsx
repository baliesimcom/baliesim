import type { Metadata } from "next";
import PageLayout from "@/components/PageLayout";

export const metadata: Metadata = {
    title: "Privacy Policy — BadekShop",
    description:
        "BadekShop's Privacy Policy. How we collect, use, store, and protect your personal information and data.",
};

export default function PrivacyPage() {
    return (
        <PageLayout
            title="Privacy Policy"
            subtitle="Last updated: February 1, 2026"
        >
            <section className="mb-10">
                <h2 className="text-xl font-bold text-gray-900 mb-3">1. Introduction</h2>
                <p className="text-gray-600 leading-relaxed mb-3">
                    BadekShop (&ldquo;we,&rdquo; &ldquo;our,&rdquo; or &ldquo;us&rdquo;) is committed
                    to protecting your privacy. This Privacy Policy explains how we collect, use, disclose,
                    and safeguard your information when you use our website and services.
                </p>
                <p className="text-gray-600 leading-relaxed">
                    By using our services, you consent to the data practices described in this policy.
                </p>
            </section>

            <section className="mb-10">
                <h2 className="text-xl font-bold text-gray-900 mb-3">2. Information We Collect</h2>
                <p className="text-gray-600 leading-relaxed mb-3">
                    We collect information that you provide directly to us, as well as information that is
                    automatically collected when you use our services.
                </p>

                <h3 className="text-lg font-semibold text-gray-800 mt-6 mb-2">
                    2.1 Personal Information
                </h3>
                <ul className="list-disc pl-6 text-gray-600 space-y-2">
                    <li><strong>Name</strong> — to process your order and personalize your experience</li>
                    <li><strong>Email address</strong> — for order confirmation, delivery, and support</li>
                    <li><strong>Nationality</strong> — to comply with Indonesian telecom regulations</li>
                    <li><strong>WhatsApp number</strong> — for real-time activation support (optional)</li>
                    <li><strong>Travel details</strong> — arrival date and flight number for physical SIM pickup</li>
                </ul>

                <h3 className="text-lg font-semibold text-gray-800 mt-6 mb-2">
                    2.2 KYC Information
                </h3>
                <ul className="list-disc pl-6 text-gray-600 space-y-2">
                    <li><strong>Passport photo</strong> — required by Indonesian government regulation (Permenkominfo No. 14/2017)</li>
                    <li><strong>IMEI number</strong> — for device registration with Indonesian authorities</li>
                </ul>

                <h3 className="text-lg font-semibold text-gray-800 mt-6 mb-2">
                    2.3 Automatically Collected Information
                </h3>
                <ul className="list-disc pl-6 text-gray-600 space-y-2">
                    <li>Device information (browser type, operating system)</li>
                    <li>IP address and approximate location</li>
                    <li>Pages visited and interaction data</li>
                    <li>Cookies and similar tracking technologies</li>
                </ul>
            </section>

            <section className="mb-10">
                <h2 className="text-xl font-bold text-gray-900 mb-3">3. How We Use Your Information</h2>
                <ul className="list-disc pl-6 text-gray-600 space-y-2">
                    <li>Process and fulfill your eSIM/SIM card orders</li>
                    <li>Verify your identity for regulatory compliance (KYC)</li>
                    <li>Provide customer support and resolve issues</li>
                    <li>Send order confirmations and service notifications</li>
                    <li>Improve our products and services</li>
                    <li>Detect and prevent fraud</li>
                    <li>Comply with legal obligations</li>
                </ul>
            </section>

            <section className="mb-10">
                <h2 className="text-xl font-bold text-gray-900 mb-3">4. Data Sharing</h2>
                <p className="text-gray-600 leading-relaxed mb-3">
                    We do <strong>not</strong> sell your personal information. We may share your data with:
                </p>
                <ul className="list-disc pl-6 text-gray-600 space-y-2">
                    <li><strong>Telecom partners</strong> (Telkomsel, XL Axiata) — for SIM activation and service delivery</li>
                    <li><strong>Payment processors</strong> — to securely process your transactions</li>
                    <li><strong>Indonesian government authorities</strong> — KYC data as required by law</li>
                    <li><strong>Service providers</strong> — hosting, analytics, and support tools (under strict data protection agreements)</li>
                </ul>
            </section>

            <section className="mb-10">
                <h2 className="text-xl font-bold text-gray-900 mb-3">5. Data Security</h2>
                <p className="text-gray-600 leading-relaxed mb-3">
                    We implement industry-standard security measures to protect your data:
                </p>
                <ul className="list-disc pl-6 text-gray-600 space-y-2">
                    <li>SSL/TLS encryption for all data transmissions</li>
                    <li>Encrypted storage for sensitive information (passport photos, payment data)</li>
                    <li>Access controls and authentication for internal systems</li>
                    <li>Regular security audits and monitoring</li>
                </ul>
            </section>

            <section className="mb-10">
                <h2 className="text-xl font-bold text-gray-900 mb-3">6. Data Retention</h2>
                <p className="text-gray-600 leading-relaxed">
                    We retain your personal information only for as long as necessary to fulfill the purposes
                    outlined in this policy. Order data is retained for up to 2 years. KYC documentation is
                    retained as required by Indonesian law. You may request deletion of your data at any time
                    by contacting us.
                </p>
            </section>

            <section className="mb-10">
                <h2 className="text-xl font-bold text-gray-900 mb-3">7. Cookies</h2>
                <p className="text-gray-600 leading-relaxed mb-3">
                    We use cookies and similar technologies to enhance your experience. Types of cookies we use:
                </p>
                <ul className="list-disc pl-6 text-gray-600 space-y-2">
                    <li><strong>Essential cookies</strong> — required for the website to function properly</li>
                    <li><strong>Analytics cookies</strong> — to understand how visitors use our site</li>
                    <li><strong>Marketing cookies</strong> — to deliver relevant advertisements (with consent)</li>
                </ul>
                <p className="text-gray-600 leading-relaxed mt-3">
                    You can manage cookie preferences through your browser settings.
                </p>
            </section>

            <section className="mb-10">
                <h2 className="text-xl font-bold text-gray-900 mb-3">8. Your Rights</h2>
                <p className="text-gray-600 leading-relaxed mb-3">
                    Depending on your location, you may have the following rights:
                </p>
                <ul className="list-disc pl-6 text-gray-600 space-y-2">
                    <li>Access your personal data</li>
                    <li>Correct inaccurate or incomplete data</li>
                    <li>Request deletion of your data</li>
                    <li>Object to or restrict processing of your data</li>
                    <li>Data portability</li>
                    <li>Withdraw consent at any time</li>
                </ul>
                <p className="text-gray-600 leading-relaxed mt-3">
                    To exercise these rights, please contact us at{" "}
                    <a href="mailto:privacy@baliesim.com" className="text-orange-600 hover:underline">
                        privacy@baliesim.com
                    </a>.
                </p>
            </section>

            <section>
                <h2 className="text-xl font-bold text-gray-900 mb-3">9. Contact Us</h2>
                <p className="text-gray-600 leading-relaxed">
                    If you have any questions about this Privacy Policy, please contact our Data Protection
                    Officer at{" "}
                    <a href="mailto:privacy@baliesim.com" className="text-orange-600 hover:underline">
                        privacy@baliesim.com
                    </a>{" "}
                    or visit our <a href="/contact" className="text-orange-600 hover:underline">Contact page</a>.
                </p>
            </section>
        </PageLayout>
    );
}
