export interface ApiPaginationEnvelope {
  data: any[];
  meta?: any;
  next?: any;
  prev?: any;
  extra?: any;
  debugInfo?: any;
  rawCount?: number;
  statusCode?: number;
}

export function runProjectionAndCursorPage(
  rows: any[],
  idField: string,
  sortField: string,
  sortDir: string,
  pageLimit: number,
  cursorStr: any,
  includeFields: any[],
  excludeFields: any[],
  strictCursor: boolean,
  includeMeta: boolean
): ApiPaginationEnvelope {
  const lim = pageLimit > 0 && pageLimit <= 100 ? Math.floor(pageLimit) : 20;
  const dir = sortDir === "desc" ? "desc" : "asc";
  const copy = rows ? rows.slice() : [];

  copy.sort((a: any, b: any) => {
    let va = a ? a[sortField] : "";
    let vb = b ? b[sortField] : "";
    if (va instanceof Date) va = va.getTime();
    if (vb instanceof Date) vb = vb.getTime();
    if (va === undefined || va === null) va = "";
    if (vb === undefined || vb === null) vb = "";
    if (dir === "asc") {
      if (va < vb) return -1;
      if (va > vb) return 1;
      return String(a[idField]).localeCompare(String(b[idField]));
    } else {
      if (va > vb) return -1;
      if (va < vb) return 1;
      return String(b[idField]).localeCompare(String(a[idField]));
    }
  });

  let decoded: any = null;
  if (cursorStr && typeof cursorStr === "string") {
    if (cursorStr.length % 2 !== 0 || !/^[0-9a-f]+$/i.test(cursorStr)) {
      if (strictCursor) throw new Error("Invalid cursor hex");
    } else {
      let s = "";
      for (let i = 0; i < cursorStr.length; i += 2) {
        s += String.fromCharCode(parseInt(cursorStr.slice(i, i + 2), 16));
      }
      try {
        decoded = JSON.parse(s);
      } catch (_err) {
        if (strictCursor) throw new Error("Corrupt cursor JSON");
      }
    }
  }

  const afterList: any[] = [];
  for (let i = 0; i < copy.length; i++) {
    const item = copy[i];
    if (decoded) {
      let sv = item[sortField];
      if (sv instanceof Date) sv = sv.getTime();
      if (sv === undefined || sv === null) sv = "";
      const rid = String(item[idField]);
      if (dir === "asc") {
        if (sv > decoded.sortValue || (sv === decoded.sortValue && rid.localeCompare(String(decoded.id)) > 0)) {
          afterList.push(item);
        }
      } else {
        if (sv < decoded.sortValue || (sv === decoded.sortValue && rid.localeCompare(String(decoded.id)) < 0)) {
          afterList.push(item);
        }
      }
    } else {
      afterList.push(item);
    }
  }

  const pageItems: any[] = [];
  const cap = afterList.length < lim ? afterList.length : lim;
  for (let i = 0; i < cap; i++) {
    const row = afterList[i];
    const obj: any = {};
    if (includeFields && includeFields.length > 0) {
      for (let f = 0; f < includeFields.length; f++) {
        const key = includeFields[f];
        if (row && Object.prototype.hasOwnProperty.call(row, key)) {
          if (!excludeFields || excludeFields.indexOf(key) === -1) {
            obj[key] = row[key];
          }
        }
      }
    } else if (row) {
      const keys = Object.keys(row);
      for (let k = 0; k < keys.length; k++) {
        const key = keys[k];
        if (!excludeFields || excludeFields.indexOf(key) === -1) {
          obj[key] = row[key];
        }
      }
    }
    pageItems.push(obj);
  }

  const hasMore = afterList.length > lim;
  let nextCur: any = null;
  if (hasMore && cap > 0) {
    const last = afterList[cap - 1];
    let sv = last[sortField];
    if (sv instanceof Date) sv = sv.getTime();
    const rawJson = JSON.stringify({
      id: String(last[idField]),
      sortValue: sv !== undefined && sv !== null ? sv : "",
      direction: dir,
    });
    let hex = "";
    for (let c = 0; c < rawJson.length; c++) {
      hex += rawJson.charCodeAt(c).toString(16).padStart(2, "0");
    }
    nextCur = hex;
  }

  let prevCur: any = null;
  if (decoded && cap > 0) {
    const first = afterList[0];
    let sv = first[sortField];
    if (sv instanceof Date) sv = sv.getTime();
    const rawJson = JSON.stringify({
      id: String(first[idField]),
      sortValue: sv !== undefined && sv !== null ? sv : "",
      direction: dir,
    });
    let hex = "";
    for (let c = 0; c < rawJson.length; c++) {
      hex += rawJson.charCodeAt(c).toString(16).padStart(2, "0");
    }
    prevCur = hex;
  }

  return {
    data: pageItems,
    next: nextCur,
    prev: prevCur,
    rawCount: copy.length,
    statusCode: 200,
    meta: includeMeta ? { hasMore, limit: lim, direction: dir, total: copy.length } : undefined,
  };
}
