export const selectSourcesById = (sources, selection) => {
  const requestedIds = `${selection ?? ""}`
    .split(",")
    .map((sourceId) => sourceId.trim())
    .filter(Boolean);
  if (requestedIds.length === 0) return sources;

  const requested = new Set(requestedIds);
  const selected = sources.filter((source) => requested.has(source.id));
  const selectedIds = new Set(selected.map((source) => source.id));
  const unknownIds = requestedIds.filter((sourceId) => !selectedIds.has(sourceId));
  if (unknownIds.length > 0) {
    throw new Error(`Unknown source id(s): ${unknownIds.join(", ")}`);
  }

  return selected;
};

export const createIdSelector = (selection) => {
  const selectedIds = new Set(
    `${selection ?? ""}`
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean),
  );
  return selectedIds.size === 0
    ? () => true
    : (id) => selectedIds.has(id);
};
