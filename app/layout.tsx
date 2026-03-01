import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";

export const metadata: Metadata = {
  title: "BaliESIM — Best eSIM & SIM Card for Bali | Instant Activation",
  description:
    "Get the best eSIM or SIM card for Bali. Instant activation, 4G/5G speeds, money-back guarantee. Trusted by 50,000+ travelers. Buy online & connect before you land.",
  keywords: [
    "Bali eSIM",
    "Best eSIM Bali",
    "SIM card Bali",
    "Ngurah Rai Airport SIM",
    "Indonesia eSIM",
    "Bali internet",
    "Ubud digital nomad internet",
    "cheap SIM card Bali",
  ],
  openGraph: {
    title: "BaliESIM — Stay Connected in Bali 🌴",
    description:
      "Get your eSIM before you land. Activate instantly with a QR code scan. Trusted by 50,000+ travelers.",
    type: "website",
    locale: "en_US",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased m-0 p-0">
        <Navbar />
        <main>{children}</main>
        <Footer />
        <FloatingWhatsApp />
      </body>
    </html>
  );
}
