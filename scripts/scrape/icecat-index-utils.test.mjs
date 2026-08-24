import assert from "node:assert/strict";
import test from "node:test";

const loadUtils = () =>
  import("./icecat-index-utils.mjs").catch(() => null);

test("builds the official Open Icecat vertical index URL", async () => {
  const utils = await loadUtils();
  assert.ok(utils, "icecat-index-utils.mjs must exist");

  assert.equal(
    utils.buildVerticalIndexUrl({
      baseUrl: "https://data.icecat.biz/",
      accessLevel: "freexml",
      locale: "EN",
      verticalId: 2332,
    }),
    "https://data.icecat.biz/export/freexml/EN/2332.vertical.files.index.xml.gz",
  );
});

test("extracts a file element split across streamed XML chunks", async () => {
  const utils = await loadUtils();
  assert.ok(utils, "icecat-index-utils.mjs must exist");

  const first = utils.extractCompleteFileElements(
    '<files.index><file path="/export/freexml/EN/42.xml" Product_ID="42" Catid="123"',
  );
  assert.deepEqual(first.elements, []);

  const second = utils.extractCompleteFileElements(
    `${first.remainder} Quality="ICECAT" On_Market="1" Model_Name="Trail Headlamp" HighPic="https://images.icecat.biz/headlamp.jpg" HighPicSize="90000" HighPicWidth="1200" HighPicHeight="1200"><Country_Markets><Country_Market Value="US"/></Country_Markets></file></files.index>`,
  );

  assert.equal(second.elements.length, 1);
  assert.equal(second.remainder, "");
});

test("preserves a file start tag split between streamed chunks", async () => {
  const utils = await loadUtils();
  assert.ok(utils, "icecat-index-utils.mjs must exist");

  const first = utils.extractCompleteFileElements("<files.index><fi");
  assert.equal(first.remainder, "<fi");

  const second = utils.extractCompleteFileElements(
    `${first.remainder}le path="/export/freexml/EN/42.xml" Product_ID="42"/></files.index>`,
  );
  assert.equal(second.elements.length, 1);
});

test("normalizes a vertical XML file entry to the importer row shape", async () => {
  const utils = await loadUtils();
  assert.ok(utils, "icecat-index-utils.mjs must exist");

  const row = utils.parseIcecatFileElement(
    '<file path="/export/freexml/EN/42.xml" Product_ID="42" Supplier_id="9" Prod_ID="HL-42" Catid="123" Updated="20260701010101" Quality="ICECAT" On_Market="1" Model_Name="Trail Headlamp" HighPic="https://images.icecat.biz/headlamp.jpg" HighPicSize="90000" HighPicWidth="1200" HighPicHeight="1200"><Country_Markets><Country_Market Value="US"/><Country_Market Value="GB"/></Country_Markets></file>',
  );

  assert.deepEqual(row, {
    path: "/export/freexml/EN/42.xml",
    product_id: "42",
    supplier_id: "9",
    prod_id: "HL-42",
    catid: "123",
    updated: "20260701010101",
    quality: "ICECAT",
    on_market: "1",
    Limited: "",
    country_market: "US;GB",
    model_name: "Trail Headlamp",
    high_pic: "https://images.icecat.biz/headlamp.jpg",
    high_pic_size: "90000",
    high_pic_width: "1200",
    high_pic_height: "1200",
  });
});

test("groups requested storefront categories by the smallest relevant vertical indexes", async () => {
  const utils = await loadUtils();
  assert.ok(utils, "icecat-index-utils.mjs must exist");

  assert.deepEqual(
    utils.getVerticalIndexTargets(["Lighting", "Packs & Bags", "Tents & Shelters"]),
    [
      { verticalId: 2332, categories: ["Lighting"] },
      { verticalId: 1960, categories: ["Packs & Bags", "Tents & Shelters"] },
    ],
  );
});

test("accepts on-market Open Icecat rows without an implicit US-market requirement", async () => {
  const utils = await loadUtils();
  assert.ok(utils, "icecat-index-utils.mjs must exist");
  assert.equal(typeof utils.isEligibleIcecatIndexRow, "function");

  const row = {
    quality: "ICECAT",
    on_market: "1",
    Limited: "",
    country_market: "",
    high_pic: "https://images.icecat.biz/headlamp.jpg",
    high_pic_size: "759273",
    high_pic_width: "408",
    high_pic_height: "584",
  };

  assert.equal(utils.isEligibleIcecatIndexRow(row), true);
  assert.equal(
    utils.isEligibleIcecatIndexRow(
      { ...row, country_market: "GB" },
      { markets: ["US", "WW"] },
    ),
    false,
  );
});

test("maps the Icecat Flashlights category directly to storefront Lighting", async () => {
  const utils = await loadUtils();
  assert.ok(utils, "icecat-index-utils.mjs must exist");
  assert.equal(typeof utils.getMappedStorefrontCategory, "function");

  assert.equal(
    utils.getMappedStorefrontCategory({ catid: "1171" }, ["Lighting"]),
    "Lighting",
  );
  assert.equal(
    utils.getMappedStorefrontCategory({ catid: "1171" }, ["Packs & Bags"]),
    "",
  );
});

test("ranks newer candidates while deferring excess products from one supplier", async () => {
  const utils = await loadUtils();
  assert.ok(utils, "icecat-index-utils.mjs must exist");
  assert.equal(typeof utils.rankIcecatCandidates, "function");

  const rows = [
    { product_id: "104", supplier_id: "A", updated: "20260401000000" },
    { product_id: "103", supplier_id: "A", updated: "20260301000000" },
    { product_id: "102", supplier_id: "A", updated: "20260201000000" },
    { product_id: "101", supplier_id: "B", updated: "20260101000000" },
  ];

  assert.deepEqual(
    utils.rankIcecatCandidates(rows, { maxPerSupplier: 2 }).map((row) => row.product_id),
    ["104", "103", "101", "102"],
  );
});
