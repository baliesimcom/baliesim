import type { Metadata } from "next";
import PageLayout from "@/components/PageLayout";

export const metadata: Metadata = {
    title: "Terms & Conditions — BadekShop",
    description:
        "Read BadekShop's Terms & Conditions. Understand our policies regarding purchases, refunds, usage, and service limitations.",
};

export default function TermsPage() {
    return (
        <PageLayout
            title="Terms & Conditions"
            subtitle="Last updated: February 1, 2026"
        >
            <section className="mb-10">
                <h2 className="text-xl font-bold text-gray-900 mb-3">1. General Terms</h2>
                <p className="text-gray-600 leading-relaxed mb-3">
                    By accessing and using the BadekShop website and services, you agree to comply with and
                    be bound by these Terms and Conditions. If you do not agree, please do not use our services.
                </p>
                <p className="text-gray-600 leading-relaxed">
                    BadekShop reserves the right to update these terms at any time without prior notice.
                    It is your responsibility to review these terms periodically for changes.
                </p>
            </section>

            <section className="mb-10">
                <h2 className="text-xl font-bold text-gray-900 mb-3">2. Services</h2>
                <p className="text-gray-600 leading-relaxed mb-3">
                    BadekShop provides eSIM and physical SIM card services for travelers visiting Indonesia,
                    with a focus on Bali. Our services include:
                </p>
                <ul className="list-disc pl-6 text-gray-600 space-y-2">
                    <li>Digital eSIM plans with instant QR code activation</li>
                    <li>Physical SIM cards available for pickup at Ngurah Rai International Airport</li>
                    <li>Data-only and data+voice packages</li>
                    <li>Customer support via WhatsApp and email</li>
                </ul>
            </section>

            <section className="mb-10">
                <h2 className="text-xl font-bold text-gray-900 mb-3">3. Purchases & Payments</h2>
                <p className="text-gray-600 leading-relaxed mb-3">
                    All prices displayed on our website are in Indonesian Rupiah (IDR) and include
                    applicable taxes. Payment is processed through secure third-party payment providers.
                </p>
                <ul className="list-disc pl-6 text-gray-600 space-y-2">
                    <li>Payments are non-refundable after eSIM activation, except under our Money-Back Guarantee</li>
                    <li>You must provide accurate personal information during purchase</li>
                    <li>BadekShop is not responsible for delays caused by incorrect information</li>
                    <li>Promotional codes and discounts are subject to availability and terms of each offer</li>
                </ul>
            </section>

            <section className="mb-10">
                <h2 className="text-xl font-bold text-gray-900 mb-3">4. eSIM Activation & Usage</h2>
                <p className="text-gray-600 leading-relaxed mb-3">
                    Upon successful payment, you will receive a QR code to activate your eSIM. Please ensure
                    your device is eSIM-compatible before purchase.
                </p>
                <ul className="list-disc pl-6 text-gray-600 space-y-2">
                    <li>Each eSIM can only be activated and used on one device</li>
                    <li>Data plans are valid for the specified duration from the activation date</li>
                    <li>Unused data does not roll over and cannot be transferred</li>
                    <li>Network speeds may vary depending on location and network congestion</li>
                </ul>
            </section>

            <section className="mb-10">
                <h2 className="text-xl font-bold text-gray-900 mb-3">5. KYC Verification</h2>
                <p className="text-gray-600 leading-relaxed mb-3">
                    In compliance with Indonesian Government Regulation (Permenkominfo No. 14/2017),
                    all SIM card users are required to complete Know Your Customer (KYC) verification.
                </p>
                <ul className="list-disc pl-6 text-gray-600 space-y-2">
                    <li>You are required to submit a valid passport photo and IMEI number</li>
                    <li>KYC information is used solely for regulatory compliance</li>
                    <li>Failure to complete KYC may delay SIM activation</li>
                </ul>
            </section>

            <section className="mb-10">
                <h2 className="text-xl font-bold text-gray-900 mb-3">6. Refunds & Money-Back Guarantee</h2>
                <p className="text-gray-600 leading-relaxed mb-3">
                    BadekShop offers a money-back guarantee under the following conditions:
                </p>
                <ul className="list-disc pl-6 text-gray-600 space-y-2">
                    <li>Refund requests must be submitted within 24 hours of purchase</li>
                    <li>The eSIM must not have been activated or used</li>
                    <li>Physical SIM cards must be returned in their original packaging</li>
                    <li>Refunds are processed within 5-10 business days to the original payment method</li>
                </ul>
            </section>

            <section className="mb-10">
                <h2 className="text-xl font-bold text-gray-900 mb-3">7. Limitation of Liability</h2>
                <p className="text-gray-600 leading-relaxed mb-3">
                    BadekShop shall not be held liable for:
                </p>
                <ul className="list-disc pl-6 text-gray-600 space-y-2">
                    <li>Network outages or disruptions caused by telecommunications providers</li>
                    <li>Damage or loss arising from the use or inability to use our services</li>
                    <li>Issues caused by device incompatibility</li>
                    <li>Loss of data or business interruption</li>
                </ul>
            </section>

            <section className="mb-10">
                <h2 className="text-xl font-bold text-gray-900 mb-3">8. Governing Law</h2>
                <p className="text-gray-600 leading-relaxed">
                    These Terms and Conditions are governed by the laws of the Republic of Indonesia.
                    Any disputes will be subject to the exclusive jurisdiction of the courts in Bali, Indonesia.
                </p>
            </section>

            <section>
                <h2 className="text-xl font-bold text-gray-900 mb-3">9. Contact</h2>
                <p className="text-gray-600 leading-relaxed">
                    For questions about these terms, please contact us at{" "}
                    <a href="mailto:legal@baliesim.com" className="text-orange-600 hover:underline">
                        legal@baliesim.com
                    </a>{" "}
                    or visit our <a href="/contact" className="text-orange-600 hover:underline">Contact page</a>.
                </p>
            </section>
        </PageLayout>
    );
}
