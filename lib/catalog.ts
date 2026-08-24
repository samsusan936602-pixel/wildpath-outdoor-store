import catalogData from "@/data/products/catalog.json";
import type { Product, Trip } from "@/lib/types";

export const categories = [
  "New Arrivals",
  "Tents & Shelters",
  "Packs & Bags",
  "Camp Kitchen",
  "Lighting",
  "Coolers",
  "Hike & Explore"
];

export const trips: Trip[] = [
  {
    title: "Weekend Camping",
    description: "1-3 nights close to nature.",
    imageSrc: "/images/trips/weekend-camping.png"
  },
  {
    title: "Backpacking Trips",
    description: "Lightweight essentials for the long haul.",
    imageSrc: "/images/trips/backpacking.png"
  },
  {
    title: "Car Camping",
    description: "Comfort meets convenience at your basecamp.",
    imageSrc: "/images/trips/car-camping.png"
  },
  {
    title: "Day Hikes",
    description: "Go farther with the right small essentials.",
    imageSrc: "/images/trips/day-hikes.png"
  }
];

export const products = catalogData.map((product) => ({
  ...product,
  priceSource: product.priceSource as Product["priceSource"],
  currency: "USD" as const,
  variants: product.variants.map((variant) => ({
    ...variant,
    priceSource: variant.priceSource as Product["priceSource"]
  })),
  images: product.images.map((image) => ({
    ...image,
    role: image.role as "main" | "gallery" | "variant" | "detail"
  }))
})) satisfies Product[];

export const findProduct = (id: string) =>
  products.find((product) => product.id === id);

export const findProductByHandle = (handle: string) =>
  products.find((product) => product.handle === handle);

export const getProductMainImage = (product: Product) =>
  product.images.find((image) => image.role === "main") ?? product.images[0];

export const getProductPrice = (product: Product) =>
  product.variants[0]?.price ?? product.price;

export const getProductVendor = (product: Product) =>
  product.brand || product.vendor;

export const getProductSwatches = (product: Product) => product.colors;

export const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(price);
