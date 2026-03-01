"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import { validatePromoCode, getPromoCodeDetails } from "./promoCodes";

// ═══════════════════════════════════════════════════════════
// 🔧 PROMO CONFIG — Edit this to activate/deactivate promos
// ═══════════════════════════════════════════════════════════
const PROMO_CONFIG = {
  // Set to true to activate promo, false to deactivate
  active: false,

  // Promo details
  code: "BADEK2026",
  label: "Flash Sale Limited Time!!",
  description: "Get amazing discounts on all our eSIM & SIM plans! Limited Time!",
  discountPercent: 5,

  // Countdown end date (YYYY-MM-DD HH:mm:ss in local time)
  // Set this to your desired end date
  endDate: "2026-03-01T23:59:59",
};
// ═══════════════════════════════════════════════════════════

export interface PromoData {
  active: boolean;
  code: string;
  label: string;
  description: string;
  discountPercent: number;
  endDate?: string;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

interface PromoContextType {
  promo: PromoData | null;
  timeLeft: TimeLeft;
  isBannerVisible: boolean;
  dismissBanner: () => void;
  getDiscountedPrice: (originalPrice: number) => number;
  setUserPromoCode: (code: string | null) => void;
}

const PromoContext = createContext<PromoContextType>({
  promo: null,
  timeLeft: { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true },
  isBannerVisible: false,
  dismissBanner: () => {},
  getDiscountedPrice: (p) => p,
  setUserPromoCode: () => {},
});

export const usePromo = () => useContext(PromoContext);

function calculateTimeLeft(endDate: string): TimeLeft {
  const end = new Date(endDate).getTime();
  const now = Date.now();
  const diff = end - now;

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    expired: false,
  };
}

export function PromoProvider({ children }: { children: React.ReactNode }) {
  const [isBannerVisible, setIsBannerVisible] = useState(false);
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    expired: true,
  });
  const [userPromoCode, setUserPromoCodeState] = useState<string | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const hasInitialized = useRef(false);

  // Check localStorage on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (hasInitialized.current) return;
    hasInitialized.current = true;

    // Check if banner was previously dismissed
    const dismissedInfo = localStorage.getItem("promoBannerDismissed");
    if (dismissedInfo) {
      try {
        const data = JSON.parse(dismissedInfo);
        const dismissedDate = new Date(data.date);
        const now = new Date();
        const daysSinceDismissed = Math.floor((now.getTime() - dismissedDate.getTime()) / (1000 * 60 * 60 * 24));

        // Show banner again after 7 days
        if (daysSinceDismissed >= 7) {
          localStorage.removeItem("promoBannerDismissed");
          setIsBannerVisible(true);
        } else {
          setIsBannerVisible(false);
        }
      } catch (e) {
        // Invalid format, clear and show banner
        localStorage.removeItem("promoBannerDismissed");
        setIsBannerVisible(true);
      }
    } else {
      setIsBannerVisible(true);
    }

    // Check for user's promo code from localStorage
    const storedCode = localStorage.getItem("promoCode");
    if (storedCode) {
      const validation = validatePromoCode(storedCode);
      if (validation.success) {
        setTimeout(() => setUserPromoCodeState(storedCode), 0);
      } else {
        localStorage.removeItem("promoCode");
      }
    }
  }, []);

  // Determine which promo to use (global PROMO_CONFIG is used for banner)
  const promo = PROMO_CONFIG.active ? PROMO_CONFIG : null;

  // Calculate time on mount and every second
  useEffect(() => {
    if (!promo) return;

    const updateTimer = () => {
      const tl = calculateTimeLeft(promo.endDate || "");
      setTimeLeft(tl);
      if (tl.expired) {
        setIsBannerVisible(false);
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
      }
    };

    // Initial update
    updateTimer();

    // Set up interval
    timerRef.current = setInterval(updateTimer, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [promo]);

  const dismissBanner = useCallback(() => {
    try {
      const dismissedData = {
        date: new Date().toISOString(),
        code: PROMO_CONFIG.code
      };
      localStorage.setItem("promoBannerDismissed", JSON.stringify(dismissedData));
    } catch (e) {
      console.error("Failed to save banner dismissal:", e);
    }
    setIsBannerVisible(false);
  }, []);

  const setUserPromoCode = useCallback((code: string | null) => {
    if (code) {
      const validation = validatePromoCode(code);
      if (validation.success) {
        setUserPromoCodeState(code);
        localStorage.setItem("promoCode", code);
      } else {
        setUserPromoCodeState(null);
        localStorage.removeItem("promoCode");
      }
    } else {
      setUserPromoCodeState(null);
      localStorage.removeItem("promoCode");
    }
  }, []);

  const getDiscountedPrice = useCallback(
    (originalPrice: number) => {
      if (!promo && !userPromoCode) return originalPrice;

      // Check if user promo code is valid
      let discountPercent = 0;

      if (userPromoCode) {
        const promoDetails = getPromoCodeDetails(userPromoCode);
        if (promoDetails) {
          discountPercent = promoDetails.discount;
        }
      }

      // Use global promo discount if no user code or user code invalid
      if (discountPercent === 0 && promo && !timeLeft.expired) {
        discountPercent = promo.discountPercent;
      }

      if (discountPercent === 0) return originalPrice;

      return Math.round(originalPrice * (1 - discountPercent / 100));
    },
    [promo, timeLeft.expired, userPromoCode],
  );

  return (
    <PromoContext.Provider
      value={{
        promo,
        timeLeft,
        isBannerVisible,
        dismissBanner,
        getDiscountedPrice,
        setUserPromoCode,
      }}
    >
      {children}
    </PromoContext.Provider>
  );
}
