export type ProductType = "ESIM" | "PHYSICAL";

export interface Product {
  id: string;
  name: string;
  type: ProductType;
  dataAmount: number; // in GB
  duration: number; // in days
  price: number; // in IDR
  badge?: string;
  emoji: string;
  network: string;
  speed: string;
  description: string;
}

export function formatIDR(price: number): string {
  return `Rp ${price.toLocaleString("id-ID")}`;
}
export const products: Product[] = [
  // {
  //   id: "tourist-starter",
  //   name: "Tourist Starter",
  //   type: "ESIM",
  //   dataAmount: 5,
  //   duration: 7,
  //   price: 79000,
  //   emoji: "🌐",
  //   network: "Telkomsel",
  //   speed: "4G/LTE",
  //   description:
  //     "Perfect for a short Bali getaway. Stay connected for maps, messaging & social media.",
  // },
  // {
  //   id: "bali-explorer",
  //   name: "Bali Explorer",
  //   type: "ESIM",
  //   dataAmount: 10,
  //   duration: 15,
  //   price: 139000,
  //   badge: "Best Seller",
  //   emoji: "🏄",
  //   network: "Telkomsel",
  //   speed: "4G/LTE",
  //   description:
  //     "Our most popular plan. Ideal for 2-week holidays with plenty of data for streaming.",
  // },
  // {
  //   id: "nomad-pro",
  //   name: "Nomad Pro",
  //   type: "ESIM",
  //   dataAmount: 25,
  //   duration: 30,
  //   price: 309000,
  //   badge: "For Nomads",
  //   emoji: "💻",
  //   network: "Telkomsel",
  //   speed: "4G/LTE",
  //   description:
  //     "Built for digital nomads. Work from any cafe in Ubud or Canggu with reliable data.",
  // },
  // {
  //   id: "surfer-pack",
  //   name: "Surfer Pack",
  //   type: "ESIM",
  //   dataAmount: 18,
  //   duration: 30,
  //   price: 229000,
  //   badge: "Popular",
  //   emoji: "🏖️",
  //   network: "XL Axiata",
  //   speed: "4G/LTE",
  //   description:
  //     "Great balance of data and value. Stream surf cams, share photos & stay connected.",
  // },
  // {
  //   id: "airport-express",
  //   name: "Airport Express",
  //   type: "PHYSICAL",
  //   dataAmount: 3,
  //   duration: 5,
  //   price: 109000,
  //   badge: "Quick Start",
  //   emoji: "✈️",
  //   network: "Telkomsel",
  //   speed: "4G/LTE",
  //   description:
  //     "Pick up at Ngurah Rai Airport on arrival. Get connected the moment you land.",
  // },
  // {
  //   id: "island-hopper",
  //   name: "Island Hopper",
  //   type: "PHYSICAL",
  //   dataAmount: 8,
  //   duration: 14,
  //   price: 199000,
  //   emoji: "🏝️",
  //   network: "XL Axiata",
  //   speed: "4G/LTE",
  //   description:
  //     "Exploring Nusa Penida, Gili Islands & beyond? This plan covers you across Indonesia.",
  // },
  // {
  //   id: "family-bundle",
  //   name: "Family Bundle",
  //   type: "PHYSICAL",
  //   dataAmount: 15,
  //   duration: 30,
  //   price: 349000,
  //   badge: "Best Value",
  //   emoji: "👨‍👩‍👧‍👦",
  //   network: "Telkomsel",
  //   speed: "4G/LTE",
  //   description:
  //     "Shareable data for the whole family. One purchase, everyone stays connected.",
  // },
  // {
  //   id: "ultra-unlimited",
  //   name: "Ultra Unlimited",
  //   type: "ESIM",
  //   dataAmount: 50,
  //   duration: 30,
  //   price: 539000,
  //   badge: "Premium",
  //   emoji: "⚡",
  //   network: "Telkomsel",
  //   speed: "5G/4G",
  //   description:
  //     "Maximum speed & data for power users. Video calls, 4K streaming, no limits.",
  // },
  {
    id: "esim-3gb",
    name: "eSIM 3GB", // Nama produk
    type: "ESIM", // "ESIM" atau "PHYSICAL"
    dataAmount: 3, // Data dalam GB
    duration: 30, // Durasi dalam hari
    price: 150000, // Harga dalam IDR
    badge: "Best Seller", // Label (opsional)
    emoji: "🌐", // Emoji
    network: "Telkomsel/XL/INDOSAT", // Provider
    speed: "4G/LTE/5G", // Kecepatan
    description:
      "Airport Pickup & Free Activation at Ngurah Rai Airport, Instant Activation - Ready to Use Upon Arrival, Money-Back Guarantee if SIM Card or eSIM is Defective, Universal Compatibility : Fits all SIM sizes & unlocked device,", // Deskripsi produk
  },
  {
    id: "esim-9gb",
    name: "eSIM 9GB", // Nama produk
    type: "ESIM", // "ESIM" atau "PHYSICAL"
    dataAmount: 9, // Data dalam GB
    duration: 30, // Durasi dalam hari
    price: 250000, // Harga dalam IDR
    badge: "", // Label (opsional)
    emoji: "🌐", // Emoji
    network: "Telkomsel/XL/INDOSAT", // Provider
    speed: "4G/LTE/5G", // Kecepatan
    description:
      "Airport Pickup & Free Activation at Ngurah Rai Airport, Instant Activation - Ready to Use Upon Arrival, Money-Back Guarantee if SIM Card or eSIM is Defective, Universal Compatibility : Fits all SIM sizes & unlocked device,", // Deskripsi produk
  },
  {
    id: "esim-13gb",
    name: "eSIM 13GB", // Nama produk
    type: "ESIM", // "ESIM" atau "PHYSICAL"
    dataAmount: 13, // Data dalam GB
    duration: 30, // Durasi dalam hari
    price: 350000, // Harga dalam IDR
    badge: "", // Label (opsional)
    emoji: "🌐", // Emoji
    network: "Telkomsel/XL/INDOSAT", // Provider
    speed: "4G/LTE/5G", // Kecepatan
    description:
      "Airport Pickup & Free Activation at Ngurah Rai Airport, Instant Activation - Ready to Use Upon Arrival, Money-Back Guarantee if SIM Card or eSIM is Defective, Universal Compatibility : Fits all SIM sizes & unlocked device,", // Deskripsi produk
  },
  {
    id: "sim-3gb",
    name: "SIM CARD 3GB", // Nama produk
    type: "PHYSICAL", // "ESIM" atau "PHYSICAL"
    dataAmount: 3, // Data dalam GB
    duration: 30, // Durasi dalam hari
    price: 100000, // Harga dalam IDR
    badge: "Best Value", // Label (opsional)
    emoji: "🌐", // Emoji
    network: "Telkomsel/XL/INDOSAT", // Provider
    speed: "4G/LTE/5G", // Kecepatan
    description:
      "Airport Pickup & Free Activation at Ngurah Rai Airport, Instant Activation - Ready to Use Upon Arrival, Money-Back Guarantee if SIM Card or eSIM is Defective, Universal Compatibility : Fits all SIM sizes & unlocked device,", // Deskripsi produk
  },
  {
    id: "sim-13gb",
    name: "SIM CARD 13GB", // Nama produk
    type: "PHYSICAL", // "ESIM" atau "PHYSICAL"
    dataAmount: 13, // Data dalam GB
    duration: 30, // Durasi dalam hari
    price: 250000, // Harga dalam IDR
    badge: "", // Label (opsional)
    emoji: "🌐", // Emoji
    network: "Telkomsel/XL/INDOSAT", // Provider
    speed: "4G/LTE/5G", // Kecepatan
    description:
      "Airport Pickup & Free Activation at Ngurah Rai Airport, Instant Activation - Ready to Use Upon Arrival, Money-Back Guarantee if SIM Card or eSIM is Defective, Universal Compatibility : Fits all SIM sizes & unlocked device,", // Deskripsi produk
  },
  {
    id: "sim-21gb",
    name: "SIM CARD 21GB", // Nama produk
    type: "PHYSICAL", // "ESIM" atau "PHYSICAL"
    dataAmount: 21, // Data dalam GB
    duration: 30, // Durasi dalam hari
    price: 450000, // Harga dalam IDR
    badge: "", // Label (opsional)
    emoji: "🌐", // Emoji
    network: "Telkomsel/XL/INDOSAT", // Provider
    speed: "4G/LTE/5G", // Kecepatan
    description:
      "Airport Pickup & Free Activation at Ngurah Rai Airport, Instant Activation - Ready to Use Upon Arrival, Money-Back Guarantee if SIM Card or eSIM is Defective, Universal Compatibility : Fits all SIM sizes & unlocked device,", // Deskripsi produk
  },
];
