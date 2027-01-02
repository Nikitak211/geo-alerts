/**
 * Zone filter for alert map icons (display only).
 *
 * When places are saved in the filter, alert icons for places that are NOT
 * saved render fully transparent. The Entity, the icon type and every
 * calculation (trajectory, eligibility, positions) stay unchanged.
 * With no saved places, every icon renders as before.
 */

export const ZONE_FILTER_STORAGE_KEY = "geo-alerts.zoneFilter";

/** Max rows visible in the place list before it scrolls. */
export const ZONE_FILTER_VISIBLE_ROWS = 10;

/**
 * True when a place name matches the search text.
 * The search is a regular expression with the "u" flag (works with Hebrew).
 * An invalid regular expression falls back to a plain substring match.
 * An empty search matches every name.
 */
export function matchesZoneQuery(name: string, query: string): boolean {
  const q = query.trim();
  if (!q) return true;
  try {
    return new RegExp(q, "u").test(name);
  } catch {
    return name.includes(q);
  }
}

export function filterZonePlaces(names: readonly string[], query: string): string[] {
  return names.filter((n) => matchesZoneQuery(n, query));
}

/**
 * Visibility rule for an alert icon.
 * No saved selection -> visible. Saved selection -> visible only if the place is saved.
 */
export function isZoneIconVisible(
  place: string,
  saved: readonly string[] | null | undefined,
): boolean {
  if (!saved || saved.length === 0) return true;
  return saved.includes(place);
}

/** Read the saved selection from sessionStorage (survives reloads in the same tab). */
export function loadSavedZones(): string[] {
  try {
    const raw = window.sessionStorage.getItem(ZONE_FILTER_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x): x is string => typeof x === "string");
  } catch {
    return [];
  }
}

export function storeSavedZones(saved: readonly string[]): void {
  try {
    if (saved.length === 0) window.sessionStorage.removeItem(ZONE_FILTER_STORAGE_KEY);
    else window.sessionStorage.setItem(ZONE_FILTER_STORAGE_KEY, JSON.stringify(saved));
  } catch {
    // storage unavailable: keep the selection in memory only
  }
}

/** Place names from the app's OREF places list (cities.json), without the "Select All" row. */
export function placeNamesFromCities(data: unknown): string[] {
  if (!Array.isArray(data)) return [];
  const names = new Set<string>();
  for (const row of data) {
    if (!row || typeof row !== "object") continue;
    const r = row as { name?: unknown; value?: unknown };
    if (r.value === "all") continue;
    if (typeof r.name === "string" && r.name.trim()) names.add(r.name.trim());
  }
  return Array.from(names).sort((a, b) => a.localeCompare(b, "he"));
}
