const FILTER_STORES = [
  { id: "amazon", pattern: /^amazon\b/i },
  { id: "aliexpress", pattern: /^ali\s*express\b/i },
];

function normalizeFilters(stored = {}) {
  const saved = stored.filters && typeof stored.filters === "object" ? stored.filters : {};
  const legacyEnabled = typeof stored.enabled === "boolean" ? stored.enabled : undefined;

  return {
    amazon: typeof saved.amazon === "boolean" ? saved.amazon : legacyEnabled ?? true,
    aliexpress: typeof saved.aliexpress === "boolean" ? saved.aliexpress : legacyEnabled ?? true,
  };
}

function filtersActive(filters) {
  return FILTER_STORES.some((store) => filters[store.id]);
}

function matchingStoreId(storeName) {
  if (!storeName) {
    return null;
  }

  const match = FILTER_STORES.find((store) => store.pattern.test(storeName));
  return match ? match.id : null;
}
