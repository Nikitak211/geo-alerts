import { classifyAlertIcon, isRocketAlert } from "./alertTitle";
import { isEligibleForTrajectory } from "./alertEligibility";

const SUFFIX = " - היכנסו למרחב המוגן";

describe("missile icon (rockets and missiles)", () => {
  it.each([
    "ירי רקטות וטילים",
    "ירי רקטות וטילים" + SUFFIX,
    "  ירי רקטות וטילים - היכנסו למרחב המוגן  ",
    "ירי רקטות",
    "שיגור טילים",
  ])("title %s -> missile", (title) => {
    expect(classifyAlertIcon(title)).toBe("missile");
  });
  it("uses cat 1 when the title has no known keyword", () => {
    expect(classifyAlertIcon("", "1")).toBe("missile");
    expect(classifyAlertIcon("התרעה", "1")).toBe("missile");
  });
  it("Test Alert -> missile", () => {
    expect(classifyAlertIcon("🚨 בדיקה", "99")).toBe("missile");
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
  it("uses cat 2 when the title has no known keyword", () => {
    expect(classifyAlertIcon("", "2")).toBe("uav");
  });
  it("drone title with rocket cat still shows drone", () => {
    expect(classifyAlertIcon("חדירת כלי טיס עוין" + SUFFIX, "1")).toBe("uav");
  });
});

describe("general notification icon", () => {
  it.each([
    "התרעה מקדימה",
    "התרעה מקדימה - בדקות הקרובות צפויות להתקבל התרעות באזורך",
    "בדקות הקרובות צפויות להתקבל התרעות",
    "עדכון",
    "היכנסו למרחב המוגן",
    "  היכנסו למרחב המוגן  ",
  ])("title %s -> warning", (title) => {
    expect(classifyAlertIcon(title)).toBe("warning");
  });
  it("a title with only 'היכנסו למרחב המוגן' is not a rocket alert, even with cat 1", () => {
    expect(isRocketAlert("היכנסו למרחב המוגן")).toBe(false);
    expect(isRocketAlert("היכנסו למרחב המוגן", "1")).toBe(false);
    expect(classifyAlertIcon("היכנסו למרחב המוגן", "1")).toBe("warning");
  });
  it("unknown title without cat -> warning", () => {
    expect(classifyAlertIcon("משהו אחר")).toBe("warning");
    expect(classifyAlertIcon(undefined)).toBe("warning");
  });
});

describe("event ended", () => {
  it.each([
    "חדירת כלי טיס עוין - האירוע הסתיים",
    "האירוע הסתיים",
  ])("title %s -> ended (no pin)", (title) => {
    expect(classifyAlertIcon(title)).toBe("ended");
    expect(isRocketAlert(title, "1")).toBe(false);
  });
});

describe("trajectory eligibility", () => {
  const base = { id: "1", data: ["תל אביב - מרכז העיר"], positions: [[34.78, 32.08]] as [number, number][] };
  it("suffixed rocket title is eligible", () => {
    expect(isEligibleForTrajectory({ ...base, title: "ירי רקטות וטילים" + SUFFIX })).toBe(true);
  });
  it("rocket cat with unknown title is eligible", () => {
    expect(isEligibleForTrajectory({ ...base, title: "", cat: "1" })).toBe(true);
  });
  it("shelter instruction only is not eligible", () => {
    expect(isEligibleForTrajectory({ ...base, title: "היכנסו למרחב המוגן" })).toBe(false);
    expect(isEligibleForTrajectory({ ...base, title: "היכנסו למרחב המוגן", cat: "1" })).toBe(false);
  });
  it("drone alert is not eligible", () => {
    expect(isEligibleForTrajectory({ ...base, title: "חדירת כלי טיס עוין" + SUFFIX })).toBe(false);
  });
});
