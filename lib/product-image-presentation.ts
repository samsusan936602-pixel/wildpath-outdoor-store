export type ProductImageDensity = "standard" | "airy";

export const getProductImageDensity = ({
  width,
  height
}: {
  width: number;
  height: number;
}): ProductImageDensity => {
  if (width <= 0 || height <= 0) return "standard";

  const ratio = width / height;
  return ratio >= 1.45 || ratio <= 0.69 ? "airy" : "standard";
};
