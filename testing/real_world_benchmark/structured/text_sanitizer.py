"""Plain zero-pattern text sanitization helpers for production ingestion."""

from __future__ import annotations

import re
import unicodedata

CONTROL_CHAR_RE = re.compile(r"[\x00-\x1f\x7f]+")
MULTISPACE_RE = re.compile(r"\s+")
SLUG_NON_ALNUM_RE = re.compile(r"[^a-z0-9-]+")
EMAIL_MASK_RE = re.compile(r"([A-Za-z0-9._%+-])[A-Za-z0-9._%+-]*(@[A-Za-z0-9.-]+\.[A-Za-z]{2,})")


def strip_control_chars(text: str) -> str:
    if not text:
        return ""
    return CONTROL_CHAR_RE.sub("", text)


def normalize_whitespace(text: str) -> str:
    cleaned = strip_control_chars(text).strip()
    if not cleaned:
        return ""
    return MULTISPACE_RE.sub(" ", cleaned)


def to_ascii_slug(title: str, max_length: int = 64) -> str:
    normalized = unicodedata.normalize("NFKD", normalize_whitespace(title))
    ascii_only = normalized.encode("ascii", "ignore").decode("ascii").lower()
    dashed = ascii_only.replace(" ", "-")
    compact = SLUG_NON_ALNUM_RE.sub("-", dashed).strip("-")
    if len(compact) <= max_length:
        return compact
    return compact[:max_length].rstrip("-")


def redact_email_addresses(text: str) -> str:
    if "@" not in text:
        return text
    return EMAIL_MASK_RE.sub(r"\1***\2", text)


def truncate_excerpt(text: str, limit: int = 160) -> str:
    cleaned = normalize_whitespace(text)
    if len(cleaned) <= limit:
        return cleaned
    cutoff = cleaned.rfind(" ", 0, max(1, limit - 3))
    if cutoff <= 0:
        return cleaned[: max(1, limit - 3)] + "..."
    return cleaned[:cutoff] + "..."


def split_clean_tags(raw: str, max_tags: int = 10) -> list[str]:
    if not raw:
        return []
    seen: set[str] = set()
    tags: list[str] = []
    for part in raw.split(","):
        slug = to_ascii_slug(part, max_length=32)
        if slug and slug not in seen:
            seen.add(slug)
            tags.append(slug)
            if len(tags) >= max_tags:
                break
    return tags
