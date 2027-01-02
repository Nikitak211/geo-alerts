/**
 * Alert title / category matching.
 *
 * Live OREF titles can carry a suffix, e.g. "ירי רקטות וטילים - היכנסו למרחב המוגן".
 * Match by keyword (substring, trimmed). "היכנסו למרחב המוגן" is a generic
 * instruction and is NOT a rocket keyword.
 *
 * OREF `cat` codes (fallback when the title has no known keyword):
 *   1 = rockets and missiles, 2 = hostile aircraft intrusion.
 */

export type AlertIconKind = "missile" | "uav" | "warning" | "ended";

/** Rocket keyword for the pin icon. */
export const ROCKET_ICON_KEYWORD = "ירי רקטות וטילים";
/** Drone keyword for the pin icon. */
export const UAV_ICON_KEYWORD = "חדירת כלי טיס עוין";
/** Rocket / missile fire keywords. */
export const ROCKET_KEYWORDS = ["ירי רקטות וטילים", "רקטות", "טילים"] as const;
/** Hostile aircraft / drone intrusion keywords. */
export const UAV_KEYWORDS = ["חדירת כלי טיס עוין", "כלי טיס", "רחפן"] as const;
/** Event ended. */
export const ENDED_KEYWORDS = ["האירוע הסתיים"] as const;
/** General / early notifications. These never select the missile icon. */
export const GENERAL_KEYWORDS = [
  "התרעה מקדימה",
  "בדקות הקרובות",
  "צפויות להתקבל התרעות",
  "עדכון",
  "היכנסו למרחב המוגן",
] as const;

export const ROCKET_CAT = "1";
export const UAV_CAT = "2";

/** Title marker of the local "Test Alert" button payload ("🚨 בדיקה"). */
export const TEST_ALERT_TITLE_MARKER = "בדיקה";

function clean(value: string | number | null | undefined): string {
  if (typeof value === "number") return String(value);
  return typeof value === "string" ? value.trim() : "";
}

function hasAny(text: string, keywords: readonly string[]): boolean {
  return keywords.some((k) => text.includes(k));
}

export function isEndedTitle(title: string | null | undefined): boolean {
  return hasAny(clean(title), ENDED_KEYWORDS);
}

/** True when the title has a rocket/missile keyword. */
export function isRocketAlertTitle(title: string | null | undefined): boolean {
  const t = clean(title);
  if (!t || isEndedTitle(t)) return false;
  return hasAny(t, ROCKET_KEYWORDS);
}

export function isUavAlertTitle(title: string | null | undefined): boolean {
  const t = clean(title);
  if (!t || isEndedTitle(t)) return false;
  return hasAny(t, UAV_KEYWORDS);
}

export function isGeneralNoticeTitle(title: string | null | undefined): boolean {
  return hasAny(clean(title), GENERAL_KEYWORDS);
}

/** True for the local Test Alert (title "🚨 בדיקה"). */
export function isTestAlertTitle(title: string | null | undefined): boolean {
  return clean(title).includes(TEST_ALERT_TITLE_MARKER);
}

/**
 * Rocket/missile alert (keyword, or rocket cat when the title has no other known type),
 * or the Test Alert which simulates one.
 */
export function isRocketAlert(
  title: string | null | undefined,
  cat?: string | number | null,
): boolean {
  const t = clean(title);
  if (isEndedTitle(t)) return false;
  if (isRocketAlertTitle(t)) return true;
  if (isTestAlertTitle(t)) return true;
  if (isUavAlertTitle(t) || isGeneralNoticeTitle(t)) return false;
  return clean(cat) === ROCKET_CAT;
}

/** Backwards-compatible name used by the pin and trajectory code. */
export const isMissileLikeTitle = (title: string | null | undefined, cat?: string | number | null) =>
  isRocketAlert(title, cat);

/**
 * Pick the map icon kind for an alert, by title keyword only (no `cat` fallback, as on master).
 * Order: event ended -> white triangle; rocket keyword -> missile; drone keyword -> uav;
 * everything else -> warning triangle (red tint, black), including the Test Alert.
 */
export function classifyAlertIcon(title: string | null | undefined): AlertIconKind {
  const t = clean(title);
  if (isEndedTitle(t)) return "ended";
  if (t.includes(ROCKET_ICON_KEYWORD)) return "missile";
  if (t.includes(UAV_ICON_KEYWORD)) return "uav";
  return "warning";
}
