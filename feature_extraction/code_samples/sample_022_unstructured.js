export function executeCatalogSearch(
  catalogList,
  queryStr,
  catFilters,
  minP,
  maxP,
  minRate,
  onlyStock,
  primarySort,
  primaryDir,
  secondarySort,
  secondaryDir,
  pageNo,
  limitPerPage,
  cursorStr
) {
  var terms = [];
  if (queryStr && typeof queryStr === "string") {
    var splitRaw = queryStr.trim().toLowerCase().split(" ");
    for (var t = 0; t < splitRaw.length; t++) {
      if (splitRaw[t].length > 0) terms.push(splitRaw[t]);
    }
  }

  var filtered = [];
  for (var i = 0; i < catalogList.length; i++) {
    var p = catalogList[i];
    var keep = true;
    if (terms.length > 0) {
      var blob = (p.title + " " + (p.brand || "") + " " + (p.description || "")).toLowerCase();
      for (var w = 0; w < terms.length; w++) {
        if (blob.indexOf(terms[w]) === -1) {
          keep = false;
          break;
        }
      }
    }
    if (keep && catFilters && catFilters.length > 0) {
      var catFound = false;
      for (var c = 0; c < catFilters.length; c++) {
        if (catFilters[c] === p.category) {
          catFound = true;
          break;
        }
      }
      if (!catFound) keep = false;
    }
    if (keep && minP !== null && minP !== undefined && p.price < minP) keep = false;
    if (keep && maxP !== null && maxP !== undefined && p.price > maxP) keep = false;
    if (keep && minRate !== null && minRate !== undefined && p.rating < minRate) keep = false;
    if (keep && onlyStock && p.stock <= 0) keep = false;
    if (keep) filtered.push(p);
  }

  var catCounts = {};
  for (var i2 = 0; i2 < filtered.length; i2++) {
    var catName = filtered[i2].category;
    if (!catCounts[catName]) catCounts[catName] = 0;
    catCounts[catName] += 1;
  }

  var priceBuckets = { under_25: 0, "25_to_100": 0, "100_to_250": 0, "250_plus": 0 };
  for (var i3 = 0; i3 < filtered.length; i3++) {
    var val = filtered[i3].price;
    if (val >= 0 && val < 25) priceBuckets.under_25 += 1;
    else if (val >= 25 && val < 100) priceBuckets["25_to_100"] += 1;
    else if (val >= 100 && val < 250) priceBuckets["100_to_250"] += 1;
    else if (val >= 250) priceBuckets["250_plus"] += 1;
  }

  var ratingCounts = { "4_plus": 0, "3_plus": 0, "2_plus": 0, "1_plus": 0 };
  for (var i4 = 0; i4 < filtered.length; i4++) {
    var r = filtered[i4].rating;
    if (r >= 4) ratingCounts["4_plus"] += 1;
    if (r >= 3) ratingCounts["3_plus"] += 1;
    if (r >= 2) ratingCounts["2_plus"] += 1;
    if (r >= 1) ratingCounts["1_plus"] += 1;
  }

  var sField1 = primarySort || "relevance";
  var sDir1 = primaryDir === "asc" ? 1 : -1;
  var sField2 = secondarySort || null;
  var sDir2 = secondaryDir === "asc" ? 1 : -1;

  filtered.sort(function (a, b) {
    var av = a[sField1] !== undefined ? a[sField1] : 0;
    var bv = b[sField1] !== undefined ? b[sField1] : 0;
    if (typeof av === "string" && typeof bv === "string") {
      var cmp1 = av.localeCompare(bv) * sDir1;
      if (cmp1 !== 0) return cmp1;
    } else if (av !== bv) {
      return (av < bv ? -1 : 1) * sDir1;
    }
    if (sField2) {
      var av2 = a[sField2] !== undefined ? a[sField2] : 0;
      var bv2 = b[sField2] !== undefined ? b[sField2] : 0;
      if (typeof av2 === "string" && typeof bv2 === "string") {
        var cmp2 = av2.localeCompare(bv2) * sDir2;
        if (cmp2 !== 0) return cmp2;
      } else if (av2 !== bv2) {
        return (av2 < bv2 ? -1 : 1) * sDir2;
      }
    }
    return String(a.id).localeCompare(String(b.id));
  });

  var size = limitPerPage ? Math.max(1, Math.min(100, limitPerPage)) : 20;
  var total = filtered.length;
  var pages = Math.max(1, Math.ceil(total / size));
  var offset = 0;
  var curPage = 1;
  if (cursorStr) {
    var parsedCur = parseInt(cursorStr, 10);
    offset = isNaN(parsedCur) || parsedCur < 0 ? 0 : parsedCur;
    curPage = Math.floor(offset / size) + 1;
  } else {
    curPage = pageNo ? Math.max(1, Math.min(pageNo, pages)) : 1;
    offset = (curPage - 1) * size;
  }

  var outItems = [];
  for (var x = offset; x < offset + size && x < filtered.length; x++) {
    outItems.push(filtered[x]);
  }
  var endPos = offset + outItems.length;

  return {
    items: outItems,
    facets: {
      categories: catCounts,
      priceRanges: priceBuckets,
      ratings: ratingCounts,
    },
    pagination: {
      page: curPage,
      pageSize: size,
      totalItems: total,
      totalPages: pages,
      hasNext: endPos < total,
      hasPrev: offset > 0,
      nextCursor: endPos < total ? String(endPos) : null,
    },
  };
}
