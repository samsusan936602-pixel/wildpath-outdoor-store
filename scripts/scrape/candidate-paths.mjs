import fs from "node:fs/promises";
import path from "node:path";

const isInside = (parent, child) => {
  const relative = path.relative(parent, child);
  return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative));
};

export const resolveImportOutputRoot = ({ root, sourceId, configuredRoot }) => {
  if (!configuredRoot) return path.join(root, "data", "raw", sourceId);
  const candidatesRoot = path.join(root, "data", "candidates");
  const resolved = path.resolve(root, configuredRoot);
  if (!isInside(candidatesRoot, resolved) || resolved === candidatesRoot) {
    throw new Error("IMPORT_OUTPUT_ROOT must be a source directory inside data/candidates.");
  }
  return resolved;
};

export const resolveImageInputRoot = ({ root, configuredRoot }) => {
  if (!configuredRoot) return path.join(root, "data", "raw");
  const candidatesRoot = path.join(root, "data", "candidates");
  const resolved = path.resolve(root, configuredRoot);
  if (!isInside(candidatesRoot, resolved)) {
    throw new Error("IMAGE_INPUT_ROOT must stay inside data/candidates when configured.");
  }
  return resolved;
};

export const assertRawCategoryWritable = async ({
  outputRoot,
  categorySlug,
  candidateMode,
}) => {
  if (candidateMode) return;
  const target = path.join(outputRoot, `${categorySlug}.json`);
  try {
    await fs.access(target);
  } catch (error) {
    if (error?.code === "ENOENT") return;
    throw error;
  }
  throw new Error(
    `Existing raw category ${target}; refusing to overwrite without IMPORT_OUTPUT_ROOT.`,
  );
};
