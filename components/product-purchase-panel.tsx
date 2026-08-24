"use client";

import { useMemo, useState } from "react";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { formatPrice, getProductMainImage } from "@/lib/catalog";
import type { CartMerchandise } from "@/lib/commerce/types";
import {
  getShopperTitle,
  getVariantOptionSummary,
  getVerifiedOptionGroups,
  isVariantOptionValueSelectable,
  resolveSelectedVariant
} from "@/lib/product-detail";
import type { Product, ProductVariant } from "@/lib/types";

const toCartMerchandise = (
  product: Product,
  variant: ProductVariant
): CartMerchandise => ({
  productId: product.id,
  variantId: variant.id,
  productName: getShopperTitle(product),
  variantTitle: getVariantOptionSummary(variant),
  imageSrc: variant.imageSrc ?? getProductMainImage(product).src,
  unitPrice: variant.price,
  currency: product.currency
});

export function ProductPurchasePanel({ product }: { product: Product }) {
  const optionGroups = useMemo(
    () => getVerifiedOptionGroups(product.variants),
    [product.variants]
  );
  const initialVariant = product.variants[0] ?? null;
  const [selections, setSelections] = useState<Record<string, string>>(
    () => ({ ...initialVariant?.optionValues })
  );
  const selectedVariant = optionGroups.length
    ? resolveSelectedVariant(product.variants, selections)
    : initialVariant;

  if (!selectedVariant) return null;

  const selectValue = (optionName: string, optionValue: string) => {
    const candidate = { ...selections, [optionName]: optionValue };
    const exact = resolveSelectedVariant(product.variants, candidate);
    if (exact) {
      setSelections({ ...exact.optionValues });
      return;
    }

    const compatible = product.variants.find(
      (variant) => variant.optionValues[optionName] === optionValue
    );
    if (compatible) setSelections({ ...compatible.optionValues });
  };

  const summary = getVariantOptionSummary(selectedVariant);

  return (
    <div className="product-purchase-panel">
      {optionGroups.map((group) =>
        group.control === "buttons" ? (
          <fieldset className="variant-group" key={group.name}>
            <legend>
              {group.name}
              <span>{selections[group.name]}</span>
            </legend>
            <div className="variant-button-grid">
              {group.values.map((value) => {
                const selectable = isVariantOptionValueSelectable(
                  product.variants,
                  selections,
                  group.name,
                  value
                );
                return (
                  <button
                    aria-pressed={selections[group.name] === value}
                    className="variant-choice"
                    disabled={!selectable}
                    key={value}
                    onClick={() => selectValue(group.name, value)}
                    type="button"
                  >
                    {value}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ) : (
          <label className="variant-select-field" key={group.name}>
            <span>{group.name}</span>
            <select
              value={selections[group.name] ?? ""}
              onChange={(event) => selectValue(group.name, event.target.value)}
            >
              {group.values.map((value) => (
                <option
                  disabled={
                    !isVariantOptionValueSelectable(
                      product.variants,
                      selections,
                      group.name,
                      value
                    )
                  }
                  key={value}
                  value={value}
                >
                  {value}
                </option>
              ))}
            </select>
          </label>
        )
      )}
      <div className="selected-variant-summary">
        {summary ? <span>{summary}</span> : null}
        <strong>{formatPrice(selectedVariant.price)}</strong>
      </div>
      <AddToCartButton
        merchandise={toCartMerchandise(product, selectedVariant)}
      />
    </div>
  );
}
