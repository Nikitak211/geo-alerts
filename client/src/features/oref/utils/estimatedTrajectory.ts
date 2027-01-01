/**
 * Estimated missile trajectory: pick a likely launch origin from the alert area
 * location and build an arc from that origin to the alert centroid.
 * This is an estimate only, not a real launch point or flight path.
 */

import type { GeoPoint, TrajectoryResult, TrajectorySource } from "../types/oref.types";
import { centroid, haversineKm } from "./geo";

export type EstimatedOrigin = {
  point: GeoPoint;
  source: TrajectorySource;
  label: string;
};

/** Approximate launch regions (lon, lat). */
export const LAUNCH_ORIGINS = {
  gaza: { point: [34.44, 31.42] as GeoPoint, source: "gaza" as TrajectorySource, label: "Gaza" },
  lebanon: { point: [35.5, 33.4] as GeoPoint, source: "lebanon" as TrajectorySource, label: "Lebanon" },
  yemen: { point: [44.2, 15.35] as GeoPoint, source: "yemen" as TrajectorySource, label: "Yemen" },
  iran: { point: [51.4, 32.6] as GeoPoint, source: "iran" as TrajectorySource, label: "Iran" },
};

/** North of this latitude, alerts are treated as coming from Lebanon. */
const NORTH_LAT = 32.75;
/** South of this latitude and west of SOUTH_MAX_LON, alerts are treated as coming from Gaza. */
const SOUTH_LAT = 31.6;
const SOUTH_MAX_LON = 35.0;

function isValid(p: GeoPoint | undefined): p is GeoPoint {
  return (
    !!p &&
    Number.isFinite(p[0]) &&
    Number.isFinite(p[1]) &&
    !(p[0] === 0 && p[1] === 0)
  );
}

/** Choose the estimated launch origin for an alert centroid. */
export function estimateLaunchOrigin(center: GeoPoint): EstimatedOrigin {
  const [lon, lat] = center;
  if (lat >= NORTH_LAT) return LAUNCH_ORIGINS.lebanon;
  if (lat <= SOUTH_LAT && lon <= SOUTH_MAX_LON) return LAUNCH_ORIGINS.gaza;
  // Central / long-range alerts: Yemen or Iran direction. Default to Yemen.
  return LAUNCH_ORIGINS.yemen;
}

const ARC_SEGMENTS = 32;

/** Quadratic arc from origin to target, bowed to one side. */
export function buildArc(origin: GeoPoint, target: GeoPoint, segments = ARC_SEGMENTS): GeoPoint[] {
  const dx = target[0] - origin[0];
  const dy = target[1] - origin[1];
  const len = Math.hypot(dx, dy);
  if (!Number.isFinite(len) || len === 0) return [origin, target];
  // Perpendicular offset, 12% of the straight distance.
  const off = len * 0.12;
  const cx = (origin[0] + target[0]) / 2 - (dy / len) * off;
  const cy = (origin[1] + target[1]) / 2 + (dx / len) * off;
  const pts: GeoPoint[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const a = (1 - t) * (1 - t);
    const b = 2 * (1 - t) * t;
    const c = t * t;
    pts.push([a * origin[0] + b * cx + c * target[0], a * origin[1] + b * cy + c * target[1]]);
  }
  return pts;
}

/**
 * Build an estimated trajectory for the alert areas.
 * Returns null when no area has a valid position (never throws).
 */
export function computeEstimatedTrajectory(positions: GeoPoint[] | null | undefined): TrajectoryResult | null {
  try {
    const valid = (positions ?? []).filter(isValid);
    if (!valid.length) return null;
    const center = centroid(valid);
    if (!isValid(center)) return null;
    const origin = estimateLaunchOrigin(center);
    // Existing convention: polyline starts at the alert centroid and ends at the origin.
    const polyline = buildArc(origin.point, center).reverse();
    return {
      polyline,
      source: origin.source,
      estimated: true,
      originLabel: origin.label,
      distanceKm: Math.round(haversineKm(origin.point, center)),
    };
  } catch {
    return null;
  }
}
