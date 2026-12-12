const PRICE_BUCKETS = [
  { label: "under_25", min: 0, max: 25 },
  { label: "25_to_100", min: 25, max: 100 },
  { label: "100_to_250", min: 100, max: 250 },
  { label: "250_plus", min: 250, max: Infinity },
];

const RATING_THRESHOLDS = [4, 3, 2, 1];

export function tokenizeQuery(rawQuery) {
  if (!rawQuery || typeof rawQuery !== "string") return [];
  return rawQuery
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
}

export function matchesProduct(product, filters, tokens) {
  if (tokens.length > 0) {
    const haystack = `${product.title} ${product.brand ?? ""} ${product.description ?? ""}`.toLowerCase();
    const hasAllTokens = tokens.every((token) => haystack.includes(token));
    if (!hasAllTokens) return false;
  }

  if (filters.categories?.length && !filters.categories.includes(product.category)) {
    return false;
  }
  if (filters.minPrice != null && product.price < filters.minPrice) {
    return false;
  }
  if (filters.maxPrice != null && product.price > filters.maxPrice) {
    return false;
  }
  if (filters.minRating != null && product.rating < filters.minRating) {
    return false;
  }
  if (filters.inStockOnly && product.stock <= 0) {
    return false;
  }

  return true;
}

export function buildFacets(products) {
  const categories = {};
  const priceRanges = Object.fromEntries(PRICE_BUCKETS.map((bucket) => [bucket.label, 0]));
  const ratings = Object.fromEntries(RATING_THRESHOLDS.map((floor) => [`${floor}_plus`, 0]));

  for (const product of products) {
    categories[product.category] = (categories[product.category] ?? 0) + 1;

    const bucket = PRICE_BUCKETS.find(
      (entry) => product.price >= entry.min && product.price < entry.max
    );
    if (bucket) {
      priceRanges[bucket.label] += 1;
    }

    for (const floor of RATING_THRESHOLDS) {
      if (product.rating >= floor) {
        ratings[`${floor}_plus`] += 1;
      }
    }
  }

  return { categories, priceRanges, ratings };
}

function compareFieldValues(leftVal, rightVal, direction) {
  const factor = direction === "desc" ? -1 : 1;
  if (typeof leftVal === "string" && typeof rightVal === "string") {
    return leftVal.localeCompare(rightVal) * factor;
  }
  if (leftVal === rightVal) return 0;
  return (leftVal < rightVal ? -1 : 1) * factor;
}

export function sortProducts(products, sortSpecs = [{ field: "relevance", direction: "desc" }]) {
  const copy = [...products];
  copy.sort((a, b) => {
    for (const { field, direction } of sortSpecs) {
      const diff = compareFieldValues(a[field] ?? 0, b[field] ?? 0, direction);
      if (diff !== 0) return diff;
    }
    return String(a.id).localeCompare(String(b.id));
  });
  return copy;
}

function decodeCursor(cursor) {
  if (!cursor) return null;
  const parsed = Number.parseInt(cursor, 10);
  return Number.isNaN(parsed) || parsed < 0 ? 0 : parsed;
}

export function paginateItems(items, { page = 1, pageSize = 20, cursor = null } = {}) {
  const safeSize = Math.max(1, Math.min(100, pageSize));
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safeSize));

  const cursorOffset = decodeCursor(cursor);
  const currentPage = cursorOffset !== null
    ? Math.floor(cursorOffset / safeSize) + 1
    : Math.max(1, Math.min(page, totalPages));

  const startIndex = cursorOffset !== null ? cursorOffset : (currentPage - 1) * safeSize;
  const slice = items.slice(startIndex, startIndex + safeSize);
  const nextOffset = startIndex + slice.length;

  return {
    items: slice,
    pagination: {
      page: currentPage,
      pageSize: safeSize,
      totalItems,
      totalPages,
      hasNext: nextOffset < totalItems,
      hasPrev: startIndex > 0,
      nextCursor: nextOffset < totalItems ? String(nextOffset) : null,
    },
  };
}

export function searchCatalog(catalog, options = {}) {
  const { query = "", filters = {}, sortBy, pagination = {} } = options;
  const tokens = tokenizeQuery(query);
  const matched = catalog.filter((product) => matchesProduct(product, filters, tokens));
  const facets = buildFacets(matched);
  const ordered = sortProducts(matched, sortBy);
  const paged = paginateItems(ordered, pagination);

  return {
    items: paged.items,
    facets,
    pagination: paged.pagination,
  };
}
