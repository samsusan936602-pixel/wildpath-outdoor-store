# Open Product Source Audit

Checked: 2026-07-09

This file records sources that can plausibly be used without scraping restricted retail pages. A source is not enabled for import until `data/sources/source-audit.json` explicitly sets both `approvedForScrape` and `approvedForImageLocalization` to `true`.

## Approved Candidate: Open Icecat

Use case: product titles, brand/manufacturer product codes, GTINs, descriptions, specifications, and product images for channel-partner ecommerce pages.

Evidence:

- Open Icecat describes its free product content as brand-authorized titles, specifications, images, descriptions, marketing texts, videos, 360-degree views, and product stories for merchants: https://icecat.com/structured-data-content-users/
- Icecat says Open Icecat datasheets are approved by sponsoring manufacturers and distributed freely to the online channel: https://icecat.biz/en/menu/channelpartners
- Icecat's import manual says Open Icecat is a free subscription with access to the Open Icecat repository, and recommends using index files before fetching product datasheets: https://iceclog.com/manual-how-to-import-product-content-into-your-webshop-via-icecat/
- Icecat's fair-use policy requires compliance with the Open Content License Agreement, the Open Icecat AS IS disclaimer, robots.txt, and prohibits AI-training use without a commercial license: https://iceclog.com/open-icecat-fair-use-policy/

Current blocker:

- Open Icecat requires a free account and access credentials.
- Icecat provides product content, not WILDPATH's selling prices or availability.
- A merchant feed with `category` and either `gtin` or `brand + productCode` is required before records can be matched.
- If `price` is absent, the importer can use `ICECAT_ALLOW_CATEGORY_PRICING=1` to assign WILDPATH merchant prices from category ranges. These prices are recorded as `wildpath-category-price-policy` and must not be treated as Icecat, manufacturer, or supplier prices.

Required local input shape for `npm run import:icecat-open`:

```json
{
  "records": [
    {
      "category": "Tents & Shelters",
      "brand": "Example Brand",
      "productCode": "ABC-123",
      "gtin": "1234567890123",
      "price": 199.95,
      "compareAtPrice": null,
      "sourceUrl": "https://supplier.example/products/abc-123",
      "sku": "ABC-123"
    }
  ]
}
```

## Supplemental Candidate: Amazon Berkeley Objects

Use case: reusable catalog images and product metadata only.

Evidence:

- Amazon Berkeley Objects describes itself as a CC BY 4.0 dataset of Amazon products with metadata, catalog images, and 3D models: https://amazon-berkeley-objects.s3.amazonaws.com/index.html
- Its download section states the work is licensed under Creative Commons Attribution 4.0 and requires attribution to Amazon.com and dataset builders.

Current blocker:

- It does not provide current sale price, stock, retailer SKU, or a supplier relationship for WILDPATH resale.
- It should not be used as the primary source for sellable products unless paired with a separate authorized supplier price/feed.

## Rejected Until Written Permission

- AliExpress and similar marketplace pages: blocked for bulk commercial scraping and image reuse without written permission. AliExpress Terms prohibit copying/downloading/compiling site content and systematic retrieval to create a database or directory without written permission.
