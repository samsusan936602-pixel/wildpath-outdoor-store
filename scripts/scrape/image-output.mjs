import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

export const writeCatalogImage = async ({
  buffer,
  raw,
  outputBasePath,
  minimumBytes,
  minimumDimension = 700,
}) => {
  const createImage = () => sharp(buffer, raw ? { raw } : undefined);
  const sourceMetadata = raw ?? await createImage().metadata();
  const sourceWidth = sourceMetadata.width;
  const sourceHeight = sourceMetadata.height;
  if (!sourceWidth || !sourceHeight) {
    throw new Error("Cannot determine source image dimensions.");
  }
  const shortEdge = Math.min(sourceWidth, sourceHeight);
  const longEdge = Math.max(sourceWidth, sourceHeight);
  if (shortEdge < minimumDimension) {
    throw new Error(`Source image short edge is below ${minimumDimension}px.`);
  }
  const dimensionFloor = Math.ceil((longEdge * minimumDimension) / shortEdge);
  const standardDimension = Math.max(1200, dimensionFloor);
  const highQualityDimension = Math.max(1600, dimensionFloor);
  const webpPath = `${outputBasePath}.webp`;
  const jpegPath = `${outputBasePath}.jpg`;
  await fs.mkdir(path.dirname(outputBasePath), { recursive: true });

  await createImage()
    .resize({ width: standardDimension, height: standardDimension, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 86 })
    .toFile(webpPath);

  let stat = await fs.stat(webpPath);
  if (stat.size < minimumBytes) {
    await createImage()
      .resize({ width: highQualityDimension, height: highQualityDimension, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 96, effort: 6 })
      .toFile(webpPath);
    stat = await fs.stat(webpPath);
  }

  if (stat.size < minimumBytes) {
    await createImage()
      .resize({ width: highQualityDimension, height: highQualityDimension, fit: "inside", withoutEnlargement: true })
      .webp({ lossless: true, effort: 6 })
      .toFile(webpPath);
    stat = await fs.stat(webpPath);
  }

  if (stat.size >= minimumBytes) {
    const metadata = await sharp(webpPath).metadata();
    if ((metadata.width ?? 0) < minimumDimension || (metadata.height ?? 0) < minimumDimension) {
      throw new Error(`Localized image edge is below ${minimumDimension}px.`);
    }
    return { outputPath: webpPath, extension: ".webp", size: stat.size, metadata };
  }

  await createImage()
    .resize({ width: highQualityDimension, height: highQualityDimension, fit: "inside", withoutEnlargement: true })
    .flatten({ background: "#ffffff" })
    .jpeg({ quality: 100, chromaSubsampling: "4:4:4" })
    .toFile(jpegPath);
  stat = await fs.stat(jpegPath);

  if (stat.size < minimumBytes) {
    throw new Error(
      `Localized image is below ${minimumBytes} bytes after WebP and JPEG encoding.`,
    );
  }

  await fs.rm(webpPath, { force: true });
  const metadata = await sharp(jpegPath).metadata();
  if ((metadata.width ?? 0) < minimumDimension || (metadata.height ?? 0) < minimumDimension) {
    throw new Error(`Localized image edge is below ${minimumDimension}px.`);
  }
  return { outputPath: jpegPath, extension: ".jpg", size: stat.size, metadata };
};
