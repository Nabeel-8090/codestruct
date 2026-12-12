export function runFileTreeAndPermissions(
  flatEntries,
  overrideList,
  queries,
  baseDefaults,
  breakOnConflict,
  sortMode
) {
  var rootObj = { name: "", path: "/", type: "folder", size: 0, inheritAcl: true, directAcl: {}, effectiveAcl: {}, childrenMap: {} };

  for (var i = 0; i < flatEntries.length; i++) {
    var rec = flatEntries[i];
    var parts = rec.path.split("/");
    var segs = [];
    for (var s = 0; s < parts.length; s++) {
      var trimmed = parts[s].trim();
      if (trimmed.length > 0 && trimmed !== ".") segs.push(trimmed);
    }
    if (segs.length === 0) {
      rootObj.inheritAcl = rec.inheritAcl !== false;
      if (rec.acl) {
        var rKeys = Object.keys(rec.acl);
        for (var rk = 0; rk < rKeys.length; rk++) rootObj.directAcl[rKeys[rk]] = Object.assign({}, rec.acl[rKeys[rk]]);
      }
      continue;
    }

    var ptr = rootObj;
    var accPath = "";
    for (var d = 0; d < segs.length - 1; d++) {
      accPath += "/" + segs[d];
      if (!ptr.childrenMap[segs[d]]) {
        ptr.childrenMap[segs[d]] = { name: segs[d], path: accPath, type: "folder", size: 0, inheritAcl: true, directAcl: {}, effectiveAcl: {}, childrenMap: {} };
      } else if (ptr.childrenMap[segs[d]].type !== "folder" && breakOnConflict) {
        throw new Error("Conflict at " + accPath);
      }
      ptr = ptr.childrenMap[segs[d]];
    }

    var leaf = segs[segs.length - 1];
    var full = accPath + "/" + leaf;
    if (rec.type === "folder") {
      if (!ptr.childrenMap[leaf]) {
        ptr.childrenMap[leaf] = { name: leaf, path: full, type: "folder", size: 0, inheritAcl: rec.inheritAcl !== false, directAcl: {}, effectiveAcl: {}, childrenMap: {} };
      } else {
        ptr.childrenMap[leaf].inheritAcl = rec.inheritAcl !== false;
      }
      if (rec.acl) {
        var fKeys = Object.keys(rec.acl);
        for (var fk = 0; fk < fKeys.length; fk++) ptr.childrenMap[leaf].directAcl[fKeys[fk]] = Object.assign({}, rec.acl[fKeys[fk]]);
      }
    } else {
      var cloned = {};
      if (rec.acl) {
        var fileKeys = Object.keys(rec.acl);
        for (var flk = 0; flk < fileKeys.length; flk++) cloned[fileKeys[flk]] = Object.assign({}, rec.acl[fileKeys[flk]]);
      }
      ptr.childrenMap[leaf] = {
        name: leaf,
        path: full,
        type: "file",
        size: rec.size ? Math.max(0, Number(rec.size)) : 0,
        inheritAcl: rec.inheritAcl !== false,
        directAcl: cloned,
        effectiveAcl: {},
      };
    }
  }

  if (overrideList && overrideList.length > 0) {
    for (var o = 0; o < overrideList.length; o++) {
      var ov = overrideList[o];
      var oSegs = ov.path.split("/").filter(function (x) { return x && x !== "."; });
      var curOv = rootObj;
      for (var os = 0; os < oSegs.length; os++) {
        curOv = curOv && curOv.childrenMap ? curOv.childrenMap[oSegs[os]] : null;
      }
      if (curOv) {
        if (ov.inheritAcl !== undefined) curOv.inheritAcl = ov.inheritAcl;
        if (ov.acl) {
          var ovUsers = Object.keys(ov.acl);
          for (var ou = 0; ou < ovUsers.length; ou++) {
            curOv.directAcl[ovUsers[ou]] = Object.assign({}, curOv.directAcl[ovUsers[ou]] || {}, ov.acl[ovUsers[ou]]);
          }
        }
      }
    }
  }

  var permNames = ["read", "write", "delete", "share"];
  function walkAndCompute(node, parentEff) {
    var users = {};
    if (node.inheritAcl && parentEff) {
      var pUsers = Object.keys(parentEff);
      for (var pu = 0; pu < pUsers.length; pu++) users[pUsers[pu]] = true;
    }
    var dUsers = Object.keys(node.directAcl);
    for (var du = 0; du < dUsers.length; du++) users[dUsers[du]] = true;

    var eff = {};
    var allUsers = Object.keys(users);
    for (var u = 0; u < allUsers.length; u++) {
      var uid = allUsers[u];
      var pRule = node.inheritAcl && parentEff && parentEff[uid] ? parentEff[uid] : (baseDefaults || {});
      var dRule = node.directAcl[uid] || {};
      eff[uid] = {};
      for (var pm = 0; pm < permNames.length; pm++) {
        var pk = permNames[pm];
        if (dRule[pk] === "deny") eff[uid][pk] = false;
        else if (dRule[pk] === "allow") eff[uid][pk] = true;
        else if (typeof dRule[pk] === "boolean") eff[uid][pk] = dRule[pk];
        else eff[uid][pk] = Boolean(pRule[pk]);
      }
    }
    node.effectiveAcl = eff;
    if (node.type === "file") return node.size;

    var sum = 0;
    var cNames = Object.keys(node.childrenMap);
    for (var cn = 0; cn < cNames.length; cn++) sum += walkAndCompute(node.childrenMap[cNames[cn]], eff);
    node.size = sum;
    return sum;
  }
  walkAndCompute(rootObj, {});

  var checkOut = [];
  if (queries && queries.length > 0) {
    for (var q = 0; q < queries.length; q++) {
      var qry = queries[q];
      var qSegs = qry.path.split("/").filter(function (x) { return x && x !== "."; });
      var nodePtr = rootObj;
      for (var qs = 0; qs < qSegs.length; qs++) {
        if (nodePtr && nodePtr.childrenMap && nodePtr.childrenMap[qSegs[qs]]) nodePtr = nodePtr.childrenMap[qSegs[qs]];
        else { nodePtr = null; break; }
      }
      var isAllowed = false;
      if (nodePtr) {
        var userAcl = nodePtr.effectiveAcl[qry.principalId] || nodePtr.effectiveAcl["*"];
        if (userAcl && userAcl[qry.permission]) isAllowed = true;
      }
      checkOut.push({ path: qry.path, principalId: qry.principalId, permission: qry.permission, allowed: isAllowed });
    }
  }

  function convertNode(n) {
    if (n.type === "file") return { name: n.name, path: n.path, type: n.type, size: n.size, effectiveAcl: n.effectiveAcl };
    var arr = [];
    var keys = Object.keys(n.childrenMap);
    for (var k = 0; k < keys.length; k++) arr.push(convertNode(n.childrenMap[keys[k]]));
    arr.sort(function (a, b) {
      if (sortMode === "size") return b.size - a.size;
      if (a.type !== b.type) return a.type === "folder" ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
    return { name: n.name, path: n.path, type: n.type, size: n.size, effectiveAcl: n.effectiveAcl, children: arr };
  }

  return { tree: convertNode(rootObj), checks: checkOut };
}
