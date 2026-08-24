import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

const loadUtils = () => import("./image-output.mjs").catch(() => null);

test("falls back to a high-quality JPEG when efficient WebP output is below the byte floor", async () => {
  const utils = await loadUtils();
  assert.ok(utils, "image-output.mjs must exist");
  assert.equal(typeof utils.writeCatalogImage, "function");

  const width = 960;
  const height = 1440;
  const raw = Buffer.alloc(width * height * 3);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const offset = (y * width + x) * 3;
      const value = Math.round(245 - 35 * (x / width) - 20 * (y / height));
      raw[offset] = value;
      raw[offset + 1] = value;
      raw[offset + 2] = value;
    }
  }

  const directory = await fs.mkdtemp(path.join(os.tmpdir(), "wildpath-image-output-"));
  try {
    const result = await utils.writeCatalogImage({
      buffer: raw,
      raw: { width, height, channels: 3 },
      outputBasePath: path.join(directory, "main"),
      minimumBytes: 50000,
    });

    assert.equal(result.extension, ".jpg");
    assert.ok(result.size >= 50000);
  } finally {
    await fs.rm(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 })
      .catch((error) => {
        if (error?.code !== "EBUSY") throw error;
      });
  }
});

test("keeps the short edge at or above the catalog dimension floor", async () => {
  const utils = await loadUtils();
  assert.ok(utils, "image-output.mjs must exist");

  const width = 960;
  const height = 2400;
  const raw = Buffer.alloc(width * height * 3);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const offset = (y * width + x) * 3;
      const value = Math.round(245 - 35 * (x / width) - 20 * (y / height));
      raw[offset] = value;
      raw[offset + 1] = value;
      raw[offset + 2] = value;
    }
  }

  const directory = await fs.mkdtemp(path.join(os.tmpdir(), "wildpath-image-output-"));
  try {
    const result = await utils.writeCatalogImage({
      buffer: raw,
      raw: { width, height, channels: 3 },
      outputBasePath: path.join(directory, "gallery"),
      minimumBytes: 1,
      minimumDimension: 700,
    });

    assert.ok(result.metadata.width >= 700);
    assert.ok(result.metadata.height >= 700);
  } finally {
    await fs.rm(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 })
      .catch((error) => {
        if (error?.code !== "EBUSY") throw error;
      });
  }
});
