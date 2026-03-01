import Hero from "@/components/Hero";
import HowItWorks from "@/components/HowItWorks";
import ProductGrid from "@/components/ProductGrid";
import WhyBaliESIM from "@/components/WhyBaliESIM";
import Reviews from "@/components/Reviews";
import FAQ from "@/components/FAQ";
import Newsletter from "@/components/Newsletter";
import TrustBadges from "@/components/TrustBadges";

export default function Home() {
  return (
    <>
      <Hero />
      <HowItWorks />
      <ProductGrid />
      <TrustBadges />
      <WhyBaliESIM />
      <Reviews />
      <FAQ />
      <Newsletter />
    </>
  );
}
