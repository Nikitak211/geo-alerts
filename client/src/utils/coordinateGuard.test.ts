import {
  isValidCoordinate,
  isValidPoint,
  isValidPolyline,
  isValidCartesianPositions,
} from "./coordinateGuard";

describe("coordinate guard", () => {
  test("accepts finite coordinates within range, including boundaries", () => {
    expect(isValidCoordinate(34.78, 32.08)).toBe(true);
    expect(isValidCoordinate(0, 0)).toBe(true);
    expect(isValidCoordinate(-180, -90)).toBe(true);
    expect(isValidCoordinate(180, 90)).toBe(true);
  });

  test("rejects non-finite, missing and out-of-range coordinates", () => {
    for (const bad of [NaN, Infinity, -Infinity, null, undefined, "34"]) {
      expect(isValidCoordinate(bad, 32)).toBe(false);
      expect(isValidCoordinate(34, bad)).toBe(false);
    }
    expect(isValidCoordinate(180.1, 0)).toBe(false);
    expect(isValidCoordinate(-180.1, 0)).toBe(false);
    expect(isValidCoordinate(0, 90.1)).toBe(false);
    expect(isValidCoordinate(0, -90.1)).toBe(false);
    expect(isValidPoint(undefined)).toBe(false);
    expect(isValidPoint([34, 32])).toBe(true);
  });

  test("requires valid polylines with two distinct points", () => {
    expect(isValidPolyline([[34, 32], [51, 35]])).toBe(true);
    expect(isValidPolyline(undefined)).toBe(false);
    expect(isValidPolyline([])).toBe(false);
    expect(isValidPolyline([[34, 32]])).toBe(false);
    expect(isValidPolyline([[34, 32], [34, 32]])).toBe(false);
    expect(isValidPolyline([[34, 32], [NaN, 33], [51, 35]])).toBe(false);
    expect(isValidPolyline([[34, 32], null])).toBe(false);
    const a = { x: 1, y: 2, z: 3 };
    expect(isValidCartesianPositions([a, { x: 4, y: 5, z: 6 }])).toBe(true);
    expect(isValidCartesianPositions([a, a])).toBe(false);
    expect(isValidCartesianPositions([a, { x: NaN, y: 5, z: 6 }])).toBe(false);
  });
});
