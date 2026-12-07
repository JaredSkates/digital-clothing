/**
 * Accepts "#2B2B2B", "2b2b2b", "#abc" and "abc" and returns "#RRGGBB" in uppercase.
 * Returns null when the input isn't a valid hex color.
 */
export function normalizeHex(input: string | null | undefined): string | null {
  if (!input) return null;

  const value = input.trim().replace(/^#/, "");

  if (/^[0-9a-f]{3}$/i.test(value)) {
    const expanded = value
      .split("")
      .map((char) => char + char)
      .join("");
    return `#${expanded.toUpperCase()}`;
  }

  if (/^[0-9a-f]{6}$/i.test(value)) {
    return `#${value.toUpperCase()}`;
  }

  return null;
}
