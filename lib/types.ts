export type ProductImageRole = "main" | "gallery" | "variant" | "detail";

export type ProductPriceSource = "wildpath-category-price-policy";

export type ProductImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
  role: ProductImageRole;
  sourceUrl: string;
};

export type ProductVariant = {
  id: string;
  sku: string;
  missingSku: boolean;
  title: string;
  optionValues: Record<string, string>;
  price: number;
  priceSource: ProductPriceSource;
  compareAtPrice: number | null;
  available: boolean | null;
  imageSrc: string | null;
};

export type ProductSpecification = {
  group: string;
  name: string;
  value: string;
};

export type ProductRating = {
  value: number | null;
  reviews: number | null;
  sourceUrl: string | null;
};

export type Product = {
  id: string;
  handle: string;
  brand: string;
  vendor: string;
  name: string;
  category: string;
  currency: "USD";
  price: number;
  priceSource: ProductPriceSource;
  compareAtPrice: number | null;
  rating: number | null;
  reviews: number | null;
  ratingSourceUrl: string | null;
  imageSrc: string;
  colors: string[];
  shortDescription: string;
  description: string;
  specs: string[];
  specifications: ProductSpecification[];
  images: ProductImage[];
  variants: ProductVariant[];
  sourceUrl: string;
  provenanceUrl: string;
  scrapedAt: string;
};

export type Trip = {
  title: string;
  description: string;
  imageSrc: string;
};
