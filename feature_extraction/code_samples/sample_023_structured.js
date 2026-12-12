const PERMISSION_KEYS = ["read", "write", "delete", "share"];

export function splitPathSegments(rawPath) {
  if (typeof rawPath !== "string") {
    throw new TypeError("Path must be a string.");
  }
  return rawPath
    .split("/")
    .map((segment) => segment.trim())
    .filter((segment) => segment.length > 0 && segment !== ".");
}

function createFolderNode(name, fullPath) {
  return {
    name,
    path: fullPath,
    type: "folder",
    size: 0,
    inheritAcl: true,
    directAcl: {},
    effectiveAcl: {},
    children: new Map(),
  };
}

function createFileNode(name, fullPath, entry) {
  return {
    name,
    path: fullPath,
    type: "file",
    size: Math.max(0, Number(entry.size) || 0),
    inheritAcl: entry.inheritAcl !== false,
    directAcl: cloneAclMap(entry.acl),
    effectiveAcl: {},
  };
}

function cloneAclMap(acl) {
  const cloned = {};
  if (!acl || typeof acl !== "object") return cloned;
  for (const [principal, rules] of Object.entries(acl)) {
    cloned[principal] = { ...rules };
  }
  return cloned;
}

function ensureFolderPath(root, segments) {
  let current = root;
  const walked = [];
  for (const segment of segments) {
    walked.push(segment);
    if (!current.children.has(segment)) {
      current.children.set(segment, createFolderNode(segment, `/${walked.join("/")}`));
    }
    const next = current.children.get(segment);
    if (next.type !== "folder") {
      throw new Error(`Path conflict at /${walked.join("/")}: expected folder.`);
    }
    current = next;
  }
  return current;
}

export function buildFileTree(entries) {
  const root = createFolderNode("", "/");

  for (const entry of entries) {
    const segments = splitPathSegments(entry.path);
    if (segments.length === 0) {
      root.inheritAcl = entry.inheritAcl !== false;
      root.directAcl = cloneAclMap(entry.acl);
      continue;
    }

    const parentSegments = segments.slice(0, -1);
    const leafName = segments[segments.length - 1];
    const parent = ensureFolderPath(root, parentSegments);
    const fullPath = `/${segments.join("/")}`;

    if (entry.type === "folder") {
      const existing = parent.children.get(leafName) ?? createFolderNode(leafName, fullPath);
      existing.inheritAcl = entry.inheritAcl !== false;
      existing.directAcl = cloneAclMap(entry.acl);
      parent.children.set(leafName, existing);
    } else {
      parent.children.set(leafName, createFileNode(leafName, fullPath, entry));
    }
  }

  return root;
}

function mergePrincipalRules(parentRules = {}, directRules = {}, inherit = true) {
  const base = inherit ? { ...parentRules } : {};
  const merged = {};
  for (const key of PERMISSION_KEYS) {
    if (directRules[key] === "deny") {
      merged[key] = false;
    } else if (directRules[key] === "allow") {
      merged[key] = true;
    } else if (typeof directRules[key] === "boolean") {
      merged[key] = directRules[key];
    } else {
      merged[key] = Boolean(base[key]);
    }
  }
  return merged;
}

function resolveNodeAcl(parentEffectiveAcl, node) {
  const principals = new Set([
    ...(node.inheritAcl ? Object.keys(parentEffectiveAcl) : []),
    ...Object.keys(node.directAcl),
  ]);

  const resolved = {};
  for (const principal of principals) {
    resolved[principal] = mergePrincipalRules(
      parentEffectiveAcl[principal],
      node.directAcl[principal],
      node.inheritAcl
    );
  }
  return resolved;
}

export function resolveTreeState(node, parentEffectiveAcl = {}) {
  node.effectiveAcl = resolveNodeAcl(parentEffectiveAcl, node);

  if (node.type === "file") {
    return node.size;
  }

  let totalSize = 0;
  for (const child of node.children.values()) {
    totalSize += resolveTreeState(child, node.effectiveAcl);
  }
  node.size = totalSize;
  return totalSize;
}

export function findTreeNode(root, targetPath) {
  const segments = splitPathSegments(targetPath);
  let current = root;
  for (const segment of segments) {
    if (!current.children || !current.children.has(segment)) {
      return null;
    }
    current = current.children.get(segment);
  }
  return current;
}

export function canPrincipalAccess(root, targetPath, principalId, permission) {
  const node = findTreeNode(root, targetPath);
  if (!node) return false;
  const rules = node.effectiveAcl[principalId] ?? node.effectiveAcl["*"];
  return Boolean(rules && rules[permission]);
}

export function serializeTree(node) {
  const base = {
    name: node.name,
    path: node.path,
    type: node.type,
    size: node.size,
    effectiveAcl: node.effectiveAcl,
  };

  if (node.type === "file") return base;

  const children = [...node.children.values()]
    .sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name) : a.type === "folder" ? -1 : 1))
    .map(serializeTree);

  return { ...base, children };
}

export function buildResolvedFileIndex(entries, accessChecks = []) {
  const root = buildFileTree(entries);
  resolveTreeState(root);
  const checkResults = accessChecks.map((check) => ({
    ...check,
    allowed: canPrincipalAccess(root, check.path, check.principalId, check.permission),
  }));
  return {
    tree: serializeTree(root),
    checks: checkResults,
  };
}
