import {
  ZONE_FILTER_STORAGE_KEY,
  filterZonePlaces,
  isZoneIconVisible,
  loadSavedZones,
  matchesZoneQuery,
  placeNamesFromCities,
  storeSavedZones,
} from "./zoneFilter";

const names = [
  "חיפה - מערב",
  "חיפה - מפרץ",
  "קריית שמונה",
  "תל אביב - מרכז העיר",
  "אשקלון - דרום",
  "באר שבע - מזרח",
];

describe("matchesZoneQuery", () => {
  it("matches Hebrew substrings", () => {
    expect(matchesZoneQuery("חיפה - מערב", "חיפה")).toBe(true);
    expect(matchesZoneQuery("קריית שמונה", "חיפה")).toBe(false);
  });

  it("supports Hebrew regular expressions", () => {
    expect(matchesZoneQuery("חיפה - מערב", "^חיפה")).toBe(true);
    expect(matchesZoneQuery("קריית שמונה", "^חיפה")).toBe(false);
    expect(matchesZoneQuery("אשקלון - דרום", "דרום$")).toBe(true);
    expect(matchesZoneQuery("באר שבע - מזרח", "דרום$")).toBe(false);
    expect(matchesZoneQuery("חיפה - מפרץ", "חיפה.*(מערב|מפרץ)")).toBe(true);
    expect(matchesZoneQuery("תל אביב - מרכז העיר", "^תל אביב - מרכז העיר$")).toBe(true);
  });

  it("uses the u flag", () => {
    // With "u", \u{5D7} is the Hebrew letter het. Without "u" this pattern is different.
    expect(matchesZoneQuery("חיפה", "\\u{5D7}יפה")).toBe(true);
  });

  it("falls back to a plain substring match for an invalid regex", () => {
    expect(() => matchesZoneQuery("חיפה - מערב", "(")).not.toThrow();
    expect(matchesZoneQuery("אזור (צפון)", "(")).toBe(true);
    expect(matchesZoneQuery("חיפה - מערב", "(")).toBe(false);
    expect(matchesZoneQuery("תל אביב [מרכז]", "[")).toBe(true);
    expect(matchesZoneQuery("קריית שמונה", "*")).toBe(false);
  });

  it("matches every name for an empty search", () => {
    expect(matchesZoneQuery("חיפה - מערב", "")).toBe(true);
    expect(matchesZoneQuery("חיפה - מערב", "   ")).toBe(true);
  });

  it("filters a list", () => {
    expect(filterZonePlaces(names, "^חיפה")).toEqual(["חיפה - מערב", "חיפה - מפרץ"]);
    expect(filterZonePlaces(names, "(")).toEqual([]);
  });
});

describe("isZoneIconVisible", () => {
  it("shows every icon when no filter is saved", () => {
    expect(isZoneIconVisible("חיפה - מערב", [])).toBe(true);
    expect(isZoneIconVisible("חיפה - מערב", null)).toBe(true);
    expect(isZoneIconVisible("חיפה - מערב", undefined)).toBe(true);
  });

  it("shows only saved places when a filter is saved", () => {
    const saved = ["קריית שמונה", "חיפה - מפרץ"];
    expect(isZoneIconVisible("קריית שמונה", saved)).toBe(true);
    expect(isZoneIconVisible("חיפה - מפרץ", saved)).toBe(true);
    expect(isZoneIconVisible("חיפה - מערב", saved)).toBe(false);
    expect(isZoneIconVisible("אשקלון - דרום", saved)).toBe(false);
  });
});

describe("sessionStorage persistence", () => {
  beforeEach(() => window.sessionStorage.clear());

  it("returns an empty selection when nothing is stored", () => {
    expect(loadSavedZones()).toEqual([]);
  });

  it("stores and restores the saved selection", () => {
    storeSavedZones(["קריית שמונה", "חיפה - מפרץ"]);
    expect(window.sessionStorage.getItem(ZONE_FILTER_STORAGE_KEY)).toBe(
      JSON.stringify(["קריית שמונה", "חיפה - מפרץ"]),
    );
    expect(loadSavedZones()).toEqual(["קריית שמונה", "חיפה - מפרץ"]);
    expect(window.localStorage.getItem(ZONE_FILTER_STORAGE_KEY)).toBeNull();
  });

  it("removes the stored selection when saved empty", () => {
    storeSavedZones(["קריית שמונה"]);
    storeSavedZones([]);
    expect(loadSavedZones()).toEqual([]);
  });

  it("ignores invalid stored data", () => {
    window.sessionStorage.setItem(ZONE_FILTER_STORAGE_KEY, "{bad");
    expect(loadSavedZones()).toEqual([]);
    window.sessionStorage.setItem(ZONE_FILTER_STORAGE_KEY, JSON.stringify({ a: 1 }));
    expect(loadSavedZones()).toEqual([]);
  });
});

describe("placeNamesFromCities", () => {
  it("reads names and drops the Select All row", () => {
    const data = [
      { id: 0, name: "בחר הכל", value: "all" },
      { id: 2, name: "קריית שמונה", value: "קריית שמונה" },
      { id: 1, name: "חיפה - מערב", value: "חיפה - מערב" },
    ];
    expect(placeNamesFromCities(data)).toEqual(["חיפה - מערב", "קריית שמונה"]);
    expect(placeNamesFromCities(null)).toEqual([]);
  });
});
