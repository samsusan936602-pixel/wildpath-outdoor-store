export type Product = {
  id: string;
  handle: string;
  vendor: string;
  name: string;
  category: string;
  price: number;
  rating: number;
  reviews: number;
  imageSrc: string;
  colors: string[];
  shortDescription: string;
  specs: string[];
};

export type Trip = {
  title: string;
  description: string;
  imageSrc: string;
};

export type CartLine = {
  productId: string;
  quantity: number;
};
