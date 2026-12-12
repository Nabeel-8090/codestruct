export interface FilePolicy {
  readonly allowedMimeTypes: ReadonlySet<string>;
  readonly allowedExtensions: ReadonlySet<string>;
  readonly maxFilenameLength: number;
}

export interface FileValidationResult {
  readonly valid: boolean;
  readonly sanitizedName: string;
  readonly extension: string;
  readonly errors: readonly string[];
}

const UNSAFE_CHAR_PATTERN = /[^a-zA-Z0-9._-]/g;
const MULTIPLE_DOTS_PATTERN = /\.{2,}/g;

export function extractExtension(filename: string): string {
  const trimmed = filename.trim();
  const lastDot = trimmed.lastIndexOf(".");
  if (lastDot <= 0 || lastDot === trimmed.length - 1) {
    return "";
  }
  return trimmed.slice(lastDot + 1).toLowerCase();
}

export function sanitizeFilename(rawName: string, maxLength: number): string {
  const baseName = rawName.split(/[\\/]/).pop() ?? "";
  const replaced = baseName
    .trim()
    .replace(UNSAFE_CHAR_PATTERN, "_")
    .replace(MULTIPLE_DOTS_PATTERN, ".");
  const stripped = replaced.replace(/^\.+/, "");
  const fallback = stripped.length > 0 ? stripped : "unnamed_file";
  if (fallback.length <= maxLength) {
    return fallback;
  }
  const ext = extractExtension(fallback);
  if (!ext || ext.length + 2 >= maxLength) {
    return fallback.slice(0, maxLength);
  }
  const stemBudget = maxLength - ext.length - 1;
  return `${fallback.slice(0, stemBudget)}.${ext}`;
}

export function validateFileUpload(
  filename: string,
  mimeType: string,
  policy: FilePolicy,
): FileValidationResult {
  const errors: string[] = [];
  const sanitizedName = sanitizeFilename(filename, policy.maxFilenameLength);
  const extension = extractExtension(sanitizedName);
  const normalizedMime = mimeType.trim().toLowerCase();

  if (!extension) {
    errors.push("File must include a non-empty extension.");
  } else if (!policy.allowedExtensions.has(extension)) {
    errors.push(`Extension ".${extension}" is not permitted.`);
  }

  if (!normalizedMime || !policy.allowedMimeTypes.has(normalizedMime)) {
    errors.push(`MIME type "${normalizedMime || "unknown"}" is not permitted.`);
  }

  return {
    valid: errors.length === 0,
    sanitizedName,
    extension,
    errors,
  };
}
