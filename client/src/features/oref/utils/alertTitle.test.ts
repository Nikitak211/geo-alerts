import { classifyAlertIcon, isRocketAlert } from "./alertTitle";
import { isEligibleForTrajectory } from "./alertEligibility";

const SUFFIX = " - היכנסו למרחב המוגן";

describe("missile icon (rockets and missiles)", () => {
  it.each([
    "ירי רקטות וטילים",
    "ירי רקטות וטילים" + SUFFIX,
    "  ירי רקטות וטילים - היכנסו למרחב המוגן  ",
  ])("title %s -> missile", (title) => {
    expect(classifyAlertIcon(title)).toBe("missile");
  });
  it("no cat fallback: rocket cat with unknown title -> warning", () => {
    expect(classifyAlertIcon("")).toBe("warning");
    expect(classifyAlertIcon("התרעה")).toBe("warning");
  });
});

describe("drone icon (hostile aircraft)", () => {
  it.each([
    "חדירת כלי טיס עוין",
    "חדירת כלי טיס עוין" + SUFFIX,
    "חדירת כלי טיס עוין - שהו בקרבת מרחב מוגן",
  ])("title %s -> uav", (title) => {
    expect(classifyAlertIcon(title)).toBe("uav");
  });
});

describe("warning triangle (everything else, as on master)", () => {
  it.each([
    "התרעה מקדימה",
    "התרעה מקדימה - בדקות הקרובות צפויות להתקבל התרעות באזורך",
    "בדקות הקרובות צפויות להתקבל התרעות",
    "עדכון",
    "היכנסו למרחב המוגן",
    "  היכנסו למרחב המוגן  ",
    "🚨 בדיקה",
    "משהו אחר",
  ])("title %s -> warning", (title) => {
    expect(classifyAlertIcon(title)).toBe("warning");
  });
  it("undefined title -> warning", () => {
    expect(classifyAlertIcon(undefined)).toBe("warning");
  });
  it("a title with only 'היכנסו למרחב המוגן' is not a rocket alert", () => {
    expect(isRocketAlert("היכנסו למרחב המוגן")).toBe(false);
    expect(classifyAlertIcon("היכנסו למרחב המוגן")).toBe("warning");
  });
});

describe("event ended -> white triangle (never hidden)", () => {
  it.each([
    "חדירת כלי טיס עוין - האירוע הסתיים",
    "ירי רקטות וטילים - האירוע הסתיים",
    "האירוע הסתיים",
  ])("title %s -> ended", (title) => {
    expect(classifyAlertIcon(title)).toBe("ended");
  });
});

describe("trajectory eligibility", () => {
  const names = [
    "תל אביב - מרכז העיר", "רמת גן - מזרח", "גבעתיים", "בני ברק", "חולון",
    "בת ים", "ראשון לציון - מערב", "פתח תקווה", "אור יהודה", "רמלה", "לוד",
  ];
  const base = {
    id: "1",
    data: names,
    positions: names.map((_, i) => [34.78 + i * 0.01, 32.08] as [number, number]),
  };
  it("suffixed rocket title is eligible with 10+ areas", () => {
    expect(isEligibleForTrajectory({ ...base, title: "ירי רקטות וטילים" + SUFFIX })).toBe(true);
  });
  it("exact rocket title is still eligible", () => {
    expect(isEligibleForTrajectory({ ...base, title: "ירי רקטות וטילים" })).toBe(true);
  });
  it("keeps the original minimum of 10 areas", () => {
    expect(
      isEligibleForTrajectory({
        ...base,
        title: "ירי רקטות וטילים" + SUFFIX,
        data: names.slice(0, 9),
        positions: base.positions.slice(0, 9),
      }),
    ).toBe(false);
  });
  it("rocket cat alone does not make an untitled alert eligible", () => {
    expect(isEligibleForTrajectory({ ...base, title: "", cat: "1" })).toBe(false);
  });
  it("shelter instruction only is not eligible", () => {
    expect(isEligibleForTrajectory({ ...base, title: "היכנסו למרחב המוגן" })).toBe(false);
    expect(isEligibleForTrajectory({ ...base, title: "היכנסו למרחב המוגן", cat: "1" })).toBe(false);
  });
  it("drone alert is not eligible", () => {
    expect(isEligibleForTrajectory({ ...base, title: "חדירת כלי טיס עוין" + SUFFIX })).toBe(false);
  });
});
