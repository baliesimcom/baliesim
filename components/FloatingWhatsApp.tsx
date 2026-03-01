"use client";

import { motion } from "framer-motion";
import { usePathname } from "next/navigation";

export default function FloatingWhatsApp() {
    const pathname = usePathname();
    const phoneNumber = "6281933302000"; // Replace with actual WhatsApp number

    // Don't show on admin and tracking pages
    if (pathname?.startsWith("/admin") || pathname?.startsWith("/track")) {
        return null;
    }

    const handleClick = () => {
        const message = encodeURIComponent("Halo BaliESIM, saya mau tanya tentang paket eSIM...");
        window.open(`https://wa.me/${phoneNumber}?text=${message}`, "_blank");
    };

    return (
        <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleClick}
            className="fixed bottom-6 right-6 z-50 cursor-pointer group"
        >
            {/* Glow effect */}
            <div className="absolute inset-0 bg-green-500 rounded-full blur-xl opacity-40 group-hover:opacity-60 transition-opacity"></div>

            {/* Main button */}
            <div className="relative flex items-center justify-center w-14 h-14 md:w-16 md:h-16 bg-green-500 rounded-full shadow-2xl shadow-green-500/30 group-hover:shadow-green-500/50 transition-shadow">
                {/* WhatsApp icon */}
                <svg
                    className="w-7 h-7 md:w-8 md:h-8 text-white"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.403.765-.604.825-.26.06-.275-.02-.424.096-.684.298-.344.506-.867.818-1.282 1.545-.285.467-.425.632-.592.732-.197.166-.425-.285-.707-.353-.525-.06-1.046-.06-1.046l-1.728-.023c-.287 0-.576.12-.774.283-.545.506-1.444 1.534-1.988 2.12-.427.466-.796.702-1.104.808-.267.095-.516.14-.736.138-.285-.004-.582-.004-.883-.002-.436.004-1.248.002-1.289.002-.348-.001-.67-.158-.91-.483-.198-.347-.239-.982-.239-.982l-1.727-.004c-.437 0-.776.163-1.013.49-.237.326-.394.854-.716 1.516-.482.98-1.48 2.878-1.913 3.377-.284.32-.708.495-1.272.739-.605.26-1.223.467-1.853.595-.66.131-1.346.212-2.056.262-.766.048-1.517.12-2.25.209-.778.088-1.55.227-2.316.417-.792.198-1.586.456-2.377.776-.815.333-1.63.728-2.446 1.186-.838.47-1.68 1.002-2.52 1.603-.868.617-1.743 1.294-2.629 2.063-.911.788-1.841 1.657-2.795 2.607-.98.978-1.993 2.04-3.018 3.187-1.046 1.17-2.115 2.371-3.215 3.605-1.117 1.254-2.267 2.542-3.456 3.864-1.206 1.342-2.45 2.718-3.742 4.127-1.311 1.431-2.672 2.895-4.088 4.389-1.433 1.525-2.918 3.087-4.458 4.684-1.548 1.618-3.147 3.287-4.804 4.997-1.664 1.732-3.386 3.514-5.175 5.34-1.793 1.84-3.645 3.73-5.562 5.663-1.928 1.951-3.923 3.938-5.989 5.954-2.07 2.018-4.193 4.079-6.385 6.117-2.205 2.044-4.469 4.117-6.795 6.134-2.332 2.018-4.714 4.034-7.155 6.002-2.44 1.969-4.916 3.926-7.447 5.85-2.532 1.923-5.096 3.856-7.701 5.75-2.604 1.894-5.237 3.792-7.913 5.652-2.677 1.86-5.36 3.736-8.089 5.558-2.733 1.826-5.458 3.666-8.233 5.463-2.786 1.791-5.57 3.617-8.403 5.368-2.84 1.757-5.683 3.54-8.573 5.272-2.896 1.719-5.796 3.457-8.742 5.176-2.949 1.682-5.91 3.373-8.911 5.08-3 1.644-6.025 3.3-9.079 4.905-3.051 1.607-6.14 3.232-9.248 4.729-3.102 1.57-6.253 3.162-9.586 4.554-3.152 1.533-6.367 3.084-9.925 4.376-3.202 1.495-6.481 3.016-9.865 4.198-3.252 1.457-6.596 2.95-10.204 4.02-3.301 1.42-6.711 2.877-10.543 3.842-3.35 1.382-6.826 2.8-11.382 3.663-3.399 1.345-6.942 2.723-11.621 3.484-3.447 1.308-7.058 2.646-11.86 3.304-3.495 1.271-7.174 2.571-12.099 3.124-3.542 1.235-7.29 2.496-12.338 2.945-3.589 1.198-7.406 2.421-12.576 2.767-3.637 1.16-7.522 2.347-12.814 2.588-3.684 1.122-7.637 2.273-13.052 2.409-3.732 1.084-7.754 2.199-13.29 2.229z" />
                </svg>
            </div>

            {/* Tooltip */}
            <div className="absolute right-full mr-3 top-1/2 -translate-y-1/2 whitespace-nowrap">
                <div className="bg-gray-900 text-white text-sm px-3 py-2 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
                    Chat with us!
                </div>
            </div>
        </motion.div>
    );
}
