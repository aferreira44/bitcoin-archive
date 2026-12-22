import { GLOSSARY_ALIAS_MAP } from "@/data/glossary";

function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Aliases sorted longest first, so “hard fork” wins over a shorter alias at the same position. */
const ALIASES_BY_LENGTH = [...GLOSSARY_ALIAS_MAP.keys()].sort(
  (a, b) => b.length - a.length || a.localeCompare(b, "en"),
);

const PATTERN = new RegExp(
  `(?<![\\p{L}\\p{N}])(${ALIASES_BY_LENGTH.map(escapeRegExp).join("|")})(?![\\p{L}\\p{N}])`,
  "giu",
);

export type GlossarySegment = { text: string } | { text: string; termId: string };

/**
 * Splits a text into plain segments and annotated terms. Only the first occurrence of each
 * term is annotated; overlapping matches and excluded ids are skipped.
 */
export function segmentGlossaryText(text: string, exclude: string[] = []): GlossarySegment[] {
  const excluded = new Set(exclude);
  const used = new Set<string>();
  const segments: GlossarySegment[] = [];
  let cursor = 0;
  let lastEnd = 0;
  PATTERN.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = PATTERN.exec(text)) !== null) {
    const value = match[0];
    const start = match.index;
    const end = start + value.length;
    const termId = GLOSSARY_ALIAS_MAP.get(value.toLowerCase());
    if (!termId || excluded.has(termId) || used.has(termId) || start < lastEnd) continue;
    if (start > cursor) segments.push({ text: text.slice(cursor, start) });
    segments.push({ text: value, termId });
    used.add(termId);
    cursor = end;
    lastEnd = end;
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor) });
  return segments;
}
