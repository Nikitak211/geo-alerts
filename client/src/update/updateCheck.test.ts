import { fetchServerVersion, isNewVersionAvailable, restartForUpdate } from "./updateCheck";

describe("update notice", () => {
  it("detects a different server build", () => {
    expect(isNewVersionAvailable("aaa", "bbb")).toBe(true);
  });
  it("does nothing when the builds match", () => {
    expect(isNewVersionAvailable("aaa", "aaa")).toBe(false);
  });
  it("does nothing when the server version is unknown or the client is a dev build", () => {
    expect(isNewVersionAvailable("aaa", null)).toBe(false);
    expect(isNewVersionAvailable("dev", "bbb")).toBe(false);
  });

  it("reads version.json without cache", async () => {
    const fetchFn = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ version: "bbb" }) });
    await expect(fetchServerVersion(fetchFn as unknown as typeof fetch)).resolves.toBe("bbb");
    const [url, init] = fetchFn.mock.calls[0];
    expect(String(url)).toMatch(/^\/version\.json/);
    expect(init.cache).toBe("no-store");
  });

  it("returns null when version.json is missing", async () => {
    const fetchFn = jest.fn().mockResolvedValue({ ok: false, json: async () => ({}) });
    await expect(fetchServerVersion(fetchFn as unknown as typeof fetch)).resolves.toBeNull();
  });
});

describe("restart", () => {
  it("unregisters service workers, clears Cache Storage and reloads", async () => {
    const unregister = jest.fn().mockResolvedValue(true);
    Object.defineProperty(navigator, "serviceWorker", {
      configurable: true,
      value: { getRegistrations: jest.fn().mockResolvedValue([{ unregister }]) },
    });
    const del = jest.fn().mockResolvedValue(true);
    Object.defineProperty(window, "caches", {
      configurable: true,
      value: { keys: jest.fn().mockResolvedValue(["old-cache"]), delete: del },
    });
    const replace = jest.fn();
    Object.defineProperty(window, "location", {
      configurable: true,
      value: { href: "https://example.test/?x=1", replace },
    });

    await restartForUpdate();

    expect(unregister).toHaveBeenCalled();
    expect(del).toHaveBeenCalledWith("old-cache");
    expect(replace).toHaveBeenCalledTimes(1);
    const target = new URL(replace.mock.calls[0][0]);
    expect(target.searchParams.get("x")).toBe("1");
    expect(target.searchParams.get("_r")).toBeTruthy();
  });
});
