"use client";

import { useState } from "react";
import { Product, products } from "@/data/products";
import ProductCard from "./ProductCard";
import FilterTabs, { FilterType } from "./FilterTabs";
import OrderForm, { OrderPaymentData } from "./OrderForm";
import KYCForm from "./KYCForm";
import { motion, AnimatePresence } from "framer-motion";
import { Reveal } from "./Reveal";

export default function ProductGrid() {
    const [activeFilter, setActiveFilter] = useState<FilterType>("ALL");
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [showKYC, setShowKYC] = useState(false);
    const [orderData, setOrderData] = useState<OrderPaymentData | null>(null);

    const filteredProducts =
        activeFilter === "ALL"
            ? products
            : products.filter((p) => p.type === activeFilter);

    const handleBuy = (product: Product) => {
        setSelectedProduct(product);
        setShowKYC(false);
    };

    const handleCloseAll = () => {
        setSelectedProduct(null);
        setShowKYC(false);
        setOrderData(null);
    };

    const handleChangePackage = () => {
        setSelectedProduct(null);
        setShowKYC(false);
        setOrderData(null);
        document.getElementById("plans")?.scrollIntoView({ behavior: "smooth" });
    };

    const handlePaymentSuccess = (data: OrderPaymentData) => {
        setOrderData(data);
        setShowKYC(true);
    };

    const handleKYCComplete = () => {
        handleCloseAll();
    };

    return (
        <section id="plans" className="py-20 md:py-28 bg-gradient-to-b from-gray-50 to-white relative overflow-hidden w-full">
            {/* Background decoration */}
            <div className="absolute top-40 right-0 w-96 h-96 bg-orange-100/30 rounded-full blur-3xl"></div>
            <div className="absolute bottom-20 left-0 w-72 h-72 bg-amber-100/30 rounded-full blur-3xl"></div>

            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Section Header */}
                <div className="flex flex-col items-center mb-12">
                    <Reveal delay={0.1} width="100%">
                        <div className="flex justify-center">
                            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-100 text-orange-700 text-sm font-medium mb-4">
                                💎 Best Plans for Bali
                            </div>
                        </div>
                    </Reveal>
                    <Reveal delay={0.2} width="100%">
                        <div className="flex justify-center">
                            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 text-center">
                                Choose Your{" "}
                                <span className="bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent">
                                    Perfect Plan
                                </span>
                            </h2>
                        </div>
                    </Reveal>
                    <Reveal delay={0.3} width="100%">
                        <div className="flex justify-center">
                            <p className="text-lg text-gray-600 max-w-2xl mb-8 text-center">
                                From quick trips to extended stays — we have the right data plan for
                                every type of Bali adventure.
                            </p>
                        </div>
                    </Reveal>

                    {/* Filter Tabs */}
                    <Reveal delay={0.4} width="100%">
                        <div className="flex justify-center">
                            <FilterTabs
                                activeFilter={activeFilter}
                                onFilterChange={setActiveFilter}
                            />
                        </div>
                    </Reveal>
                </div>

                {/* Product Grid */}
                <motion.div
                    layout
                    className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full"
                >
                    <AnimatePresence mode="popLayout">
                        {filteredProducts.map((product) => (
                            <motion.div
                                layout
                                key={product.id}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ duration: 0.3 }}
                                className="h-full"
                            >
                                <ProductCard product={product} onBuy={handleBuy} />
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </motion.div>

                {/* Bottom note */}
                <div className="flex justify-center mt-12">
                    <p className="text-sm text-gray-500 text-center max-w-2xl">
                        All plans include{" "}
                        <span className="font-medium text-gray-700">
                            free customer support
                        </span>{" "}
                        and{" "}
                        <span className="font-medium text-gray-700">
                            money-back guarantee
                        </span>
                    </p>
                </div>
            </div>

            {/* Order Form Modal */}
            {selectedProduct && !showKYC && (
                <OrderForm
                    selectedProduct={selectedProduct}
                    onClose={handleCloseAll}
                    onChangePackage={handleChangePackage}
                    onPaymentSuccess={handlePaymentSuccess}
                />
            )}

            {/* KYC Form Modal (after payment) */}
            {selectedProduct && showKYC && orderData && (
                <KYCForm
                    product={selectedProduct}
                    customerName={orderData.name}
                    customerEmail={orderData.email}
                    orderData={orderData}
                    onComplete={handleKYCComplete}
                    onClose={handleCloseAll}
                />
            )}
        </section>
    );
}
