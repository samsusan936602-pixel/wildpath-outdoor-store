import fs from "node:fs/promises";

const sourceUrl = process.argv[2];
if (!sourceUrl) {
  console.error("Usage: node scripts/scrape/audit-source.mjs https://example.com");
  process.exit(1);
}

const url = new URL(sourceUrl);
const robotsUrl = `${url.origin}/robots.txt`;

const response = await fetch(robotsUrl, {
  headers: { "User-Agent": "WILDPATHCatalogAudit/1.0" },
});
const robotsText = await response.text();

await fs.mkdir("data/sources", { recursive: true });
await fs.writeFile(`data/sources/${url.hostname.replaceAll(".", "-")}-robots.txt`, robotsText);

console.log(
  JSON.stringify(
    {
      id: url.hostname.replace(/^www\./, "").replaceAll(".", "-"),
      baseUrl: url.origin,
      robotsUrl,
      termsUrl: `${url.origin}/terms`,
      approvedForScrape: false,
      approvedForImageLocalization: false,
      rateLimitMs: 3000,
      allowedCategories: [],
      blockedReason: "Manual review not completed",
      checkedAt: new Date().toISOString(),
    },
    null,
    2,
  ),
);
