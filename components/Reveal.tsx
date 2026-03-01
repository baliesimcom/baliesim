"use client";

import React, { useEffect, useRef } from "react";
import { motion, useInView, useAnimation } from "framer-motion";

interface RevealProps {
    children: React.ReactNode;
    width?: "fit-content" | "100%";
    delay?: number;
    y?: number;
    x?: number;
    className?: string;
}

export const Reveal = ({ children, width = "fit-content", delay = 0.25, y = 75, x = 0, className = "" }: RevealProps) => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true });

    const mainControls = useAnimation();

    useEffect(() => {
        if (isInView) {
            mainControls.start("visible");
        }
    }, [isInView, mainControls]);

    return (
        <div
            ref={ref}
            style={{ position: "relative", width, overflow: "visible" }}
            className={className}
        >
            <motion.div
                variants={{
                    hidden: { opacity: 0, y, x },
                    visible: { opacity: 1, y: 0, x: 0 },
                }}
                initial="hidden"
                animate={mainControls}
                transition={{ duration: 0.5, delay, ease: "easeOut" }}
                style={{ width: width === "100%" ? "100%" : "auto" }}
            >
                {children}
            </motion.div>
        </div>
    );
};
