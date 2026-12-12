export function validateAndSanitizeFile(
  rawFilename: any,
  mime: any,
  allowedExts: any,
  allowedMimes: any,
  maxLen: any,
  replacementChar: any,
  preserveCase: any,
  allowDotfiles: any,
): any {
  const errs: any[] = [];
  let name = typeof rawFilename === "string" ? rawFilename.trim() : "";
  if (name.indexOf("/") !== -1) {
    name = name.split("/").pop() || "";
  }
  if (name.indexOf("\\") !== -1) {
    name = name.split("\\").pop() || "";
  }
  const rep = replacementChar || "_";
  let out = "";
  for (let i = 0; i < name.length; i++) {
    const ch = name[i];
    if (
      (ch >= "a" && ch <= "z") ||
      (ch >= "A" && ch <= "Z") ||
      (ch >= "0" && ch <= "9") ||
      ch === "." ||
      ch === "_" ||
      ch === "-"
    ) {
      out += ch;
    } else {
      out += rep;
    }
  }
  while (out.indexOf("..") !== -1) {
    out = out.replace("..", ".");
  }
  if (!allowDotfiles) {
    while (out.startsWith(".")) {
      out = out.slice(1);
    }
  }
  if (!out) out = "unnamed_file";
  const limit = typeof maxLen === "number" && maxLen > 0 ? maxLen : 120;
  const dotIdx = out.lastIndexOf(".");
  let ext = dotIdx > 0 && dotIdx < out.length - 1 ? out.slice(dotIdx + 1) : "";
  if (!preserveCase) ext = ext.toLowerCase();
  if (out.length > limit) {
    out = ext && ext.length + 2 < limit ? out.slice(0, limit - ext.length - 1) + "." + ext : out.slice(0, limit);
  }
  if (!ext) {
    errs.push("Missing extension");
  } else {
    let extOk = false;
    for (let i = 0; i < (allowedExts || []).length; i++) {
      if (String(allowedExts[i]).toLowerCase() === ext.toLowerCase()) {
        extOk = true;
        break;
      }
    }
    if (!extOk) errs.push("Blocked extension: " + ext);
  }
  const normMime = typeof mime === "string" ? mime.trim().toLowerCase() : "";
  let mimeOk = false;
  for (let i = 0; i < (allowedMimes || []).length; i++) {
    if (String(allowedMimes[i]).trim().toLowerCase() === normMime) {
      mimeOk = true;
      break;
    }
  }
  if (!mimeOk) errs.push("Blocked MIME: " + normMime);
  return { valid: errs.length === 0, filename: out, ext, errors: errs };
}
