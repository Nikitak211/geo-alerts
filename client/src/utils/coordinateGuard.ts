/** True when longitude and latitude are finite numbers within valid ranges. */
export function isValidCoordinate(lon: unknown, lat: unknown): boolean {
  return (
    typeof lon === "number" &&
    typeof lat === "number" &&
    Number.isFinite(lon) &&
    Number.isFinite(lat) &&
    lon >= -180 &&
    lon <= 180 &&
    lat >= -90 &&
    lat <= 90
  );
}

export function isValidPoint(point: unknown): boolean {
  return Array.isArray(point) && isValidCoordinate(point[0], point[1]);
}

export function isValidPolyline(points: unknown): boolean {
  if (!Array.isArray(points) || points.length < 2) return false;
  if (!points.every(isValidPoint)) return false;
  const first = points[0];
  return points.some((p) => p[0] !== first[0] || p[1] !== first[1]);
}

export function isValidCartesianPositions(
  positions: ReadonlyArray<{ x: number; y: number; z: number }>,
): boolean {
  if (positions.length < 2) return false;
  if (
    !positions.every(
      (p) =>
        p &&
        Number.isFinite(p.x) &&
        Number.isFinite(p.y) &&
        Number.isFinite(p.z),
    )
  )
    return false;
  const first = positions[0];
  return positions.some(
    (p) => p.x !== first.x || p.y !== first.y || p.z !== first.z,
  );
}
