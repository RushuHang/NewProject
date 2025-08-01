/**
 * Extract every #param#, ##param##, or mixed‑whitespace variant
 * from a free‑form SQL string.
 *
 *   parseSqlPlaceholders(
 *     "SELECT * FROM users WHERE name LIKE %'#username#' AND age > #minAge#"
 *   )
 *   → ["username", "minAge"]
 */
export function parseSqlPlaceholders(sql: string): string[] {
  const PLACEHOLDER_RE = /#+\s*([A-Za-z0-9_]+)\s*#+/g;

  const found = new Set<string>();
  let match: RegExpExecArray | null;

  while ((match = PLACEHOLDER_RE.exec(sql)) !== null) {
    found.add(match[1]);
  }
  return [...found];
}
