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

export const products: Product[] = [
  {
    id: "tent-osmo-2p",
    handle: "dragonfly-osmo-2p-tent",
    vendor: "NEMO",
    name: "Dragonfly OSMO 2P Tent",
    category: "Tents & Shelters",
    price: 499.95,
    rating: 4.9,
    reviews: 124,
    imageSrc: "/images/products/tent.png",
    colors: ["#314433", "#8f9b8b", "#d9c36b"],
    shortDescription:
      "A freestanding shelter with fast setup, generous vestibules, and a quieter fabric feel in wind.",
    specs: ["3 lb 2 oz trail weight", "Two vestibules", "Recycled ripstop"]
  },
  {
    id: "stove-windburner",
    handle: "windburner-stove-system",
    vendor: "MSR",
    name: "WindBurner Stove System",
    category: "Camp Kitchen",
    price: 159.95,
    rating: 4.8,
    reviews: 86,
    imageSrc: "/images/products/stove.png",
    colors: ["#a1291d", "#252c2a"],
    shortDescription:
      "Windproof radiant burner and integrated pot for coffee, oats, and fast summit meals.",
    specs: ["Boils 1L in 4.5 min", "Integrated pot", "Packable burner"]
  },
  {
    id: "chair-sunset",
    handle: "sunset-chair",
    vendor: "Helinox",
    name: "Sunset Chair",
    category: "Camp & Shelter",
    price: 179.95,
    rating: 4.7,
    reviews: 212,
    imageSrc: "/images/products/chair.png",
    colors: ["#2b4052", "#9ca4a4"],
    shortDescription:
      "A compact camp chair with higher back support for long evenings by the stove.",
    specs: ["3 lb 4 oz packed", "320 lb capacity", "DAC aluminum frame"]
  },
  {
    id: "pack-atmos-65",
    handle: "atmos-ag-65-pack",
    vendor: "Osprey",
    name: "Atmos AG 65",
    category: "Packs & Bags",
    price: 299.95,
    rating: 4.8,
    reviews: 158,
    imageSrc: "/images/products/pack.png",
    colors: ["#274c68", "#263a33"],
    shortDescription:
      "A ventilated long-haul pack tuned for multi-day trips and changing weather.",
    specs: ["65L capacity", "Anti-gravity suspension", "Raincover ready"]
  },
  {
    id: "lantern-lighthouse-600",
    handle: "lighthouse-600-lantern",
    vendor: "Goal Zero",
    name: "Lighthouse 600 Lantern",
    category: "Lighting",
    price: 89.95,
    rating: 4.6,
    reviews: 97,
    imageSrc: "/images/products/lantern.png",
    colors: ["#253322", "#d7c85f"],
    shortDescription:
      "Rechargeable camp lighting with warm ambience, USB backup, and all-night runtime.",
    specs: ["600 lumens", "USB rechargeable", "Backup power output"]
  }
];

export const findProduct = (id: string) =>
  products.find((product) => product.id === id);

export const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(price);
