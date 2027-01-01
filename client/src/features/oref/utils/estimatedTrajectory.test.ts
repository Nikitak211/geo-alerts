import { buildArc, computeEstimatedTrajectory, estimateLaunchOrigin, LAUNCH_ORIGINS } from "./estimatedTrajectory";
import { isMissileLikeTitle, isRocketAlertTitle } from "./alertTitle";
import { isEligibleForTrajectory } from "./alertEligibility";

describe("alert title matching", () => {
  it("matches live rockets title with suffix", () => {
    expect(isRocketAlertTitle("ירי רקטות וטילים - היכנסו למרחב המוגן")).toBe(true);
    expect(isRocketAlertTitle("ירי רקטות וטילים")).toBe(true);
  });
  it("does not match other alerts", () => {
    expect(isRocketAlertTitle("חדירת כלי טיס עוין")).toBe(false);
    expect(isMissileLikeTitle("")).toBe(false);
  });
  it("treats the Test Alert as a missile alert", () => {
    expect(isMissileLikeTitle("🚨 בדיקה")).toBe(true);
  });
  it("eligibility accepts suffixed title with one located area", () => {
    expect(
      isEligibleForTrajectory({
        id: "1",
        title: "ירי רקטות וטילים - היכנסו למרחב המוגן",
        data: ["תל אביב - מרכז העיר"],
        positions: [[34.78, 32.08]],
      }),
    ).toBe(true);
  });
});

describe("estimated trajectory", () => {
  it("uses Lebanon for the north", () => {
    expect(estimateLaunchOrigin([35.5, 33.0]).source).toBe("lebanon");
  });
  it("uses Gaza for the south-west", () => {
    expect(estimateLaunchOrigin([34.6, 31.4]).source).toBe("gaza");
  });
  it("uses Yemen for central long-range alerts", () => {
    expect(estimateLaunchOrigin([34.85, 32.05]).source).toBe("yemen");
  });
  it("builds an arc from centroid to origin", () => {
    const r = computeEstimatedTrajectory([[34.78, 32.08], [34.8, 32.1]]);
    expect(r).not.toBeNull();
    const poly = r!.polyline;
    expect(poly.length).toBeGreaterThan(2);
    expect(poly[poly.length - 1]).toEqual(LAUNCH_ORIGINS.yemen.point);
    expect(r!.estimated).toBe(true);
    expect(r!.originLabel).toBe("Yemen");
  });
  it("returns null when no position is valid", () => {
    expect(computeEstimatedTrajectory([])).toBeNull();
    expect(computeEstimatedTrajectory([[0, 0]])).toBeNull();
    expect(computeEstimatedTrajectory(undefined)).toBeNull();
  });
  it("arc endpoints match", () => {
    const a = buildArc([34, 31], [35, 32], 8);
    expect(a[0]).toEqual([34, 31]);
    expect(a[a.length - 1][0]).toBeCloseTo(35);
    expect(a[a.length - 1][1]).toBeCloseTo(32);
  });
});
