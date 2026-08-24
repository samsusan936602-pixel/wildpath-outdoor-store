import assert from "node:assert/strict";
import test from "node:test";

const loadUtils = () => import("./source-selection.mjs").catch(() => null);

test("selects only requested approved image sources", async () => {
  const utils = await loadUtils();
  assert.ok(utils, "source-selection.mjs must exist");
  assert.equal(typeof utils.selectSourcesById, "function");

  const sources = [
    { id: "amazon-berkeley-objects" },
    { id: "open-icecat" },
  ];

  assert.deepEqual(
    utils.selectSourcesById(sources, "open-icecat"),
    [{ id: "open-icecat" }],
  );
  assert.deepEqual(utils.selectSourcesById(sources, ""), sources);
  assert.throws(
    () => utils.selectSourcesById(sources, "missing-source"),
    /Unknown source id/,
  );
});

test("creates an opt-in product selector without excluding products by default", async () => {
  const utils = await loadUtils();
  assert.ok(utils, "source-selection.mjs must exist");
  assert.equal(typeof utils.createIdSelector, "function");

  const selected = utils.createIdSelector("icecat-1, icecat-2");
  assert.equal(selected("icecat-1"), true);
  assert.equal(selected("icecat-3"), false);

  const all = utils.createIdSelector("");
  assert.equal(all("anything"), true);
});
